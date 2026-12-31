// Drives a headless Chrome over its own debugging protocol. No packages.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const GUESSES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  const bin = GUESSES.find((p) => p && existsSync(p));
  if (!bin) throw new Error("Chrome not found. Set CHROME to its path.");
  const dir = mkdtempSync(join(tmpdir(), "ef-chrome-"));
  const proc = spawn(bin, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check",
    ...(process.env.CI ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : []), "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required",
    "--hide-scrollbars", ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const stop = () => proc.kill();
  process.once("exit", stop);
  const url = await new Promise((ok, no) => {
    let s = "";
    proc.stderr.on("data", (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
    proc.on("exit", () => no(new Error("Chrome closed early")));
    setTimeout(() => no(new Error("Chrome did not start")), 20000).unref();
  });
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const waiting = new Map();
  const hears = new Set();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      const w = waiting.get(m.id);
      waiting.delete(m.id);
      m.error ? w?.no(new Error(`${w.method}: ${m.error.message}`)) : w?.ok(m.result);
    } else hears.forEach((f) => f(m));
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    waiting.set(++id, { ok, no, method });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function page({ width = 1280, height = 800, dpr = 1, mobile = false, dark = false, calm = false } = {}) {
    const { browserContextId } = await send("Target.createBrowserContext");
    const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    const errors = [];
    const events = [];
    hears.add((m) => {
      if (m.sessionId !== sessionId) return;
      events.push(m.method);
      if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
      if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(`${m.params.entry.text} ${m.params.entry.url || ""}`);
    });
    await Promise.all([s("Page.enable"), s("Runtime.enable"), s("Log.enable"), s("Network.enable")]);
    await s("Network.setBlockedURLs", { urls: ["*googlesyndication*", "*doubleclick*"] });
    await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile });
    if (mobile) await s("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await s("Emulation.setEmulatedMedia", { features: [
      { name: "prefers-color-scheme", value: dark ? "dark" : "light" },
      { name: "prefers-reduced-motion", value: calm ? "reduce" : "no-preference" },
    ] });
    const api = {
      s, errors, width, height,
      async eval(code) {
        const r = await s("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true, userGesture: true });
        if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.exception?.description || r.exceptionDetails.text}\n in: ${code.slice(0, 160)}`);
        return r.result.value;
      },
      async until(code, ms = 8000) {
        const end = Date.now() + ms;
        while (Date.now() < end) {
          if (await api.eval(code).catch(() => false)) return true;
          await sleep(60);
        }
        throw new Error(`Timed out: ${code}`);
      },
      async go(href) {
        await api.eval("window.leaving = true").catch(() => {});
        const { errorText, loaderId } = await s("Page.navigate", { url: href });
        if (errorText) throw new Error(`${href} did not load: ${errorText}`);
        // no loader means only the #hash changed, so the page is the same one
        await api.until(`document.readyState==="complete" && location.origin===${JSON.stringify(new URL(href).origin)}${loaderId ? " && !window.leaving" : ""}`, 15000);
      },
      init: (source) => s("Page.addScriptToEvaluateOnNewDocument", { source }),
      async shot(path, { full = false, type = "png", clip } = {}) {
        const { writeFileSync } = await import("node:fs");
        const r = await s("Page.captureScreenshot", { format: type, ...(type !== "png" ? { quality: 84 } : {}), captureBeyondViewport: full, ...(clip ? { clip: { scale: 1, ...clip } } : {}) });
        writeFileSync(path, Buffer.from(r.data, "base64"));
      },
      async mouse(type, x, y, button = "left", extra = {}) {
        await s("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" && !extra.buttons ? "none" : button, clickCount: type === "mouseMoved" ? 0 : 1, ...extra });
      },
      async click(sel) {
        const b = await api.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:"center",behavior:"instant"}); const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()`);
        if (!b) throw new Error(`Nothing matches ${sel}`);
        // like a person, wait until it has stopped moving and nothing covers it
        const look = () => api.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); const x=r.x+r.width/2, y=r.y+r.height/2; const t=document.elementFromPoint(x,y); return [x,y,!!t&&(e.contains(t)||t.contains(e)&&!t.matches("html,body,dialog"))]})()`);
        for (let still = 0, end = Date.now() + 4000; still < 2 && Date.now() < end;) {
          await api.eval("new Promise((r)=>{setTimeout(r,400);requestAnimationFrame(()=>requestAnimationFrame(r))})"); // two real frames, however slow
          await sleep(30);
          const n = await look();
          if (!n) continue;
          still = n[2] && Math.hypot(n[0] - b[0], n[1] - b[1]) < 0.6 ? still + 1 : 0;
          [b[0], b[1]] = n;
        }
        b.length = 2;
        await api.mouse("mouseMoved", ...b);
        await api.mouse("mousePressed", ...b);
        await api.mouse("mouseReleased", ...b);
      },
      async touch(points) {
        // points: [x, y, waitMs][] - first presses, last releases
        const [first, ...rest] = points;
        await s("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: first[0], y: first[1] }] });
        for (const [x, y, wait = 16] of rest) { await sleep(wait); await s("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }); }
        await s("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      },
      async key(key, mods = 0) {
        const named = { Escape: 27, Enter: 13, Tab: 9, " ": 32, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 };
        const base = { key, code: key === " " ? "Space" : key, modifiers: mods, windowsVirtualKeyCode: named[key] || key.toUpperCase().charCodeAt(0) };
        await s("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...(key.length === 1 ? { text: key } : key === "Enter" ? { text: "\r" } : {}) });
        await s("Input.dispatchKeyEvent", { type: "keyUp", ...base });
      },
      offline: (on) => s("Network.emulateNetworkConditions", { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }),
      close: () => send("Target.closeTarget", { targetId }).catch(() => {}),
    };
    return api;
  }

  return {
    page,
    async close() {
      await Promise.race([send("Browser.close").catch(() => {}), sleep(800)]);
      ws.close();
      await sleep(300);
      proc.kill();
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Windows may hold it a moment */ }
    },
  };
}
