/* 去背：在手機裡執行，照片不會離開這支手機。
   模型由使用者在「去背」分頁按下載後才會存進手機。
   模型是 U²-Net（Apache 2.0），權重壓成 int8，拆成兩個檔案。 */
importScripts('./ort/ort.wasm.min.js');
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./ort/', self.location.href).href;
const PARTS = ['./model/u2net-int8.part0', './model/u2net-int8.part1'], TOTAL = 44177451, N = 320;
let session;

async function load() {
  if (session) return session;
  const have = async p => { try { return await (await caches.open('heka-big-v1')).match(new URL(p, self.location.href).href); } catch { return null; } };
  const wasm = await have('./ort/ort-wasm-simd-threaded.wasm'); if (wasm) ort.env.wasm.wasmBinary = await wasm.arrayBuffer();
  const buf = new Uint8Array(TOTAL); let at = 0;
  for (const p of PARTS) {
    const r = await have(p) || await fetch(p); if (!r.ok) throw Error('download');
    if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); buf.set(b, at); at += b.length; continue; }
    const rd = r.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf.set(value, at); at += value.length;  }
  }
  if (at !== TOTAL) throw Error('download');
  session = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
  return session;
}

function box(a, w, h, r) {
  const o = new Float32Array(a.length), q = 1 / (2 * r + 1);
  for (let y = 0, i = 0; y < h; y++) { const b = y * w; let s = a[b] * (r + 1); for (let k = 1; k <= r; k++) s += a[b + Math.min(w - 1, k)]; for (let x = 0; x < w; x++, i++) { o[i] = s * q; s += a[b + Math.min(w - 1, x + r + 1)] - a[b + Math.max(0, x - r)]; } }
  const c = new Float32Array(w), z = new Float32Array(a.length);
  for (let x = 0; x < w; x++) c[x] = o[x] * (r + 1);
  for (let k = 1; k <= r; k++) { const b = Math.min(h - 1, k) * w; for (let x = 0; x < w; x++) c[x] += o[b + x]; }
  for (let y = 0; y < h; y++) { const p = Math.min(h - 1, y + r + 1) * w, m = Math.max(0, y - r) * w, b = y * w; for (let x = 0; x < w; x++) { z[b + x] = c[x] * q; c[x] += o[p + x] - o[m + x]; } }
  return z;
}

self.onmessage = async ({ data: { img, small } }) => {
  try {
    const s = await load(); postMessage({ step: 'run' });
    const d = small.data, t = new Float32Array(3 * N * N), M = [.485, .456, .406], D = [.229, .224, .225]; let mx = 1;
    for (let i = 0; i < d.length; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]);
    for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) t[c * N * N + i] = (d[i * 4 + c] / mx - M[c]) / D[c];
    const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, N, N]) }), m = out[s.outputNames[0]].data;
    let lo = 1e9, hi = -1e9; for (const v of m) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const w = img.width, h = img.height, n = w * h, px = img.data, p = new Float32Array(n), I = new Float32Array(n), sc = 1 / Math.max(1e-6, hi - lo);
    let sum = 0;
    for (let y = 0, i = 0; y < h; y++) {
      const fy = Math.max(0, Math.min(N - 1, (y + .5) * N / h - .5)), y0 = fy | 0, y1 = Math.min(N - 1, y0 + 1), b = fy - y0;
      for (let x = 0; x < w; x++, i++) {
        const fx = Math.max(0, Math.min(N - 1, (x + .5) * N / w - .5)), x0 = fx | 0, x1 = Math.min(N - 1, x0 + 1), a = fx - x0;
        p[i] = (((m[y0 * N + x0] * (1 - a) + m[y0 * N + x1] * a) * (1 - b) + (m[y1 * N + x0] * (1 - a) + m[y1 * N + x1] * a) * b) - lo) * sc;
        I[i] = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 765; sum += p[i];
      }
    }
    if (hi < .3 || sum / n < .01) throw Error('nothing');
    /* 依照原圖的邊緣修順遮罩 */
    const r = Math.max(2, Math.round(Math.max(w, h) / 90)), mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
    const mi = box(I, w, h, r), mp = box(p, w, h, r), ip = box(mul(I, p), w, h, r), ii = box(mul(I, I), w, h, r), A = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) { A[i] = (ip[i] - mi[i] * mp[i]) / (ii[i] - mi[i] * mi[i] + 2e-4); B[i] = mp[i] - A[i] * mi[i]; }
    const ma = box(A, w, h, r), mb = box(B, w, h, r), al = p;
    for (let i = 0; i < n; i++) al[i] = Math.max(0, Math.min(1, (ma[i] * I[i] + mb[i] - .2) / .66));
    /* 半透明邊緣改用旁邊人物的顏色，去掉原背景的白邊 */
    const W = new Float32Array(n), r2 = Math.max(2, r >> 1); for (let i = 0; i < n; i++) W[i] = al[i] > .96 ? 1 : 1e-4;
    const bw = box(W, w, h, r2);
    for (let c = 0; c < 3; c++) {
      const C = new Float32Array(n); for (let i = 0; i < n; i++) C[i] = px[i * 4 + c] * W[i]; const bc = box(C, w, h, r2);
      for (let i = 0; i < n; i++) if (al[i] > 0 && al[i] < .97 && bw[i] > .02) { const k = 1 - al[i]; px[i * 4 + c] = px[i * 4 + c] * (1 - k) + bc[i] / bw[i] * k; }
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { px[i * 4 + 3] = al[i] * 255; if (al[i] > .5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 <= x0) throw Error('nothing');
    postMessage({ img, bbox: [x0, y0, x1 + 1, y1 + 1] }, [img.data.buffer]);
  } catch (e) { postMessage({ error: e && e.message || String(e) }); }
};
