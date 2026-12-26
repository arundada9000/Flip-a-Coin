// Draws every PNG and JPG the site needs, from the site's own art. Run after a design change:
//   node build.mjs && node scripts/pictures.mjs && node build.mjs
import { readdirSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { launch, sleep } from "./chrome.mjs";
import { serve } from "./serve.mjs";
import { mark, faceSvg } from "../src/art.mjs";
import { plain } from "../src/layout.mjs";
import { POSTS, postArt } from "../src/posts/index.mjs";

const out = (p) => fileURLToPath(new URL(`../src/static/${p}`, import.meta.url));
mkdirSync(out("icons"), { recursive: true });
mkdirSync(out("og"), { recursive: true });
const only = process.argv[2];
const { server, url } = await serve(0);
const A = `/assets/${readdirSync(new URL("../dist/assets", import.meta.url))[0]}`;
const chrome = await launch();

/* ---- icons ---- */
async function icons() {
  const page = await chrome.page({ width: 512, height: 512 });
  await page.go(`${url}/favicon.svg`);
  await page.go(`${url}/offline`);
  const draw = async (name, size, svg, back = "transparent") => {
    await page.s("Emulation.setDeviceMetricsOverride", { width: size, height: size, deviceScaleFactor: 1, mobile: false });
    await page.s("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
    await page.eval(`document.documentElement.innerHTML=${JSON.stringify(`<body style="margin:0;padding:0;min-height:0;background:${back}">${svg}<style>html{background:${back}!important}svg{display:block!important;width:${size}px!important;height:${size}px!important}*{animation:none!important}</style></body>`)}`);
    await sleep(60);
    await page.shot(out(`icons/${name}.png`));
  };
  await draw("icon-48", 48, mark());
  await draw("icon-192", 192, mark());
  await draw("icon-512", 512, mark());
  await draw("maskable-192", 192, mark({ pad: 34 }), "#b4d9cc");
  await draw("maskable-512", 512, mark({ pad: 34 }), "#b4d9cc");
  await draw("apple-touch-icon", 180, mark({ pad: 18 }), "#b4d9cc");
  // Android keeps only the outline of a badge, so it is one flat white coin with a face cut out
  await draw("badge-96", 96, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="#fff" fill-rule="evenodd" d="M48 4a44 44 0 1 1 0 88a44 44 0 0 1 0-88zM25 22c-5 5-6 14-3 22-4 16 8 32 26 32s30-16 26-32c3-8 2-17-3-22-7-1-12 3-15 7-5-1-11-1-16 0-3-4-8-8-15-7zM37 44a5 5 0 1 1 0 10a5 5 0 0 1 0-10zM59 44a5 5 0 1 1 0 10a5 5 0 0 1 0-10zM43 60h10l-5 6z"/></svg>`);
  const sprite = await page.eval(`fetch("${A}/sprite.svg").then(r=>r.text())`);
  for (const id of ["toss", "decide", "play", "lab"]) await draw(`go-${id}`, 96, `${sprite.replace("<svg", '<svg style="position:absolute;width:0!important;height:0!important"')}<svg viewBox="0 0 48 48" style="color:#fff;--c:#c9602f"><circle cx="24" cy="24" r="24" fill="#b04a1b"/><use href="#${id}" x="11" y="11" width="26" height="26"/></svg>`);
}

/* ---- share images ---- */
const OG = {
  home: ["Flip a coin", "One of these is always right.", "copper", "sikka"],
  decide: ["This or that?", "Put both on a coin. Let it fall.", "copper", "custom", ["Go out", "Stay in"]],
  play: ["Play the odds", "Three coin games against a red panda.", "gold", "sikka"],
  lab: ["Toss a million", "Watch chance settle down.", "silver", "words"],
  board: ["Your board", "A hole for every toss.", "aged", "sikka"],
  blog: ["The Flip Side", "Coins, chance and making up your mind.", "copper", "sikka", null, "T"],
  help: ["How to use it", "Tap, flick, spin, wind up.", "bimetal", "sikka"],
  faq: ["Questions", "Is it fair? Can it land on its edge?", "silver", "yesno"],
  about: ["A head and a tail", "Meet Sikka, the red panda on the coin.", "bimetal", "sikka", null, "T"],
  developer: ["Arun Neupane", "Frontend developer, UI/UX designer, Kathmandu.", "copper", "custom", ["Arun Neupane", "Say hello"]],
  contact: ["Say hello", "Messages go straight to Arun.", "copper", "custom", ["Say hello", "Hello"]],
};
async function og(list) {
  const page = await chrome.page({ width: 1200, height: 630 });
  await page.go(`${url}/offline`);
  for (const [name, title, sub, coin] of list) {
    await page.eval(`(async()=>{
      const {coinImg}=await import("${A}/js/thumb.js");
      const lines=Array.from({length:26},(_,i)=>{const r=70+i*34;return [0,Math.PI].map(s=>"M"+Array.from({length:361},(_,d)=>{const a=d/180*Math.PI,k=r+22*Math.sin(a*18+s);return (860+k*Math.cos(a)).toFixed(1)+" "+(300+k*Math.sin(a)).toFixed(1)}).join("L")+"Z").join("")}).join("");
      const art=${typeof coin === "string" ? JSON.stringify(coin) : `coinImg(${JSON.stringify({ metal: coin[0], design: coin[1], custom: coin[2] || ["", ""], side: coin[3] || "H", size: 960 })})`};
      document.body.className="";
      document.body.innerHTML='<style>*{animation:none!important}.w{display:inline}html,body{background:#b4d9cc!important;overflow:hidden;padding:0!important;margin:0}#g{position:absolute;inset:0;width:1200px;height:630px}#t{position:absolute;left:64px;top:0;height:560px;width:560px;display:flex;flex-direction:column;justify-content:center;color:#132e28}#t h1{font-size:${title.length > 34 ? 74 : title.length > 22 ? 88 : 118}px;line-height:.9;max-width:none;text-wrap:balance}#t p{font-size:30px;line-height:1.3;margin-top:20px;font-weight:550}#c{position:absolute;right:52px;top:62px;width:480px;height:480px;border-radius:50%;box-shadow:0 26px 60px #0c3a2f8c}#c>*{width:480px;height:480px;border-radius:50%;display:block}#f{position:absolute;left:0;right:0;bottom:0;height:70px;background:#e6f3ec;border-top:9px solid transparent;display:flex;align-items:center;gap:13px;padding:0 64px;font:700 34px Khand;color:#132e28;background-clip:padding-box}#f svg{width:46px;height:46px}#f span{margin-left:auto;font:600 24px Figtree}#e{position:absolute;left:0;right:0;bottom:70px;height:9px;background:repeating-linear-gradient(90deg,#246a5b 0 3px,#b4d9cc 3px 7px)}</style><svg id="g"><path d="'+lines+'" fill="none" stroke="#8dc3b2" stroke-width="2"/></svg><div id="t"><h1>${title.replace(/'/g, "\\u2019")}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div id="c">'+art+'</div><div id="e"></div><div id="f">'+${JSON.stringify(mark())}+'EasyFlipping<span>${name === "developer" ? "arundada9000.vercel.app" : "Free coin toss by Arun Neupane"}</span></div>';
      await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode()));
    })()`);
    await sleep(80);
    await page.shot(out(`og/${name}.jpg`), { type: "jpeg" });
  }
  if (page.errors.length) console.log(page.errors);
}

/* ---- the screenshots an installer shows ---- */
const SEEN = `sessionStorage.setItem("ef.in","1");if(!localStorage.getItem("easyflipping.v2"))localStorage.setItem("easyflipping.v2",JSON.stringify({seen:{coach:true},proof:{first:1767000000000,even:1767000000000},tally:{h:12,t:11,edge:0,best:3},log:Array.from("HTTHHTHTTTHHTHHTTHTHHHT",(r,i)=>({at:1767000000000+i*60000,from:"toss",r}))}))`;
async function shots() {
  for (const [name, o] of [["shot-wide", { width: 1280, height: 800 }], ["shot-tall", { width: 390, height: 844, dpr: 2, mobile: true }]]) {
    const page = await chrome.page(o);
    await page.init(SEEN);
    await page.go(url);
    await sleep(1500);
    await page.shot(out(`icons/${name}.jpg`), { type: "jpeg" });
  }
}
/* ---- README screenshots. Not part of a normal run: node scripts/pictures.mjs readme ---- */
async function readme() {
  const desk = { width: 1360, height: 850 };
  const phone = { width: 390, height: 844, dpr: 2, mobile: true };
  const dark = 'localStorage.setItem("easyflipping.v2",JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("easyflipping.v2")),{settings:{side:"tails"}})));';
  const proofs = 'if(!sessionStorage.p){sessionStorage.p=1;const s=JSON.parse(localStorage.getItem("easyflipping.v2"));s.proof=Object.fromEntries(["first","apprentice","five","even","decider","gut","caller"].map((k,i)=>[k,1767000000000+i*864e5]));localStorage.setItem("easyflipping.v2",JSON.stringify(s))}';
  const coins = (n) => async (p) => { await p.eval(`(()=>{const i=document.querySelector("#count");i.value="${n}";i.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(900); await p.eval(`document.querySelector("#toss").click()`); await sleep(5200); };
  const list = [
    ["desktop-toss", "/", desk, "", async (p) => { await p.eval(`document.querySelector("#toss").click()`); await p.until(`document.querySelector("#call").classList.contains("in")`); await sleep(1700); }],
    ["desktop-decide", "/decide#a=Momo&b=Pizza", desk, dark, async (p) => { await p.eval(`document.querySelector("#go").click()`); await p.until(`document.querySelector("[data-hope]")`, 12000); await sleep(1500); }],
    ["desktop-lab", "/lab", desk, "", async (p) => { await sleep(1200); await p.eval("scrollTo(0,130)"); }],
    ["desktop-board", "/board", desk, proofs, null],
    ["phone-toss", "/", phone, "", coins(6)],
    ["phone-play", "/play", phone, dark, null],
    ["phone-board", "/board", phone, proofs, null],
    ["phone-pocket", "/", phone, "", async (p) => { await p.eval(`document.querySelector("#pocket").click()`); }],
  ];
  mkdirSync(new URL("../screenshots/", import.meta.url), { recursive: true });
  await Promise.all([0, 1].map(async () => { while (list.length) await one(...list.shift()); }));
  async function one(name, path, size, extra, act) {
    const page = await chrome.page(size);
    await page.init(SEEN + ";" + extra);
    await page.go(url + path);
    await sleep(1300);
    await act?.(page);
    await sleep(900);
    await page.shot(fileURLToPath(new URL(`../screenshots/${name}.jpg`, import.meta.url)), { type: "jpeg" });
    await page.close();
  }
}
const posts = POSTS.map((p) => [`blog-${p.slug}`, plain(p.title), "", postArt(p).replace(/'/g, "")]);
const pages = Object.entries(OG).map(([n, [t, s, ...c]]) => [n, t, s, c]);
const all = { icons, og: () => Promise.all([og(pages), og(posts)]), shots };
if (only === "readme") await readme();
else for (const k of only ? [only] : Object.keys(all)) await all[k]();
await chrome.close();
server.close();
console.log("Pictures drawn");
void faceSvg;
process.exit(0);
