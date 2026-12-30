/* 賀卡時光 — 所有處理都在這支手機裡完成 */
'use strict';
const $=id=>document.getElementById(id),V=$('view'),MAX=1600;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

/* ---------- 可以自己改的內容：[大字, 小字, 背景, 文字顏色] ---------- */
const YEAR=[
 ['羊年行大運','歲歲平安　年年有餘','red','gold'],
 ['新年快樂','平安健康　萬事如意','fireworks','gold'],
 ['恭賀新禧','闔家平安　事事順心','red','gold'],
 ['三羊開泰','福氣滿滿　好運連連','sheep','red'],
 ['喜氣羊羊','開開心心過好年','sheep','red'],
 ['恭喜發財','財源廣進　大吉大利','red','gold'],
 ['吉祥如意','春回大地　福滿人間','plum','red'],
 ['闔家平安','健康就是最大的福氣','plum','red'],
 ['元宵節快樂','月圓人團圓','night','gold']];
const DAY=[
 ['早安','平安就是福\n健康就是富','sunrise','rainbow'],
 ['晚安','好好休息　明天更好','night','white'],
 ['生日快樂','祝你天天開心','pastel','rainbow'],
 ['恭喜','步步高升　鴻圖大展','red','gold'],
 ['謝謝您','祝福您順心平安','pastel','red'],
 ['週末愉快','放鬆心情　出門走走','sunrise','white']];
const BGS={red:'紅金燈籠',sheep:'羊年草原',plum:'紅梅迎春',fireworks:'煙火夜空',night:'圓月夜空',sunrise:'日出山景',pastel:'粉彩花瓣',white:'白色'};
const RATIO={'1:1':['方形',1500,1500],'3:4':['直式',1350,1800],'4:3':['橫式',1800,1350],'9:16':['手機全螢幕',1080,1920]};
const STYLES={gold:'金字紅邊',red:'紅字白邊',white:'白字深邊',rainbow:'彩色',plain:'黑字'};
const FONTS=[['黑體',900,'"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif','Noto Sans TC'],['明體',900,'"Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC",serif','Noto Serif TC'],['楷書',700,'"LXGW WenKai TC","BiauKai","DFKai-SB","Kaiti TC","Noto Serif TC",serif','LXGW WenKai TC']];
const ADJ={bright:0,contrast:0,sat:0,warm:0,white:0,smooth:0};

const zero=()=>({...ADJ});
let S,boxes={},sel=null,worker=null;
const sign0=()=>{try{return localStorage.getItem('heka.sign')||''}catch{return''}};
function fresh(){return{ratio:'1:1',W:1500,H:1500,bg:'red',photo:null,orig:null,shot:null,cut:false,px:.5,py:.5,ps:1,adj:{...ADJ},style:'gold',font:0,pick:null,t:[{s:'',size:15},{s:'',size:6},{s:'',size:4.6}].map(t=>({...t,x:.5,y:.5}))}}
/* 文字的預設位置：純背景、整張照片、去背人物三種排法 */
function place(){const L=S.photo?S.cut?[[.17,13],[.30,5],[.95,4.2]]:[[.78,11.5],[.885,4.8],[.955,3.8]]:[[.42,16],[.60,6],[.80,4.8]];S.t.forEach((t,i)=>{t.x=.5;t.y=L[i][0];t.size=L[i][1]})}

/* ---------- 訊息 ---------- */
let mt;function say(t){$('msg').textContent=t;$('msg').classList.add('show');clearTimeout(mt);mt=setTimeout(()=>$('msg').classList.remove('show'),7000)}
function busy(a,b){$('busy').hidden=!a;$('busyText').textContent=a||'';$('busySub').textContent=b||''}

/* ---------- 美白與調色 ---------- */
function boxBlur(a,w,h,r){const o=new Float32Array(a.length),n=2*r+1;
 for(let y=0;y<h;y++){let s=0;for(let i=-r;i<=r;i++)s+=a[y*w+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){o[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=o[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=o[Math.min(h-1,y+r+1)*w+x]-o[Math.max(0,y-r)*w+x]}}return a}
function adjust(src,A){if(!Object.values(A).some(v=>v))return src;
 const w=src.width,h=src.height,c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);const I=x.getImageData(0,0,w,h),d=I.data,N=w*h;
 let M=null,B=null;
 if(A.white||A.smooth){M=new Float32Array(N);for(let i=0,p=0;i<N;i++,p+=4){const r=d[p],g=d[p+1],b=d[p+2],Y=.299*r+.587*g+.114*b,cb=128-.169*r-.331*g+.5*b,cr=128+.5*r-.419*g-.081*b;
   const f=(v,a,b2,e)=>Math.max(0,Math.min(1,(v-a)/e,(b2-v)/e));M[i]=f(cb,80,130,8)*f(cr,133,176,7)*f(Y,45,256,20)}
  boxBlur(M,w,h,Math.max(2,Math.round(Math.max(w,h)/420)))}
 if(A.smooth){const r=Math.max(2,Math.round(Math.max(w,h)/300));B=[0,1,2].map(k=>{const a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=d[i*4+k];boxBlur(a,w,h,r);return boxBlur(a,w,h,r)})}
 const LG=new Float32Array(256),ga=Math.pow(2,-A.bright/(A.bright>0?60:95));for(let i=0;i<256;i++)LG[i]=255*Math.pow(i/255,ga); /* 亮度用曲線調整：黑的保持黑，不會整張變灰 */
 const co=1+A.contrast/100*1.2,sa=1+A.sat/100,wa=A.warm*.6,wh=A.white/100,sm=A.smooth/100*.85;
 for(let i=0,p=0;i<N;i++,p+=4){let r=d[p],g=d[p+1],b=d[p+2];
  if(B&&M[i]>.02){const df=Math.abs(r-B[0][i])+Math.abs(g-B[1][i])+Math.abs(b-B[2][i]),k=sm*M[i]*Math.max(0,1-df/66);r+=(B[0][i]-r)*k;g+=(B[1][i]-g)*k;b+=(B[2][i]-b)*k}
  if(wh){const k=wh*M[i],Y=.299*r+.587*g+.114*b,up=k*62*(Y/255)*(1-Y/255)*2.4;r+=up;g+=up*1.04;b+=up*1.12;const Z=.299*r+.587*g+.114*b,q=1-k*.16;r=Z+(r-Z)*q;g=Z+(g-Z)*q;b=Z+(b-Z)*q}
  if(A.bright){const c=v=>LG[v<0?0:v>255?255:v|0],Y=.299*r+.587*g+.114*b,k=c(Y)/Math.max(Y,6);r=(c(r)+r*k)/2;g=(c(g)+g*k)/2;b=(c(b)+b*k)/2}
  r=(r-128)*co+128+wa;g=(g-128)*co+128;b=(b-128)*co+128-wa;const Y=.299*r+.587*g+.114*b;d[p]=Y+(r-Y)*sa;d[p+1]=Y+(g-Y)*sa;d[p+2]=Y+(b-Y)*sa}
 x.putImageData(I,0,0);return c}
function autoAdj(src){const k=Math.min(1,300/Math.max(src.width,src.height)),c=mk(src.width*k,src.height*k),x=c.getContext('2d');x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data,L=[];
 for(let p=0;p<d.length;p+=4)if(d[p+3]>128)L.push(.299*d[p]+.587*d[p+1]+.114*d[p+2]);if(!L.length)return zero();L.sort((a,b)=>a-b);const q=f=>L[Math.floor((L.length-1)*f)],m=q(.5),sp=q(.97)-q(.03),cl=(v,a,b)=>Math.round(Math.max(a,Math.min(b,v)));
 return{...zero(),bright:cl((122-m)*.45,-18,32),contrast:cl((205-sp)*.16,0,20),sat:8}}


/* ---------- 背景 ---------- */
function rng(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296)}
function lantern(x,X,Y,r){x.save();x.translate(X,Y);x.strokeStyle='#e9b54a';x.lineWidth=r*.05;x.beginPath();x.moveTo(0,-Y);x.lineTo(0,-r*.85);x.stroke();
 const g=x.createRadialGradient(0,0,r*.1,0,0,r*1.15);g.addColorStop(0,'#ff9b4a');g.addColorStop(.45,'#e8321f');g.addColorStop(1,'#a50f10');x.shadowColor='#ff7a2a99';x.shadowBlur=r*.6;x.fillStyle=g;x.beginPath();x.ellipse(0,0,r,r*.8,0,0,7);x.fill();x.shadowBlur=0;
 x.strokeStyle='#f6c65a99';x.lineWidth=r*.025;for(const k of[.3,.65]){x.beginPath();x.ellipse(0,0,r*k,r*.8,0,0,7);x.stroke()}
 x.fillStyle='#e9b54a';x.fillRect(-r*.36,-r*.9,r*.72,r*.16);x.fillRect(-r*.36,r*.74,r*.72,r*.16);x.strokeStyle='#e9b54a';for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*r*.07,r*.9);x.lineTo(i*r*.09,r*1.55);x.stroke()}x.restore()}
function drawBg(x,W,H,k){x.save();try{paintBg(x,W,H,k)}finally{x.restore()}}
function paintBg(x,W,H,k){const m=Math.min(W,H),R=rng(77);
 if(k==='sheep')return sheepBg(x,W,H,m,R);if(k==='plum')return plumBg(x,W,H,m,R);if(k==='night')return nightBg(x,W,H,m,R);if(k==='white'){x.fillStyle='#fff';x.fillRect(0,0,W,H);return}
 if(k==='red'){const g=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.hypot(W,H)*.6);g.addColorStop(0,'#e2311f');g.addColorStop(.55,'#b9130f');g.addColorStop(1,'#6d0709');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.translate(W/2,H*.45);for(let i=0;i<36;i++){x.rotate(Math.PI/18);x.fillStyle=i%2?'#ffcf6612':'#ffcf6606';x.beginPath();x.moveTo(0,0);x.lineTo(W+H,-(W+H)*.05);x.lineTo(W+H,(W+H)*.05);x.fill()}x.restore();
  x.strokeStyle='#f3c1552e';x.lineWidth=m*.004;const r=m*.075;for(let row=0;row<3;row++)for(let i=-1;i<W/r+1;i++)for(const q of[1,.7,.4]){x.beginPath();x.arc(i*r*1.0*2+(row%2)*r,H-row*r*.55+r*.35,r*q,Math.PI,0);x.stroke()}
  for(let i=0;i<90;i++){x.fillStyle=`rgba(255,214,120,${.15+R()*.5})`;x.beginPath();x.arc(R()*W,R()*H,m*(.0012+R()*.0035),0,7);x.fill()}
  const L=m*.075;lantern(x,W*.11,H*.15,L);lantern(x,W*.89,H*.15,L);lantern(x,W*.24,H*.085,L*.68);lantern(x,W*.76,H*.085,L*.68);
  x.strokeStyle='#e9b54a';x.lineWidth=m*.006;x.strokeRect(m*.025,m*.025,W-m*.05,H-m*.05);x.lineWidth=m*.002;x.strokeRect(m*.037,m*.037,W-m*.074,H-m*.074)}
 if(k==='fireworks'){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070b24');g.addColorStop(.7,'#1a2356');g.addColorStop(1,'#3a2a5e');x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';
  for(const[cx,cy,r,h]of[[.2,.2,.2,42],[.8,.17,.23,350],[.52,.11,.14,200],[.1,.47,.11,285],[.91,.45,.13,48]]){const n=46;for(let ring=1;ring<=3;ring++)for(let i=0;i<n;i++){const a=i/n*6.283+ring*.05+R()*.05,l=r*m*ring/3*(.9+R()*.15),X=cx*W,Y=cy*H;const q=x.createLinearGradient(X+Math.cos(a)*l*.55,Y+Math.sin(a)*l*.55,X+Math.cos(a)*l,Y+Math.sin(a)*l+l*.05);q.addColorStop(0,`hsla(${h},95%,60%,0)`);q.addColorStop(1,`hsla(${h+ring*12},95%,72%,.85)`);x.strokeStyle=q;x.lineWidth=m*.0026;x.beginPath();x.moveTo(X+Math.cos(a)*l*.55,Y+Math.sin(a)*l*.55);x.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l+l*.05);x.stroke()}}
  x.globalCompositeOperation='source-over';x.fillStyle='#060816';let X=0;while(X<W){const w=m*(.03+R()*.06),h=m*(.05+R()*.15);x.fillRect(X,H-h,w+1,h);x.fillStyle='#ffd98a';for(let a=0;a<w/(m*.014)-1;a++)for(let b=1;b<h/(m*.018)-1;b++)if(R()>.6)x.fillRect(X+m*.006+a*m*.014,H-h+b*m*.018,m*.005,m*.007);x.fillStyle='#060816';X+=w}}
 if(k==='sunrise'){const g=x.createLinearGradient(0,0,0,H);[['#5aa7dc',0],['#ffd9a0',.45],['#ffb066',.62],['#ff8b57',1]].forEach(a=>g.addColorStop(a[1],a[0]));x.fillStyle=g;x.fillRect(0,0,W,H);const s=x.createRadialGradient(W/2,H*.6,0,W/2,H*.6,m*.6);s.addColorStop(0,'#fffbe6');s.addColorStop(.13,'#fff0b0');s.addColorStop(.16,'#ffe08aaa');s.addColorStop(1,'#ffe08a00');x.fillStyle=s;x.fillRect(0,0,W,H);
  ['#c98a86','#94697d','#5d4c6e','#33365a'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,H);const b=H*(.66+i*.085),p=R()*9;for(let X=0;X<=W;X+=W/140)x.lineTo(X,b-m*.05*Math.sin(X/W*(5+i*2)+p)-m*.025*Math.sin(X/W*(13+i*5)+p*2));x.lineTo(W,H);x.fill()})}
 if(k==='pastel'){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fff1f3');g.addColorStop(.5,'#ffe3ea');g.addColorStop(1,'#fdeccf');x.fillStyle=g;x.fillRect(0,0,W,H);
  const fl=(X,Y,r,h)=>{x.save();x.translate(X,Y);x.rotate(R()*6);for(let i=0;i<5;i++){x.rotate(1.2566);const q=x.createRadialGradient(0,-r*.5,0,0,-r*.5,r*.7);q.addColorStop(0,`hsl(${h},90%,93%)`);q.addColorStop(1,`hsl(${h},80%,79%)`);x.fillStyle=q;x.beginPath();x.ellipse(0,-r*.55,r*.36,r*.52,0,0,7);x.fill()}x.fillStyle='#f3bd48';x.beginPath();x.arc(0,0,r*.17,0,7);x.fill();x.restore()};
  for(let i=0;i<34;i++){const a=R()*6.283,e=.92+R()*.25;fl(W/2+Math.cos(a)*W*.52*e,H/2+Math.sin(a)*H*.52*e,m*(.05+R()*.06),335+R()*30)}for(let i=0;i<26;i++){x.fillStyle='#f9b7c677';x.beginPath();x.ellipse(R()*W,R()*H,m*.012,m*.006,R()*6,0,7);x.fill()}}}

function cloud(x,X,Y,r,c){x.fillStyle=c;x.beginPath();for(const[a,b,k]of[[-1.1,.1,.55],[-.45,-.25,.75],[.4,-.2,.7],[1.05,.12,.5]]){x.moveTo(X+a*r+k*r,Y+b*r);x.arc(X+a*r,Y+b*r,k*r,0,7)}x.rect(X-1.1*r,Y,2.15*r,.62*r);x.fill()}
function sheep(x,X,Y,r,f){x.save();x.translate(X,Y);x.scale(f*r,r);
 x.fillStyle='#4b3a3a';for(const a of[-.55,-.25,.3,.58]){x.beginPath();x.rect(a-.075,.45,.15,.62);x.fill()}
 const puff=(k,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<11;i++){const a=i/11*6.283,X=Math.cos(a)*.72,Y=Math.sin(a)*.46;x.moveTo(X+.32*k,Y);x.arc(X,Y,.32*k,0,7)}x.fill();x.beginPath();x.ellipse(0,0,.8,.55,0,0,7);x.fill()};puff(1.12,'#d9c4ac');puff(1,'#fffaf0');
 x.strokeStyle='#eadac4';x.lineWidth=.05;x.lineCap='round';for(const[a,b]of[[-.45,-.12],[-.05,.18],[.2,-.2],[-.3,.34]]){x.beginPath();x.arc(a,b,.13,.4,3.4);x.stroke()}
 x.fillStyle='#c9211a';x.beginPath();x.ellipse(.74,.2,.3,.13,-.35,0,7);x.fill();x.fillStyle='#f2b53c';x.beginPath();x.arc(.72,.34,.1,0,7);x.fill();
 x.fillStyle='#5b4646';x.beginPath();x.ellipse(.6,-.2,.22,.09,.5,0,7);x.fill();x.beginPath();x.ellipse(1.27,-.2,.2,.085,-.5,0,7);x.fill();
 x.fillStyle='#6a5252';x.beginPath();x.ellipse(.94,-.1,.29,.36,0,0,7);x.fill();
 x.fillStyle='#fffaf0';x.beginPath();for(const[a,b,k]of[[.74,-.42,.15],[.94,-.5,.18],[1.13,-.42,.15]]){x.moveTo(a+k,b);x.arc(a,b,k,0,7)}x.fill();
 x.strokeStyle='#e0a63a';x.lineWidth=.085;for(const q of[-1,1]){x.beginPath();x.arc(.94+q*.33,-.36,.13,q>0?3.6:-.5,q>0?8.6:-5.5,q<0);x.stroke()}
 x.strokeStyle='#1f1414';x.lineWidth=.045;for(const q of[-.11,.11]){x.beginPath();x.arc(.94+q,-.1,.055,3.3,6.1);x.stroke()}x.beginPath();x.arc(.94,.05,.07,.3,2.84);x.stroke();
 x.fillStyle='#f0928b88';for(const q of[-.17,.17]){x.beginPath();x.arc(.94+q,.02,.055,0,7);x.fill()}x.restore()}
function sheepBg(x,W,H,m,R){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffe3a6');g.addColorStop(.55,'#fff3d8');g.addColorStop(1,'#ffe9c4');x.fillStyle=g;x.fillRect(0,0,W,H);
 const s=x.createRadialGradient(W*.5,H*.3,0,W*.5,H*.3,m*.62);s.addColorStop(0,'#fffdf2');s.addColorStop(1,'#fffdf200');x.fillStyle=s;x.fillRect(0,0,W,H);
 cloud(x,W*.16,H*.1,m*.075,'#fffdf6cc');cloud(x,W*.86,H*.07,m*.06,'#fffdf6cc');cloud(x,W*.62,H*.035,m*.045,'#fffdf699');
 [['#b9cf86',.74,.035],['#93b866',.81,.03],['#6fa04f',.89,.022]].forEach((a,i)=>{x.fillStyle=a[0];x.beginPath();x.moveTo(0,H);for(let X=0;X<=W+1;X+=W/90)x.lineTo(X,H*a[1]-m*a[2]*Math.sin(X/W*(4.4+i)+i*2.1));x.lineTo(W,H);x.fill()});
 for(let i=0;i<46;i++){const X=R()*W,Y=H*(.9+R()*.09);x.fillStyle=['#e5483a','#ffd45e','#fff'][i%3];x.beginPath();x.arc(X,Y,m*(.004+R()*.004),0,7);x.fill()}
 sheep(x,W*.5-m*.29,H*.805,m*.088,1);sheep(x,W*.5+m*.31,H*.8,m*.082,-1);sheep(x,W*.5+m*.0,H*.86,m*.105,1);
 const L=m*.05;lantern(x,W*.09,H*.13,L);lantern(x,W*.91,H*.15,L)}
function blossom(x,X,Y,r,a){x.save();x.translate(X,Y);x.rotate(a);for(let i=0;i<5;i++){x.rotate(1.2566);const g=x.createRadialGradient(0,-r*.2,0,0,-r*.55,r*.7);g.addColorStop(0,'#ff9d9a');g.addColorStop(1,'#d3222b');x.fillStyle=g;x.beginPath();x.arc(0,-r*.52,r*.44,0,7);x.fill()}
 x.strokeStyle='#ffe08a';x.lineWidth=r*.05;x.fillStyle='#ffd257';for(let i=0;i<9;i++){x.rotate(.698);x.beginPath();x.moveTo(0,0);x.lineTo(0,-r*.42);x.stroke();x.beginPath();x.arc(0,-r*.44,r*.065,0,7);x.fill()}x.restore()}
function plumBg(x,W,H,m,R){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fff8e8');g.addColorStop(.5,'#fdeed2');g.addColorStop(1,'#f8dcb4');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){x.fillStyle=`rgba(222,170,80,${.08+R()*.2})`;x.beginPath();x.arc(R()*W,R()*H,m*(.003+R()*.011),0,7);x.fill()}
 const F=[],grow=(X,Y,a,l,w,d)=>{const n=7;let px=X,py=Y;x.strokeStyle='#4a2f28';x.lineCap='round';for(let i=0;i<n;i++){a+=(R()-.5)*.42;const nx=px+Math.cos(a)*l/n,ny=py+Math.sin(a)*l/n;x.lineWidth=Math.max(m*.0025,w*(1-i/n*.6));x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;if(d&&i>0&&i%2===0)grow(px,py,a+(i%4?1:-1)*(.5+R()*.5),l*.5,w*.5,d-1);if(R()>.45)F.push([px+(R()-.5)*m*.03,py+(R()-.5)*m*.03])}F.push([px,py])};
 grow(-m*.02,H*.05,.1,m*.62,m*.02,1);grow(-m*.02,H*.02,.95,m*.26,m*.013,1);grow(W+m*.02,H*.95,3.25,m*.62,m*.022,1);grow(W+m*.02,H*.98,4.1,m*.26,m*.013,1);
 F.forEach(f=>{if(R()>.3)blossom(x,f[0],f[1],m*(.02+R()*.02),R()*6);else{x.fillStyle='#c81f28';x.beginPath();x.arc(f[0],f[1],m*.009,0,7);x.fill()}});
 for(let i=0;i<16;i++){x.fillStyle='#e0525a99';x.beginPath();x.ellipse(R()*W,R()*H,m*.011,m*.006,R()*6,0,7);x.fill()}
 x.strokeStyle='#d4a24a';x.lineWidth=m*.004;x.strokeRect(m*.025,m*.025,W-m*.05,H-m*.05)}
function nightBg(x,W,H,m,R){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c1638');g.addColorStop(.7,'#26366e');g.addColorStop(1,'#4b4a80');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<130;i++){x.fillStyle=`rgba(255,246,214,${.25+R()*.7})`;x.beginPath();x.arc(R()*W,R()*H*.8,m*(.001+R()*.0024),0,7);x.fill()}
 const X=W*.5,Y=H*.2,r=m*.13,o=x.createRadialGradient(X,Y,r*.8,X,Y,r*3.2);o.addColorStop(0,'#ffe9a888');o.addColorStop(1,'#ffe9a800');x.fillStyle=o;x.fillRect(0,0,W,H);const q=x.createRadialGradient(X-r*.3,Y-r*.3,0,X,Y,r);q.addColorStop(0,'#fffdf0');q.addColorStop(1,'#ffe6a0');x.fillStyle=q;x.beginPath();x.arc(X,Y,r,0,7);x.fill();
 cloud(x,W*.2,H*.27,m*.07,'#8f9ccd44');cloud(x,W*.8,H*.16,m*.08,'#8f9ccd3a');
 ['#1c2750','#121a3a'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,H);for(let a=0;a<=W+1;a+=W/90)x.lineTo(a,H*(.89+i*.05)-m*.03*Math.sin(a/W*(5+i*3)+i*2));x.lineTo(W,H);x.fill()});
 const L=m*.05;lantern(x,W*.1,H*.16,L);lantern(x,W*.9,H*.13,L)}

/* ---------- 卡通全家福（自己畫的，不是照片） ---------- */
function person(x,X,Y,s,o){x.save();x.translate(X,Y);x.scale(s,s);x.lineCap=x.lineJoin='round';const E=(a,b,c,d,f,t=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,c,d,t,0,7);x.fill()},line=(w,c,f)=>{x.lineWidth=w;x.strokeStyle=c;x.beginPath();f();x.stroke()},SK=o.skin||'#ffdcc0';
 for(const q of[-1,1]){line(.3,o.pants,()=>{x.moveTo(q*.24,-.85);x.lineTo(q*.25,-.2)});E(q*.3,-.08,.25,.13,o.shoe||'#3b2a2a')}
 const h=o.back;if(h==='long'){x.fillStyle=o.hair;x.beginPath();x.roundRect?x.roundRect(-.68,-3,1.36,1.55,.5):x.rect(-.68,-3,1.36,1.55);x.fill()}if(h==='bun')E(0,-3.42,.3,.26,o.hair);if(h==='tails')for(const q of[-1,1]){E(q*.76,-2.72,.26,.32,o.hair,q*.4);E(q*.62,-2.86,.09,.09,'#e2311f')}
 x.fillStyle=o.top;x.beginPath();x.moveTo(-.38,-2.12);x.quadraticCurveTo(-.62,-2.05,-.64,-1.6);x.lineTo(-.72,-.72);x.quadraticCurveTo(0,-.56,.72,-.72);x.lineTo(.64,-1.6);x.quadraticCurveTo(.62,-2.05,.38,-2.12);x.closePath();x.fill();
 line(.07,o.trim,()=>{x.moveTo(-.71,-.78);x.quadraticCurveTo(0,-.62,.71,-.78)});line(.05,o.trim,()=>{x.moveTo(0,-2.08);x.lineTo(0,-.7)});for(const y of[-1.75,-1.42,-1.09])line(.055,o.trim,()=>{x.moveTo(-.15,y);x.lineTo(.15,y)});
 for(const[q,a]of[[-1,o.l],[1,o.r]]){const sx=q*.5,sy=-1.88,mx=(sx+a[0])/2+q*.16,my=(sy+a[1])/2+.16;line(.33,o.arm||o.top,()=>{x.moveTo(sx,sy);x.quadraticCurveTo(mx,my,a[0],a[1])});line(.34,o.trim,()=>{x.moveTo(a[0],a[1]);x.lineTo(a[0]+.001,a[1])});E(a[0]+(a[0]-mx)*.28,a[1]+(a[1]-my)*.28,.16,.16,SK)}
 x.fillStyle=o.trim;x.beginPath();x.ellipse(0,-2.1,.36,.13,0,0,7);x.fill();
 for(const q of[-1,1])E(q*.6,-2.65,.12,.15,SK);E(0,-2.7,.62,.6,SK);
 x.fillStyle=o.hair;x.beginPath();if(o.front==='bald'){for(const q of[-1,1]){x.moveTo(q*.4,-2.95);x.ellipse(q*.55,-2.85,.14,.27,q*.25,0,7)}}else if(o.front==='side'){x.moveTo(-.65,-2.62);x.bezierCurveTo(-.78,-3.5,.78,-3.55,.65,-2.62);x.quadraticCurveTo(.5,-2.95,.2,-3.02);x.quadraticCurveTo(-.3,-2.8,-.65,-2.62)}else if(o.front==='bang'){x.moveTo(-.65,-2.6);x.bezierCurveTo(-.8,-3.52,.8,-3.52,.65,-2.6);x.quadraticCurveTo(.6,-2.86,.44,-2.9);x.lineTo(-.44,-2.9);x.quadraticCurveTo(-.6,-2.86,-.65,-2.6)}else{x.moveTo(-.64,-2.66);x.bezierCurveTo(-.76,-3.48,.76,-3.48,.64,-2.66);x.quadraticCurveTo(.42,-3.02,0,-3.02);x.quadraticCurveTo(-.42,-3.02,-.64,-2.66)}x.fill();
 for(const q of[-1,1]){line(.055,'#3a2522',()=>x.arc(q*.24,-2.6,.1,3.4,6.02));E(q*.38,-2.45,.1,.065,'#f58f8299');line(.04,o.brow||o.hair,()=>{x.moveTo(q*.15,-2.82);x.quadraticCurveTo(q*.25,-2.87,q*.35,-2.81)})}
 x.fillStyle='#b8322c';x.beginPath();x.arc(0,-2.44,.14,.1,3.04);x.closePath();x.fill();
 if(o.glass)for(const q of[-1,1])line(.035,'#7a5a3a',()=>{x.arc(q*.24,-2.6,.18,0,7);x.moveTo(q*.06,-2.6);x.lineTo(0,-2.62)});if(o.beard)E(0,-2.2,.2,.11,'#f4f0ea');
 x.restore()}
function couplet(x,X,Y,w,h,s){x.save();x.translate(X,Y);x.fillStyle='#d11f1a';x.fillRect(-w/2,0,w,h);x.strokeStyle='#f4c552';x.lineWidth=w*.05;x.strokeRect(-w*.42,w*.08,w*.84,h-w*.16);x.fillStyle='#ffe08a';x.textAlign='center';x.textBaseline='middle';x.font=`900 ${w*.62}px ${FONTS[1][2]}`;const c=[...s];c.forEach((g,i)=>x.fillText(g,0,h*(i+.5)/c.length));x.restore()}
let toonC=null;function toon(){if(toonC)return toonC;const c=mk(1500,1000),x=c.getContext('2d'),B=985;
 person(x,560,B-60,212,{hair:'#33241f',front:'side',top:'#c8231c',trim:'#f4c552',pants:'#3a3f5c',l:[-.62,-1.02],r:[.62,-1.02]});
 person(x,935,B-60,200,{hair:'#4a2d22',back:'long',front:'bang',top:'#e8566a',trim:'#fff0c9',pants:'#6b3350',l:[-.62,-1.02],r:[.62,-1.02]});
 person(x,255,B-12,205,{hair:'#ece7e0',brow:'#cfc8bf',front:'bald',glass:1,beard:1,top:'#9c1a18',trim:'#f4c552',pants:'#3b3230',l:[-.78,-1.75],r:[.62,-1.0]});
 person(x,1240,B-12,195,{hair:'#cfc8c4',back:'bun',front:'round',glass:1,top:'#8d2f6b',trim:'#f7cf6b',pants:'#3c2a3c',l:[-.62,-1.0],r:[.8,-1.75]});
 couplet(x,78,560,104,350,'平安喜樂');couplet(x,1417,575,104,350,'吉祥如意');
 for(const[a,b,q,t,s]of[[133,628,-1,'#9c1a18','#f4c552'],[1362,640,1,'#8d2f6b','#f7cf6b']]){x.lineCap='round';for(const[w,c,l]of[[66,t,64],[70,s,26],[0,0,0]]){if(!w)continue;x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(a-q*l,b+l*.28);x.lineTo(a-q*(l-(w===70?1:30)),b+(l-(w===70?1:30))*.28);x.stroke()}x.fillStyle='#ffdcc0';x.beginPath();x.arc(a,b,34,0,7);x.fill();x.strokeStyle='#e9b795';x.lineWidth=4;for(const d of[-11,3,17]){x.beginPath();x.moveTo(a+q*12,b+d-3);x.lineTo(a+q*30,b+d-3);x.stroke()}}
 sheep(x,748,B-118,108,1);
 person(x,470,B,140,{hair:'#33241f',front:'round',top:'#f09a1a',trim:'#c8231c',pants:'#2f5a86',l:[-.85,-2.0],r:[.7,-1.1]});
 person(x,1035,B,134,{hair:'#4a2d22',back:'tails',front:'bang',top:'#e2311f',trim:'#ffe08a',pants:'#a51c3a',l:[-.3,-1.25],r:[.3,-1.25]});
 x.save();x.translate(1035,B-172);x.rotate(Math.PI/4);x.fillStyle='#d11f1a';x.fillRect(-52,-52,104,104);x.strokeStyle='#f4c552';x.lineWidth=6;x.strokeRect(-44,-44,88,88);x.rotate(-Math.PI/4);x.fillStyle='#ffe08a';x.font=`900 66px ${FONTS[1][2]}`;x.textAlign='center';x.textBaseline='middle';x.fillText('福',0,3);x.restore();
 return toonC=c}

/* ---------- 文字 ---------- */
const fontOf=(t,i)=>FONTS[S.font];
function layout(x,t,W,H){const f=fontOf(t),L=t.s.split('\n').map(l=>[...l]),m=Math.min(W,H);let fs=t.size/100*m;const meas=()=>{x.font=`${f[1]} ${fs}px ${f[2]}`;return L.map(l=>l.map(c=>x.measureText(c).width))};
 let w2=meas(),sp=fs*.04,T=w2.map(a=>a.reduce((s,v)=>s+v+sp,-sp)),w=Math.max(1,...T);if(w>W*.92){fs*=W*.92/w;w2=meas();sp=fs*.04;T=w2.map(a=>a.reduce((s,v)=>s+v+sp,-sp));w=Math.max(1,...T)}
 const lh=fs*1.3,h=lh*L.length,G=[];L.forEach((l,i)=>{let X=-T[i]/2;l.forEach((c,j)=>{G.push([c,X+w2[i][j]/2,-h/2+lh*(i+.5)]);X+=w2[i][j]+sp})});return{fs,w,h,G}}
function drawText(x,t,W,H){if(!t.s.trim())return null;x.save();const o=layout(x,t,W,H),{fs,G}=o,st=S.style;x.translate(t.x*W,t.y*H);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 const each=f=>G.forEach((g,i)=>f(g[0],g[1],g[2],i)),stroke=(c,w)=>{x.strokeStyle=c;x.lineWidth=fs*w;each((c,X,Y)=>x.strokeText(c,X,Y))},grad=(...s)=>Y=>{const g=x.createLinearGradient(0,Y-fs*.5,0,Y+fs*.5);s.forEach(a=>g.addColorStop(a[0],a[1]));return g},fill=f=>each((c,X,Y,i)=>{x.fillStyle=typeof f==='function'?f(Y,i):f;x.fillText(c,X,Y)}),sh=(c,b,y=0)=>{x.shadowColor=c;x.shadowBlur=fs*b;x.shadowOffsetY=fs*y},ns=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0};
 if(st==='gold'){sh('#0009',.12,.05);stroke('#6b0508',.17);ns();stroke('#c9211a',.10);fill(grad([0,'#fffbd6'],[.42,'#ffd75a'],[.55,'#e8a11c'],[1,'#fff0a0']))}
 if(st==='red'){sh('#0006',.12,.04);stroke('#fff',.2);ns();fill(grad([0,'#ef3b2c'],[1,'#a80f12']))}
 if(st==='white'){sh('#000a',.16,.04);stroke('#1d2433',.14);ns();fill('#fff')}
 if(st==='rainbow'){const C=['#e4261f','#f07c00','#d9a400','#1d9a3c','#1673d1','#8a35c4'];sh('#0007',.12,.05);stroke('#fff',.22);ns();fill((Y,i)=>C[i%6])}
 if(st==='plain'){stroke('#ffffffcc',.12);fill('#1c1a19')}
 x.restore();return o}
/* 沒有文字時的透明提示，只出現在預覽，不會存進圖片 */
function drawHint(x,t,W,H,s){const f=Math.min(W,H)*.045;x.save();x.font=`500 ${f}px ${FONTS[0][2]}`;const w=x.measureText(s).width+f*2,h=f*2.2,X=t.x*W-w/2,Y=t.y*H-h/2;x.fillStyle='#0000004d';x.fillRect(X,Y,w,h);x.strokeStyle='#ffffffb3';x.lineWidth=W/500;x.setLineDash([W/80,W/110]);x.strokeRect(X,Y,w,h);x.fillStyle='#fffffff0';x.textAlign='center';x.textBaseline='middle';x.fillText(s,t.x*W,t.y*H);x.restore();return[X,Y,w,h]}

/* ---------- 畫面 ---------- */
let demo=true; /* 剛打開時的範例，只要動手做就會消失，不會存進圖片 */
function badge(x,W,H){const m=Math.min(W,H),f=m*.044;x.save();x.font=`700 ${f}px ${FONTS[0][2]}`;const s='範例',w=x.measureText(s).width+f*1.2;x.fillStyle='#fffdf8';x.fillRect(m*.035,m*.035,w,f*1.8);x.fillStyle='#8e1712';x.textAlign='center';x.textBaseline='middle';x.fillText(s,m*.035+w/2,m*.035+f*.93);x.restore()}
const start=()=>{if(demo){demo=false;$('demoTip').hidden=true;$('msg').classList.remove('show')}};
let bgCache={};
function bgLayer(W,H){const k=S.bg+W+'x'+H;if(!bgCache[k]){if(Object.keys(bgCache).length>3)bgCache={};const c=mk(W,H);drawBg(c.getContext('2d'),W,H,S.bg);bgCache[k]=c}return bgCache[k]}
function render(c,ui){const x=c.getContext('2d'),W=c.width,H=c.height;x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,W,H);if(ui)boxes={};
 if(S.photo&&!S.cut)x.drawImage(S.shot,0,0,W,H);else x.drawImage(ui?bgLayer(W,H):(()=>{const b=mk(W,H);drawBg(b.getContext('2d'),W,H,S.bg);return b})(),0,0);
 if(S.photo&&S.cut){const k=S.ps*Math.min(W/S.shot.width,H/S.shot.height),w=S.shot.width*k,h=S.shot.height*k;x.save();x.shadowColor='#0006';x.shadowBlur=Math.min(W,H)*.018;x.drawImage(S.shot,S.px*W-w/2,S.py*H-h/2,w,h);x.restore();if(ui)boxes.p=[S.px*W-w/2,S.py*H-h/2,w,h]}
 if(ui&&demo){const T=toon(),k=Math.min(W*.96/T.width,H*.62/T.height);x.save();x.shadowColor='#0006';x.shadowBlur=Math.min(W,H)*.018;x.drawImage(T,W/2-T.width*k/2,H*.985-T.height*k,T.width*k,T.height*k);x.restore();const st=S.style;S.style='gold';drawText(x,{s:'新年快樂',x:.5,y:.17,size:14},W,H);drawText(x,{s:'平安健康　萬事如意',x:.5,y:.29,size:5.2},W,H);S.style=st;badge(x,W,H);return}
 S.t.forEach((t,i)=>{const o=drawText(x,t,W,H);if(!ui)return;if(o)boxes[i]=[t.x*W-o.w/2-o.fs*.15,t.y*H-o.h/2,o.w+o.fs*.3,o.h]});
 if(ui&&!S.t.some(t=>t.s.trim()))boxes[0]=drawHint(x,S.t[0],W,H,'點這裡輸入文字');
 if(ui&&sel!==null&&boxes[sel]&&(sel==='p'||S.t[sel].s.trim())){x.save();x.strokeStyle='#ffd24a';x.lineWidth=W/260;x.setLineDash([W/50,W/70]);x.strokeRect(...boxes[sel]);x.restore()}}
let got=false; /* 去背功能下載好了沒 */
let raf;function paint(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const k=Math.min(1,1000/Math.max(S.W,S.H)),w=Math.round(S.W*k),h=Math.round(S.H*k);if(V.width!==w||V.height!==h){V.width=w;V.height=h}render(V,true)})}
let at;function reshoot(now){clearTimeout(at);const f=()=>{if(S.photo)S.shot=adjust(S.photo,S.adj);paint()};now?f():at=setTimeout(f,120)}
const mark=(id,k)=>document.querySelectorAll('#'+id+' button').forEach(b=>{const on=b.dataset.k===String(k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
function sync(){S.t.forEach((t,i)=>{if($('t'+i).value!==t.s)$('t'+i).value=t.s});$('z0').value=S.t[0].size;$('z1').value=S.t[1].size;
 const full=!!S.photo&&!S.cut;$('bgLock').hidden=!full;document.querySelectorAll('#bgs button,#ratios button').forEach(b=>b.disabled=full);mark('bgs',full?'':S.bg);mark('ratios',full?'':S.ratio);mark('styles',S.style);mark('fonts',S.font);mark('g-year',S.pick);mark('g-day',S.pick);
 $('photoTools').hidden=!S.photo;$('pickT').textContent=S.photo?'換一張照片':'選一張照片';$('pickL').classList.toggle('main',!S.photo);$('cutGet').hidden=got;$('cutUse').hidden=!got;$('cutPick').hidden=$('cutNeed').hidden=!!S.photo&&!S.toon;$('cut').hidden=!S.photo||S.cut;$('uncut').hidden=!S.cut||S.toon;$('scaleL').hidden=!S.cut;$('beauty').hidden=!!S.toon;$('useToon').hidden=!!S.toon;$('drop').textContent=S.toon?'拿掉卡通全家福':'拿掉照片';$('ps').value=S.ps*100;
 for(const k of['white','smooth','bright'])$('a-'+k).value=S.adj[k]}
function all(){sync();paint()}
function setRatio(r){S.ratio=r;[,S.W,S.H]=RATIO[r]}

/* ---------- 字型：網路字型下載好再重畫 ---------- */
let ft;const css=document.createElement('link');css.rel='stylesheet';css.href='https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@700&family=Noto+Sans+TC:wght@900&family=Noto+Serif+TC:wght@900&display=swap';css.onload=()=>fonts(0);document.head.append(css);
function fonts(d=250){clearTimeout(ft);ft=setTimeout(async()=>{const f=FONTS[S.font],s=S.t.map(t=>t.s).join('');if(s&&document.fonts)try{const got=await Promise.race([document.fonts.load(`${f[1]} 40px "${f[3]}"`,s),new Promise(r=>setTimeout(r,8000,[]))]);if(got.length)paint()}catch{}},d)}

/* ---------- 操作 ---------- */
const TABS=['greet','bg','photo','cut','text'];
function tab(n){for(const k of TABS){$('p-'+k).hidden=k!==n;$('tab-'+k).setAttribute('aria-selected',k===n)}$('panels').scrollTop=0}
for(const k of TABS)$('tab-'+k).onclick=()=>tab(k);
function chip(id,k,label,fn){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=label;b.onclick=fn;$(id).append(b);return b}
[['g-year',YEAR],['g-day',DAY]].forEach(([id,L])=>L.forEach(g=>chip(id,g[0],g[0],()=>{start();S.pick=g[0];S.t[0].s=g[0];S.t[1].s=g[1];if(!S.t[2].s)S.t[2].s=sign0();S.style=g[3];if(!S.photo||S.cut)S.bg=g[2];else if(S.style==='red')S.style='gold';sel=null;all();fonts(0)})));
$('clearT').onclick=()=>{start();S.t.forEach(t=>t.s='');S.pick=null;sel=null;all()};
for(const k in BGS){const b=chip('bgs',k,BGS[k],()=>{start();S.bg=k;all()}),c=mk(150,150);drawBg(c.getContext('2d'),150,150,k);c.setAttribute('aria-hidden','true');b.prepend(c)}
for(const k in RATIO)chip('ratios',k,RATIO[k][0],()=>{start();setRatio(k);if(S.cut)fitCut();all()});
for(const k in STYLES)chip('styles',k,STYLES[k],()=>{start();S.style=k;all()});
FONTS.forEach((f,i)=>chip('fonts',i,f[0],()=>{start();S.font=i;all();fonts(0)}));
[0,1,2].forEach(i=>{$('t'+i).oninput=e=>{start();S.t[i].s=e.target.value;S.pick=null;if(i===2)try{localStorage.setItem('heka.sign',e.target.value)}catch{}mark('g-year');mark('g-day');paint();fonts()}});
$('z0').oninput=e=>{S.t[0].size=+e.target.value;paint()};$('z1').oninput=e=>{S.t[1].size=+e.target.value;paint()};$('place').onclick=()=>{place();all()};
for(const k of['white','smooth','bright'])$('a-'+k).oninput=e=>{S.adj[k]=+e.target.value;reshoot()};
$('auto').onclick=()=>{S.adj={...autoAdj(S.photo),white:35,smooth:25};reshoot(true);sync()};
$('ps').oninput=e=>{S.ps=e.target.value/100;paint()};

function readPhoto(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,MAX/Math.max(i.naturalWidth,i.naturalHeight)),c=mk(i.naturalWidth*k,i.naturalHeight*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c)};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('這張照片打不開，請換一張，或先轉成 JPG。'))};i.src=u})}
function usePhoto(c){start();S.toon=false;S.photo=S.orig=c;S.cut=false;S.adj={...ADJ};S.W=c.width;S.H=c.height;if(S.style==='red')S.style='gold';sel=null;place();reshoot(true);sync()}
$('pick').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;busy('正在打開照片');try{usePhoto(await readPhoto(f))}catch(x){say(x.message)}busy()};
$('useToon').onclick=()=>{start();const c=toon();S.photo=S.orig=c;S.cut=true;S.toon=true;S.adj={...ADJ};S.bbox=[0,0,c.width,c.height];setRatio(S.ratio);place();fitCut();sel=null;reshoot(true);sync()};
$('drop').onclick=()=>{S.toon=false;S.photo=S.orig=S.shot=null;S.cut=false;setRatio(S.ratio);place();sel=null;all()};
$('uncut').onclick=()=>{const a=S.adj;usePhoto(S.orig);S.adj=a;reshoot(true);sync()};

/* 去背功能：使用者自己決定要不要下載，沒按就不會抓模型 */
const BIG='heka-big-v1',PACK=[['./ort/ort.wasm.min.js',53796],['./ort/ort-wasm-simd-threaded.mjs',24738],['./ort/ort-wasm-simd-threaded.wasm',14848852],['./model/u2net-int8.part0',22500000],['./model/u2net-int8.part1',21677451]],PACKSUM=PACK.reduce((s,p)=>s+p[1],0),abs=p=>new URL(p,location.href).href.split('?')[0];
async function checkPack(){try{const c=await caches.open(BIG);got=(await Promise.all(PACK.map(p=>c.match(abs(p[0]))))).every(Boolean)}catch{got=false}sync()}
let stopGet=null;
$('get').onclick=async()=>{if(!('caches'in window))return say('這個瀏覽器不能存去背功能，請改用 Safari 或 Chrome 開啟。');
 stopGet=new AbortController();$('getAsk').hidden=true;$('getRun').hidden=false;let at=0;const show=()=>{const p=Math.min(99,Math.floor(at/PACKSUM*100));$('getBar').value=p;$('getPct').textContent=`正在下載 ${p}%（${Math.round(at/1e6)} / ${Math.round(PACKSUM/1e6)} MB）`};show();
 try{const c=await caches.open(BIG);for(const[p,n]of PACK){const u=abs(p);if(await c.match(u)){at+=n;show();continue}
   const r=await fetch(u,{headers:{'x-heka-get':'1'},signal:stopGet.signal});if(!r.ok)throw Error('net');const parts=[];let len=0;if(r.body){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);len+=value.length;at+=value.length;show()}}else{const b=await r.arrayBuffer();parts.push(b);len=b.byteLength;at+=len;show()}
   if(len!==n)throw Error('net');await c.put(u,new Response(new Blob(parts),{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}}))}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}await checkPack();say(got?'去背功能下載好了，可以使用了。':'沒有存成功，請再試一次。')}
 catch(e){if(e.name!=='AbortError')say(e.name==='QuotaExceededError'?'手機空間不夠，請清出一些空間再試。':'下載沒有完成。請確認網路，再按一次，會從中斷的檔案接著下載。')}
 stopGet=null;$('getAsk').hidden=false;$('getRun').hidden=true};
$('getStop').onclick=()=>stopGet&&stopGet.abort();
$('getDel').onclick=async()=>{if(!confirm('要移除去背功能嗎？之後想用，要再下載約 60MB。'))return;if(worker){worker.terminate();worker=null}try{const c=await caches.open(BIG);await Promise.all(PACK.map(p=>c.delete(abs(p[0]))))}catch{}await checkPack();say('去背功能已移除。')};
$('cutPick').onclick=()=>$('pick').click();

/* 去背後的人物靠下放，上面留給賀詞 */
function fitCut(){const[x0,y0,x1,y1]=S.bbox,w=S.photo.width,h=S.photo.height,base=Math.min(S.W/w,S.H/h),bw=x1-x0,bh=y1-y0,k=Math.min(S.H*.62/bh,S.W*.94/bw),low=y1>h*.97;S.ps=k/base;S.px=.5-((x0+x1)/2-w/2)*k/S.W;S.py=(low?1.004:.95)-(y1-h/2)*k/S.H}
$('cut').onclick=()=>{const src=S.orig;busy('正在準備去背','第一次會比較久');let W;try{W=worker||(worker=new Worker('./cutout-worker.js'))}catch{busy();return say('這支手機的瀏覽器不支援去背。')}
 const fail=t=>{busy();W.terminate();worker=null;sync();say(t)};
 W.onerror=()=>fail('去背沒有成功。請連上 Wi-Fi，關掉其他 App 再試一次。');
 W.onmessage=({data:d})=>{if(d.step)return busy('正在去背','大約需要幾秒鐘');
  if(d.error)return d.error==='nothing'?(busy(),sync(),say('找不到清楚的人物，請換一張主角明顯的照片。')):fail(/download|fetch|network/i.test(d.error)?'去背功能的檔案不完整。請按「移除去背功能」，再重新下載。':'去背沒有成功。請關掉其他 App 再試一次。');
  busy();if(S.orig!==src)return;const c=mk(d.img.width,d.img.height);c.getContext('2d').putImageData(d.img,0,0);S.photo=c;S.cut=true;S.bbox=d.bbox;setRatio(S.ratio);place();fitCut();sel=null;reshoot(true);sync()};
 const s=mk(320,320),x=s.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';let a=src;while(a.width>1280||a.height>1280){const b=mk(a.width/2,a.height/2);b.getContext('2d').drawImage(a,0,0,b.width,b.height);a=b}x.drawImage(a,0,0,320,320);
 const img=src.getContext('2d').getImageData(0,0,src.width,src.height);W.postMessage({img,small:x.getImageData(0,0,320,320)},[img.data.buffer])};

/* 拖曳和兩指縮放 */
const P=new Map();let drag=null,pinch=null,tapped=null;const pos=e=>{const r=V.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
const hit=(X,Y)=>[2,1,0,'p'].find(k=>{const b=boxes[k],p=V.width*.02;return b&&X*V.width>=b[0]-p&&X*V.width<=b[0]+b[2]+p&&Y*V.height>=b[1]-p&&Y*V.height<=b[1]+b[3]+p});
function move(X,Y){if(sel==='p'){S.px=X;S.py=Y}else{S.t[sel].x=Math.abs(X-.5)<.015?.5:X;S.t[sel].y=Y}}
function size(v){if(v===undefined)return sel==='p'?S.ps:S.t[sel].size;if(sel==='p')S.ps=Math.max(.1,Math.min(4,v));else S.t[sel].size=Math.max(2.5,Math.min(34,v))}
const gap=()=>{const[a,b]=[...P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
V.onpointerdown=e=>{if(demo){start();tapped=0;paint();return}const[X,Y]=pos(e);P.set(e.pointerId,[X,Y]);try{V.setPointerCapture(e.pointerId)}catch{}if(P.size===2&&sel!==null){drag=null;pinch=[gap(),size()];return}const h=hit(X,Y);sel=h===undefined?null:h;if(sel!==null){const o=sel==='p'?[S.px,S.py]:[S.t[sel].x,S.t[sel].y];drag=[X-o[0],Y-o[1],X,Y,false]}paint()};
V.onpointermove=e=>{if(!P.has(e.pointerId))return;const[X,Y]=pos(e);P.set(e.pointerId,[X,Y]);if(pinch&&P.size===2){size(pinch[1]*gap()/Math.max(.02,pinch[0]));sync();return paint()}if(!drag)return;if(!drag[4]&&Math.hypot(X-drag[2],Y-drag[3])<.012)return;drag[4]=true;const c=v=>Math.max(-.2,Math.min(1.2,v));move(c(X-drag[0]),c(Y-drag[1]));paint()};
const up=e=>{P.delete(e.pointerId);if(pinch){if(P.size<2)pinch=null;drag=null;return}if(drag&&!drag[4]&&e.type==='pointerup'&&sel!=='p'&&sel!==null)tapped=sel;drag=null};V.onpointerup=V.onpointercancel=up;
V.onclick=()=>{if(tapped===null)return;const i=tapped;tapped=null;tab('text');$('t'+i).focus()};
V.addEventListener('wheel',e=>{if(sel===null)return;e.preventDefault();size(size()*(e.deltaY<0?1.05:.95));all()},{passive:false});

/* 存圖和分享 */
let file=null;const blobOf=c=>new Promise(r=>c.toBlob(r,'image/jpeg',.93)),dataOf=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
$('done').onclick=async()=>{if(demo){tab('greet');return say('這張是範例。先選一句賀詞，或放上照片，再存圖。')}const c=mk(S.W,S.H);render(c,false);const b=await blobOf(c);if(!b)return say('存圖沒有成功，請關掉其他 App 再試一次。');const d=new Date(),z=n=>String(n).padStart(2,'0');file=new File([b],`賀卡_${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.jpg`,{type:'image/jpeg'});$('outImg').src=await dataOf(b);
 let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch{}$('share').hidden=!can;$('down').classList.toggle('main',!can);const o=$('out');o.showModal?o.showModal():o.setAttribute('open','')};
$('share').onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')say('這支手機沒辦法直接傳送，請先按「存到手機」。')}};
$('down').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)};
$('close').onclick=()=>{const o=$('out');o.close?o.close():o.removeAttribute('open')};
$('reset').onclick=()=>{if((S.photo||S.t.some(t=>t.s))&&!confirm('要清掉現在的內容，重新做一張嗎？'))return;S=fresh();demo=true;$('demoTip').hidden=false;place();sel=null;tab('greet');all()};

const UA=navigator.userAgent;if(/\bLine\/|FBAN|FBAV|Instagram/i.test(UA)){$('inapp').hidden=false;const u=new URL(location.href);if(/\bLine\//i.test(UA)){u.searchParams.set('openExternalBrowser','1');$('outside').href=u.href}else $('outside').outerHTML='<b>請按右上角選單，選「在瀏覽器開啟」。</b>'}
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker&&navigator.serviceWorker.register('./sw.js').catch(()=>{});
S=fresh();place();all();checkPack();
