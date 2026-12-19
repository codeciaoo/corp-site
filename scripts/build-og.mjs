// SNS 共有用の画像（public/og.png、1200×630）を、刷新後のサイトと同じ書体・配色・写真で描いて保存する。
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fontCss = (await readFile(join(root, "src/styles/fonts.generated.css"), "utf8")).replace(
  /url\("\.\.\/assets\/fonts\//g,
  `url("${pathToFileURL(join(root, "src/assets/fonts")).href}/`,
);
const logo = (await readFile(join(root, "src/assets/logo-paths.svg"), "utf8"))
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "");
const photoUrl = `data:image/webp;base64,${(await readFile(join(root, "public/images/editorial/hero-material.webp"))).toString("base64")}`;

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
${fontCss}
*{box-sizing:border-box;margin:0}
body{
  width:1200px;height:630px;background:#f6f3ec;color:#191816;
  font-family:"Inter","Noto Sans JP",sans-serif;position:relative;overflow:hidden;
  padding:52px 64px;display:flex;flex-direction:column;justify-content:space-between;
}
.top{display:flex;justify-content:space-between;align-items:center}
.logo{color:#146e6a}
.logo svg{height:24px;width:auto;display:block}
.lab{font-family:"Newsreader",serif;font-style:italic;font-size:20px;color:#0e5451;letter-spacing:.01em}
.mid{display:grid;grid-template-columns:1.18fr .82fr;gap:40px;align-items:center;margin:auto 0}
.pair{margin-bottom:22px}
.pair:last-child{margin-bottom:0}
.k{display:flex;align-items:center;gap:8px;font-family:"Newsreader",serif;font-style:italic;font-size:18px;color:#57534b;margin-bottom:6px}
.k i{width:8px;height:8px;border-radius:50%;box-shadow:inset 0 0 0 1.25px #146e6a;display:inline-block}
.k i.on{background:#146e6a}
.jp{font-family:"Shippori Mincho",serif;font-weight:500;font-size:52px;line-height:1.22;font-feature-settings:"palt";letter-spacing:.01em}
.hi{color:#146e6a}
.bye{color:#f6f3ec;-webkit-text-stroke:2.2px #146e6a;paint-order:stroke fill}
.pic img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:4px;box-shadow:0 20px 50px rgba(25,24,22,.1)}
.bot{border-top:1px solid rgba(25,24,22,.16);padding-top:18px;display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#57534b;letter-spacing:.04em}
</style></head><body>
<div class="top">
  <div class="logo"><svg viewBox="0 0 2917 389" fill="currentColor">${logo}</svg></div>
  <p class="lab">Hello / Goodbye · Tokyo</p>
</div>
<div class="mid">
  <div>
    <div class="pair">
      <p class="k"><i class="on"></i>Hello</p>
      <p class="jp hi">こんにちは 新しい仕組み</p>
    </div>
    <div class="pair">
      <p class="k"><i></i>Goodbye</p>
      <p class="jp bye">さよなら これまでのやり方</p>
    </div>
  </div>
  <div class="pic"><img src="${photoUrl}" alt=""></div>
</div>
<div class="bot">
  <span>紙やExcel、手作業で続けてきた業務を、長く使えるシステムに置き換えるソフトウェア会社</span>
  <span>code-ciao.com</span>
</div>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: join(root, "public/og.png") });
await browser.close();
console.log("public/og.png を書き出しました");
