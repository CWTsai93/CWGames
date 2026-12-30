# CWGames

CW 自己做的小遊戲和小工具，純前端靜態網頁，用 GitHub Pages 發佈。

公開網址：<https://cwtsai93.github.io/CWGames/>

## 目前收錄

| 名稱 | 路徑 | 說明 |
| --- | --- | --- |
| 方塊時光 | [`/fangkuai/`](./fangkuai/) | 繁體中文堆方塊消行遊戲，大按鈕操作、速度可選、可離線遊玩 |
| 賀卡時光 | [`/heka/`](./heka/) | 做賀年圖、早安圖、生日賀圖，照片可美白、去背，全部在手機裡處理。去背是選用功能，使用者按下載才會抓約 60MB |

## 檔案結構

```
CWGames/
├── index.html          ← 目錄首頁（小遊戲、小工具）
├── README.md
├── fangkuai/           ← 方塊時光（單一頁面 PWA）
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icon-*.png / apple-touch-icon.png / favicon-32.png
└── heka/               ← 賀卡時光（PWA）
    ├── index.html      ← 畫面
    ├── style.css
    ├── app.js          ← 賀詞、背景、文字、美白（賀詞清單在檔案最上面）
    ├── cutout-worker.js← 去背
    ├── sw.js
    ├── model/          ← 去背模型 44MB，拆成兩個檔
    ├── ort/            ← 執行模型用的 ONNX Runtime
    ├── LICENSES.txt
    └── icon-*.png / apple-touch-icon.png / favicon-32.png / og.jpg
```

## 發佈設定

Settings → Pages → Source：`Deploy from a branch`，Branch `main`、資料夾 `/ (root)`。

推上 `main` 之後約 1–2 分鐘自動更新。

## 之後要再加一個遊戲

1. 在根目錄開一個新資料夾（例如 `sudoku/`），裡面放該遊戲的 `index.html`
2. 打開根目錄的 `index.html`，複製 `<li class="game-item">` 那整段，改成新遊戲的路徑、名稱、說明與圖示
3. commit、push，首頁就會多一張卡片

## 改版注意

改過 `fangkuai/index.html` 後，請把 `fangkuai/sw.js` 最上面的 `VERSION`（`fangkuai-v1`）版本號 +1，否則已加到主畫面的手機會繼續用舊快取。

`heka/` 不用改版本號，手機連上網就會拿到新版。只有換去背模型時，才把 `heka/sw.js` 的 `BIG`（`heka-big-v1`）+1。

兩個 App 的快取放在同一個網址底下。`fangkuai/sw.js` 目前換版時會清掉所有其他快取，包括賀卡時光的去背模型，家人下次去背要重新下載。下次改方塊時光時，可以順手把 `filter((k) => k !== VERSION)` 改成 `filter((k) => k.startsWith("fangkuai-") && k !== VERSION)`。
