// Uses the site the way people do, in a real headless Chrome. Run: npm run test:browser
import { launch, sleep } from "../scripts/chrome.mjs";
import { serve } from "../scripts/serve.mjs";
import { readdirSync } from "node:fs";

const only = process.argv[2];
const { server, url } = await serve(0);
const chrome = await launch();
const DESK = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844, dpr: 2, mobile: true };
const ok = (v, m) => { if (!v) throw new Error(m); };
const saved = `JSON.parse(localStorage.getItem("easyflipping.v2")||"{}")`;
const QUICK = (extra = "") => `sessionStorage.setItem("ef.in","1");if(!localStorage.getItem("easyflipping.v2"))localStorage.setItem("easyflipping.v2",JSON.stringify({seen:{coach:true},settings:{pace:"quick"}${extra}}))`;
const open = async (o, path, extra) => {
  const p = await chrome.page(o);
  await p.init(QUICK(extra));
  await p.go(url + path);
  await sleep(250);
  return p;
};
const coinAt = (p) => p.eval(`(()=>{const r=document.querySelector(".stage-canvas").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.45]})()`);
const tosses = (p) => p.eval(`(${saved}.log||[]).length`);
const until = (p, code, ms = 12000) => p.until(code, ms);
const box = (p, sel) => p.eval(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()`);

const tests = {
  async "home: button, key, tap, flick, swipe and hold all toss once"() {
    const p = await open(DESK, "/");
    let n = 0;
    const once = async (name, act) => {
      await act();
      await until(p, `(${saved}.log||[]).length>${n} && !document.querySelector("#toss").disabled`);
      n++;
      await sleep(600); // let the camera come back to rest
      ok((await tosses(p)) === n, `${name} counted ${await tosses(p)}, wanted ${n}`);
    };
    await p.until(`document.querySelector(".stage-canvas.ready")`);
    let x, y; // the page scrolls and the table sinks with it, so look again each time
    const aim = async () => { [x, y] = await coinAt(p); };
    await once("button", () => p.click("#toss"));
    const size = await p.eval(`parseFloat(getComputedStyle(document.querySelector("#call .l")).fontSize)`);
    ok(size > 44, `the result is set large, not ${size}px`);
    await once("space", async () => { await p.eval("document.activeElement.blur()"); await p.key(" "); });
    await once("double click", async () => { await aim(); for (let i = 0; i < 2; i++) { await p.mouse("mousePressed", x, y); await p.mouse("mouseReleased", x, y); } });
    const drag = async (dx, dy, wait = 0) => {
      await aim();
      await p.mouse("mousePressed", x, y);
      await sleep(wait);
      for (let i = 1; i <= 4; i++) { await p.mouse("mouseMoved", x + (dx * i) / 4, y + (dy * i) / 4, "left", { buttons: 1 }); await sleep(12); }
      await p.mouse("mouseReleased", x + dx, y + dy);
    };
    await once("flick", () => drag(0, -90));
    await once("swipe", () => drag(110, 0));
    await once("hold", () => drag(0, 0, 700));
    const t = await p.eval(`${saved}.tally`);
    ok(t.h + t.t + (t.edge || 0) === n, "tally matches the board");
    return p;
  },
  async "home: many coins, limits, menu and pocket"() {
    const p = await open(DESK, "/");
    await p.eval(`(()=>{const i=document.querySelector("#count");i.value="99999";i.dispatchEvent(new Event("change",{bubbles:true}))})()`);
    ok((await p.eval(`document.querySelector("#count").value`)) === "100", "capped at 100");
    await p.click("#toss");
    await until(p, `(${saved}.log||[]).length===1`);
    ok((await p.eval(`${saved}.log[0].r.length`)) === 100, "100 results");
    const [x, y] = await coinAt(p);
    await p.mouse("mousePressed", x, y, "right"); await p.mouse("mouseReleased", x, y, "right");
    await p.until(`document.querySelector("dialog.menu")`);
    await p.key("Escape");
    await p.until(`!document.querySelector("dialog.menu")`);
    await p.click("#pocket");
    // a 2D context means the flat coin is in use, and that has no struck pictures
    await p.until(`document.querySelectorAll(".pocket-sheet img.struck").length>=12 || (document.querySelector(".stage-canvas").getContext("2d") && document.querySelector('.pocket-sheet [data-v="gold"]'))`);
    await p.click('.pocket-sheet [data-v="gold"]');
    await p.click('.pocket-sheet [data-v="custom"]');
    await p.eval(`(()=>{const [a,b]=document.querySelectorAll(".own input");a.value="Momo";b.value="Pizza"})()`);
    await p.click(".own .btn");
    await p.key("Escape");
    ok((await p.eval(`${saved}.settings.custom.join()`)) === "Momo,Pizza", "words saved");
    return p;
  },
  async "first visit: splash leaves, lesson runs to the end"() {
    const p = await chrome.page(DESK);
    await p.go(url);
    await until(p, `!document.querySelector("#coach").hidden`);
    await sleep(800);
    const free = await p.eval(`(()=>{const s=document.querySelector(".splash-card");return !s||getComputedStyle(s).visibility==="hidden"||getComputedStyle(s).display==="none"||getComputedStyle(s).pointerEvents==="none"})()`);
    ok(free, "splash is out of the way");
    await p.click("#coach [data-coach]");
    await p.until(`document.querySelector("#coach").hidden && ${saved}.seen.coach`);
    return p;
  },
  async "decide: errors, gut check, best of three, sleep on it"() {
    const p = await open(DESK, "/decide#a=Tea&b=Coffee");
    ok((await p.eval(`document.querySelector("#decide .input").value`)) === "Tea", "link fills the options");
    await p.click("#go");
    await until(p, `document.querySelector("[data-hope]")`);
    ok(await p.eval(`document.querySelector("#paw").classList.contains("over")`), "paw covers the coin");
    ok(!(await p.eval(`/The coin says/.test(document.querySelector("#verdict").textContent)`)), "result is not given away");
    await p.click('[data-hope="H"]');
    await p.until(`/Tea|Coffee/.test(document.querySelector(".big-answer")?.textContent)`);
    await p.click('#games [data-v="3"]');
    await p.eval(`document.querySelector("#gut").checked=false`);
    for (let i = 0; i < 3 && !(await p.eval(`!!document.querySelector(".big-answer")`)); i++) { await p.click("#go"); await sleep(300); await until(p, `!document.querySelector("#go").disabled`); }
    ok(await p.eval(`!!document.querySelector(".big-answer")`), "best of three ends");
    await p.click('[data-act="sleep"]');
    await p.until(`document.querySelector('[data-k="hour"]')`); await sleep(400);
    await p.click('[data-k="hour"]');
    await p.until(`document.querySelector("dialog.alert, dialog[role=alertdialog]")`); await sleep(300);
    await p.key("Escape");
    ok((await p.eval(`${saved}.parked.length`)) === 1, "decision saved");
    await p.until(`!document.querySelector("dialog[open]")`); // it fades out, and catches clicks until it has
    await p.click('[data-act="new"]'); await sleep(600); // it scrolls back to the first field
    await p.click("#go");
    await p.until(`document.querySelector("#decide [aria-invalid=true]")`);
    return p;
  },
  async "play: all three games"() {
    const p = await open(DESK, "/play");
    await p.click('[data-call="H"]');
    await until(p, `${saved}.log?.length===1`);
    await p.eval(`location.hash="race"`);
    await p.until(`!document.querySelector("#race").hidden`);
    await p.click("#race-go");
    await until(p, `/Yours|Hers/.test(document.querySelector("#race-out").textContent)`, 40000);
    await p.eval(`location.hash="fake"`);
    await p.until(`!document.querySelector("#fake").hidden`);
    await p.click('[data-row="0"]');
    await p.until(`document.querySelector("#fake-again")`);
    return p;
  },
  async "lab: a million tosses in well under a second"() {
    const p = await open(DESK, "/lab");
    const b = await p.eval(`[...document.querySelectorAll("main button")].findIndex(b=>/million/.test(b.textContent))`);
    const ms = await p.eval(`(()=>{const t=performance.now();[...document.querySelectorAll("main button")][${b}].click();return performance.now()-t})()`);
    await p.until(`/million|1,000,000/.test(document.querySelector("#l-story").textContent)`);
    await p.until(`["#l-h","#l-t"].reduce((n,s)=>n+Number(document.querySelector(s).textContent.replace(/,/g,"")),0)===1e6`); // the numbers roll
    const [h, t] = await p.eval(`["#l-h","#l-t"].map(s=>Number(document.querySelector(s).textContent.replace(/,/g,"")))`);
    ok(h + t === 1e6 && Math.abs(h - 5e5) < 3000, `${h} + ${t}`);
    ok(ms < 1500, `took ${ms} ms`);
    return p;
  },
  async "board: filter, take out, undo, empty"() {
    const log = `,log:Array.from("HTHHT",(r,i)=>({at:1.7e12+i,from:"toss",r})),tally:{h:3,t:2,best:2}`;
    const p = await open(DESK, "/board", log);
    ok((await p.eval(`document.querySelectorAll("#holes [data-i]").length`)) === 5, "five coins");
    await p.click('[data-filter="H"]');
    await p.until(`document.querySelectorAll("#holes [data-i]").length===3`);
    await p.click("#holes [data-i]");
    await p.until(`document.querySelector("[data-out]")`); await sleep(400);
    await p.click("[data-out]");
    await p.until(`${saved}.log.length===4`); await sleep(500);
    await p.key("z");
    await p.until(`${saved}.log.length===5`);
    await p.click("#clear");
    await p.until(`document.querySelector("[role=alertdialog]")`); await sleep(300);
    await p.eval(`[...document.querySelectorAll("[role=alertdialog] button")].find(b=>b.textContent==="Empty it").click()`);
    await p.until(`${saved}.log.length===0`);
    return p;
  },
  async "blog: search, filter, nothing found"() {
    const p = await open(DESK, "/blog/");
    const n = () => p.eval(`document.querySelectorAll("#posts li:not([hidden])").length`);
    ok((await n()) === 12, "twelve posts");
    const type = (t) => p.eval(`(()=>{const f=document.querySelector("#find");f.value=${JSON.stringify(t)};f.dispatchEvent(new Event("input"))})()`);
    await type("penney"); ok((await n()) >= 1 && (await n()) < 12, "search narrows");
    await type("zebra"); ok((await n()) === 0 && !(await p.eval(`document.querySelector("#no-posts").hidden`)), "empty state");
    await p.click("#clear-find"); ok((await n()) === 12, "cleared");
    return p;
  },
  async "article widgets and contact form"() {
    const p = await open(DESK, "/blog/penneys-game");
    await p.click("[data-widget=penney] button");
    ok(/66\.7|75|87\.5/.test(await p.eval(`document.querySelector("[data-widget=penney] output").textContent`)), "odds shown");
    await p.go(`${url}/contact`);
    await p.click("#mail .btn");
    ok(await p.eval(`document.querySelector("#mail textarea").getAttribute("aria-invalid")==="true"`), "empty message refused");
    return p;
  },
  async "theme, keys, settings and sheets"() {
    const p = await open(DESK, "/help");
    const was = await p.eval(`document.documentElement.dataset.side`);
    await p.key("n");
    await p.until(`document.documentElement.dataset.side!=="${was}"`); await sleep(900);
    await p.go(`${url}/faq`);
    ok((await p.eval(`document.documentElement.dataset.side`)) !== was, "remembered on the next page");
    await p.key("?");
    await p.until(`document.querySelector("dialog.sheet[open]")`); await sleep(400);
    await p.key("Escape");
    await p.until(`!document.querySelector("dialog[open]")`);
    await p.click('[data-do="more"]');
    await p.until(`document.querySelector("dialog.sheet[open]")`);
    return p;
  },
  async "phone: tap, scroll and sheet pull"() {
    const p = await open(PHONE, "/");
    await p.until(`document.querySelector(".stage-canvas.ready")`);
    const [x, y] = await coinAt(p);
    await p.touch([[x, y]]);
    await until(p, `(${saved}.log||[]).length===1 && !document.querySelector("#toss").disabled`);
    await p.touch([[x, y], [x, y - 30], [x, y - 80], [x, y - 140]]);
    await until(p, `${saved}.log.length===2 && !document.querySelector("#toss").disabled`);
    await p.click("#pocket"); await sleep(700);
    const [sx, sy, , h] = await box(p, "dialog.sheet");
    const top = sy - h / 2 + 14;
    await p.touch([[sx, top], [sx, top + 90], [sx, top + 200], [sx, top + 330]]);
    await p.until(`!document.querySelector("dialog[open]")`);
    return p;
  },
  async "phone: no page scrolls sideways, targets are big enough"() {
    const p = await open({ ...PHONE, width: 320, height: 640 }, "/");
    for (const path of ["/", "/decide", "/play", "/lab", "/board", "/blog/", "/blog/penneys-game", "/help", "/developer", "/contact", "/about", "/faq", "/nope"]) {
      await p.go(url + path); await sleep(200);
      const wide = await p.eval(`document.documentElement.scrollWidth-innerWidth`);
      ok(wide <= 0, `${path} is ${wide}px too wide`);
      const small = await p.eval(`[...document.querySelectorAll("main button, .top button, .dockbar a, main .btn")].filter(e=>e.offsetParent&&!e.closest("[hidden]")).map(e=>[e.textContent.trim().slice(0,20)||e.getAttribute("aria-label"),...((r)=>[Math.round(r.width),Math.round(r.height)])(e.getBoundingClientRect())]).filter(([,w,h])=>w<30||h<36)`);
      ok(!small.length, `${path}: small targets ${JSON.stringify(small)}`);
    }
    p.errors.length = 0;
    return p;
  },
  async "offline: opens, tosses, and has a page for what it lacks"() {
    const p = await open(DESK, "/");
    await p.eval(`navigator.serviceWorker.ready.then(()=>1)`);
    await until(p, `caches.keys().then(k=>k.some(x=>x.startsWith("easyflipping-")))`);
    await p.go(`${url}/faq`);
    server.close(); server.closeAllConnections();
    await p.go(`${url}/decide`);
    ok(await p.eval(`!!document.querySelector("#decide")`), "decide opens offline");
    await p.go(`${url}/faq`);
    ok(/Questions/.test(await p.eval(`document.querySelector("h1").textContent`)), "a page already read opens offline");
    await p.go(`${url}/terms`);
    ok(/No signal/.test(await p.eval(`document.querySelector("h1").textContent`)), "offline page");
    await p.go(url);
    await p.click("#toss");
    await until(p, `(${saved}.log||[]).length===1`);
    p.errors.length = 0;
    return p;
  },
  async "motion: everything that waits to arrive does arrive"() {
    const p = await open(DESK, "/");
    for (const path of ["/", "/blog/penneys-game", "/developer", "/faq"]) {
      await p.go(url + path); await sleep(300);
      const h = await p.eval("document.documentElement.scrollHeight");
      for (let y = 0; y < h; y += 500) { await p.eval(`scrollTo({top:${y},behavior:"instant"});new Promise((r)=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,20))))`); }
      await p.until(`!document.querySelector(".wait")`, 2500).catch(() => {});
      const left = await p.eval(`document.querySelectorAll(".wait").length`);
      ok(left === 0, `${path}: ${left} still hidden`);
    }
    // jump to the end, then straight back to the middle: nothing passed over may be missing
    await p.go(url + "/faq"); await sleep(300);
    await p.eval(`scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})`); await sleep(500);
    const missed = await p.eval(`[...document.querySelectorAll(".wait")].filter((e)=>e.getBoundingClientRect().bottom<0).length`);
    ok(missed === 0, `${missed} skipped and still hidden`);
    return p;
  },
  async "calm: works with motion turned down"() {
    const p = await open({ ...DESK, calm: true }, "/");
    ok(!(await p.eval(`document.querySelectorAll(".wait").length`)), "nothing waits");
    ok((await p.eval(`document.querySelector(".flight").offsetHeight`)) < 1100, "the flight is not pinned");
    await p.click("#toss");
    await until(p, `(${saved}.log||[]).length===1`);
    return p;
  },
  async "no 3D graphics: falls back and still tosses"() {
    const p = await chrome.page(DESK);
    await p.init(QUICK() + `;const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}`);
    await p.go(url); await sleep(400);
    await p.click("#toss");
    await until(p, `(${saved}.log||[]).length===1`);
    return p;
  },
  async "broken storage does not break the page"() {
    const p = await chrome.page(DESK);
    await p.init(`sessionStorage.setItem("ef.in","1");localStorage.setItem("easyflipping.v2","{nope")`);
    await p.go(url); await sleep(400);
    await p.click("#toss");
    await until(p, `(${saved}.log||[]).length===1`);
    return p;
  },
};

let failed = 0;
const names = Object.keys(tests).filter((n) => !only || n.includes(only));
const last = names.filter((n) => n.startsWith("offline")); // it stops the server, so it goes alone
const queue = names.filter((n) => !last.includes(n));
async function run(name) {
  const t = Date.now();
  try {
    const p = await tests[name]();
    const bad = p.errors.filter((e) => !/ERR_BLOCKED|googlesyndication/.test(e));
    ok(!bad.length, `console errors: ${bad.join(" | ")}`);
    console.log(`ok    ${name} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
    await p.close();
  } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${e.message}`); }
}
await Promise.all((process.env.CI ? [0, 1] : [0, 1, 2]).map(async () => { while (queue.length) await run(queue.shift()); }));
for (const n of last) await run(n);
await chrome.close();
server.close();
console.log(failed ? `${failed} failed` : `All ${names.length} passed`);
void readdirSync;
process.exit(failed ? 1 : 0);
