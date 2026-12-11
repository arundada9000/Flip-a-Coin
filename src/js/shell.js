// What every page shares: the two sides, sound, menus, shortcuts, reminders, installing, offline.

import { state, set, save, onChange, eraseAll } from "./store.js";
import { sound, buzz } from "./sound.js";
import { $, $$, icon, mini, sheet, ask, menu, toast, copy, share, seg, esc, calm, BASE } from "./ui.js";

const root = document.documentElement;
const side = () => root.dataset.side;
const listeners = new Set();
export const onSide = (fn) => listeners.add(fn);

/* ---- heads side, tails side ---- */
const night = matchMedia("(prefers-color-scheme: dark)");
const wanted = () => (state.settings.side === "auto" ? (night.matches ? "tails" : "heads") : state.settings.side);

function paintSide(to) {
  root.dataset.side = to;
  $('meta[name="theme-color"]').content = to === "tails" ? "#0c211d" : "#bfe0d4";
  listeners.forEach((fn) => fn(to));
}
export function turnOver(to, from) {
  if (to === side()) return;
  sound.clink(1, 0.6);
  buzz("tap");
  if (!document.startViewTransition || calm()) return paintSide(to);
  const r = from?.getBoundingClientRect();
  const x = r ? r.x + r.width / 2 : innerWidth / 2;
  const y = r ? r.y + r.height / 2 : 0;
  root.classList.add("turning");
  const t = document.startViewTransition(() => paintSide(to));
  t.ready.then(() => {
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => {});
  t.finished.finally(() => root.classList.remove("turning"));
}
const flipSide = (el) => {
  const to = side() === "tails" ? "heads" : "tails";
  set({ side: to });
  turnOver(to, el);
};
night.addEventListener("change", () => turnOver(wanted()));

/* ---- header buttons ---- */
function paintSound() {
  const b = $('[data-do="sound"]');
  b.innerHTML = icon(state.settings.sound ? "sound" : "mute");
  b.setAttribute("aria-label", state.settings.sound ? "Sound is on. Turn it off" : "Sound is off. Turn it on");
}
function toggleSound() {
  set({ sound: !state.settings.sound });
  if (state.settings.sound) sound.clink(1, 0.7);
  toast(state.settings.sound ? "Sound on" : "Sound off", { side: state.settings.sound ? "H" : "T", time: 1500 });
}

/* ---- installing ---- */
let prompt;
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; $$("[data-install]").forEach((b) => (b.hidden = false)); });
addEventListener("appinstalled", () => { prompt = null; toast("EasyFlipping is on your home screen"); $$("[data-install]").forEach((b) => (b.hidden = true)); });

export async function install() {
  if (installed()) return toast("You are already using the app");
  if (prompt) {
    const p = prompt;
    prompt = null;
    p.prompt();
    const { outcome } = await p.userChoice;
    if (outcome !== "accepted") prompt = p;
    return;
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const steps = ios
    ? [["share", "Tap Share in Safari's toolbar"], ["plus", "Choose Add to Home Screen"], ["check", "Tap Add"]]
    : [["more", "Open your browser's menu"], ["save", "Choose Install app or Add to Home screen"], ["check", "Confirm"]];
  sheet({ title: "Keep the coin handy", body: `<p>It installs like an app, opens full screen and works with no signal.</p><div class="rows">${steps.map(([i, t]) => `<div class="row">${icon(i)}<span>${t}</span></div>`).join("")}</div>${ios ? "" : "<p>No such option? Firefox on a computer can't install web apps. Chrome, Edge and Safari can.</p>"}` });
}

/* ---- sheets ---- */
const LINKS = [["help", "/help", "How to use it"], ["blog", "/blog/", "The Flip Side blog"], ["ask", "/faq", "Questions"], ["paw", "/about", "About"], ["stamp", "/developer", "The developer"], ["mail", "/contact", "Contact"]];

export function moreSheet() {
  sheet({
    title: "More",
    body: `<div class="rows">${LINKS.map(([i, h, t]) => `<a class="row" href="${h}">${icon(i)}<span>${t}</span>${icon("next")}</a>`).join("")}</div>
<div class="rows"><button class="row" data-go="settings">${icon("gear")}<span>Settings</span>${icon("next")}</button><button class="row" data-go="keys">${icon("key")}<span>Keys and gestures</span>${icon("next")}</button>${installed() ? "" : `<button class="row" data-go="install">${icon("save")}<span>Install the app</span>${icon("next")}</button>`}<button class="row" data-go="share">${icon("share")}<span>Send EasyFlipping to someone</span></button></div>`,
    onOpen: (d, close) => d.addEventListener("click", (e) => {
      const go = e.target.closest("[data-go]")?.dataset.go;
      if (!go) return;
      close();
      ({ settings: settingsSheet, keys: keysSheet, install, share: () => share({ title: "EasyFlipping", text: "A proper coin to toss, with a red panda on it", url: location.origin }) })[go]();
    }),
  });
}

export function settingsSheet() {
  const s = state.settings;
  const sw = (key, label, note) => `<label class="row"><span>${label}${note ? `<small>${note}</small>` : ""}</span><input class="switch" type="checkbox" role="switch" data-key="${key}" ${s[key] ? "checked" : ""}></label>`;
  const pick = (key, label, opts) => `<div class="group"><h3>${label}</h3><div class="seg" data-seg="${key}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${s[key] === v}">${t}</button>`).join("")}</div></div>`;
  sheet({
    title: "Settings",
    body: `${pick("side", "Which side is up", [["heads", "Heads (light)"], ["tails", "Tails (dark)"], ["auto", "Match device"]])}
${pick("pace", "How fast the coin flies", [["slow", "Slow"], ["normal", "Normal"], ["quick", "Quick"]])}
<div class="group"><h3>Feel</h3><div class="rows">${sw("sound", "Sound", "Struck metal, made live by your device")}
<label class="row"><span style="flex:none">Volume</span><input class="range" type="range" min="0" max="1" step=".05" value="${s.volume}" style="--at:${s.volume * 100}%" aria-label="Volume"></label>
${navigator.vibrate ? sw("haptics", "Vibration", "A tap on launch, a knock on landing") : ""}${"DeviceMotionEvent" in window && navigator.maxTouchPoints ? sw("shake", "Shake to toss", "Give the phone a flick") : ""}${matchMedia("(pointer: fine)").matches ? sw("cursor", "Copper pointer") : ""}</div></div>
<div class="group"><h3>Your data</h3><div class="rows"><button class="row danger-row" data-erase><span>Erase everything<small>Board, proof set, saved decisions and settings on this device</small></span>${icon("trash")}</button></div></div>`,
    onOpen(d, close) {
      $$("[data-seg]", d).forEach((el) => seg(el, (v) => { set({ [el.dataset.seg]: v }); if (el.dataset.seg === "side") turnOver(wanted(), el); }));
      d.addEventListener("change", async (e) => {
        const key = e.target.dataset.key;
        if (!key) return;
        if (key === "shake" && e.target.checked && !(await askMotion())) { e.target.checked = false; return; }
        set({ [key]: e.target.checked });
        buzz("tap");
        sound.tick();
        if (key === "cursor") root.classList.toggle("plain-cursor", !state.settings.cursor);
      });
      const vol = $(".range", d);
      vol.addEventListener("input", () => { vol.style.setProperty("--at", `${vol.value * 100}%`); state.settings.volume = Number(vol.value); });
      vol.addEventListener("change", () => { save(); sound.clink(1, 1); });
      $("[data-erase]", d).addEventListener("click", async () => {
        const yes = await ask({ title: "Erase everything?", side: "T", text: "This clears your board, proof set, saved decisions and settings on this device. It can't be undone.", actions: [{ label: "Keep it", value: false }, { label: "Erase", value: true, danger: true }] });
        if (!yes) return;
        eraseAll();
        close();
        paintSide(wanted());
        toast("Erased. Clean as a new blank.");
      });
    },
  });
}

async function askMotion() {
  try {
    if (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== "granted") throw 0;
    return true;
  } catch {
    toast("Your phone didn't allow motion for this site", { side: "T" });
    return false;
  }
}

export const KEYS = [
  ["Space", "Toss"], ["S", "Spin on the table"], ["+ and -", "Add or remove a coin"], ["C", "Choose a coin"], ["H and T", "Call heads or tails, in Play"], ["1 to 5", "Toss, Decide, Play, Lab, Board"], ["N", "Turn the site over, light or dark"], ["M", "Sound on or off"], ["F", "Full screen"], ["Z", "Undo the last removal"], ["?", "This list"], ["Esc", "Close whatever is open"],
];
export const GESTURES = [
  ["Tap the coin", "A normal toss"], ["Flick it up", "Harder flick, higher toss"], ["Swipe it sideways", "Spin it on its edge"], ["Press and hold", "Wind up, let go to launch"], ["Double-tap the table", "Drop in another coin"], ["Hold the table, or right-click", "Quick menu"], ["Shake the phone", "Toss, once you switch it on in Settings"], ["Pull a sheet down", "Close it"], ["Swipe the board", "Turn the page"], ["Swipe a saved decision left", "Remove it"],
];
export function keysSheet() {
  const list = (rows, key) => `<div class="rows">${rows.map(([k, t]) => `<div class="row"><span>${key ? `<kbd>${k}</kbd>` : k}</span><span class="soft">${t}</span></div>`).join("")}</div>`;
  const fine = matchMedia("(pointer: fine)").matches;
  const g = `<div class="group"><h3>With a finger or mouse</h3>${list(GESTURES)}</div>`;
  const k = `<div class="group"><h3>With a keyboard</h3>${list(KEYS, true)}</div>`;
  sheet({ title: "Keys and gestures", body: (fine ? k + g : g + k) + `<a class="btn wide" href="/help">Read the full guide</a>` });
}

export function fullscreen() {
  const el = document.fullscreenElement || document.webkitFullscreenElement;
  if (el) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  const go = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!go) return toast("This browser can't go full screen. Installing the app does the same job.", { action: "Install", run: install });
  Promise.resolve(go.call(root)).catch(() => toast("Full screen was blocked", { side: "T" }));
}

/* ---- page-specific shortcuts plug in here ---- */
const pageKeys = {};
export const keys = (map) => Object.assign(pageKeys, map);
const PAGES = ["/", "/decide", "/play", "/lab", "/board"];
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  if (e.target.closest?.("input, textarea, select, [contenteditable]") || $("dialog[open]")) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === " " && e.target.closest?.("button, a, summary, [role=button]")) return;
  const run = pageKeys[k] || { n: () => flipSide(), m: toggleSound, f: fullscreen, "?": keysSheet }[k] || (PAGES[Number(k) - 1] && (() => { location.href = PAGES[Number(k) - 1]; }));
  if (!run) return;
  e.preventDefault();
  if (!e.repeat) run(e);
});

/* ---- right click ---- */
let pageMenu = () => [];
export const onMenu = (fn) => { pageMenu = fn; };
export const coinMenu = (x, y) => menu(x, y, [...pageMenu(), { label: side() === "tails" ? "Turn to heads (light)" : "Turn to tails (dark)", icon: "side", run: () => flipSide(), gap: true }, { label: state.settings.sound ? "Mute" : "Sound on", icon: state.settings.sound ? "mute" : "sound", run: toggleSound }, { label: "Keys and gestures", icon: "key", run: keysSheet }]);
addEventListener("contextmenu", (e) => {
  if (e.shiftKey || e.defaultPrevented) return; // shift + right click still gives the browser's own
  const field = e.target.closest("input:not([type=range]):not([type=checkbox]), textarea");
  const text = String(getSelection()).trim();
  const link = e.target.closest("a[href]");
  e.preventDefault();
  const x = e.clientX;
  const y = e.clientY;
  if (field) {
    const [a, b] = [field.selectionStart, field.selectionEnd];
    const put = (t) => { field.focus(); field.setRangeText(t, a, b, "end"); field.dispatchEvent(new Event("input", { bubbles: true })); };
    return menu(x, y, [
      b > a && { label: "Copy", icon: "copy", run: () => copy(field.value.slice(a, b)) },
      { label: "Paste", icon: "save", run: async () => { try { put(await navigator.clipboard.readText()); } catch { toast("Press Ctrl+V or Cmd+V to paste here", { side: "T" }); field.focus(); } } },
      field.value && { label: "Select all", icon: "check", run: () => { field.focus(); field.select(); } },
      field.value && { label: "Clear", icon: "close", run: () => { field.select(); put(""); }, danger: true },
    ]);
  }
  if (text) return menu(x, y, [{ label: "Copy", icon: "copy", run: () => copy(text) }, { label: "Share", icon: "share", run: () => share({ title: document.title, text }) }]);
  if (link) return menu(x, y, [{ label: "Open", icon: "next", run: () => { location.href = link.href; } }, { label: "Open in a new tab", icon: "plus", run: () => window.open(link.href, "_blank", "noopener") }, { label: "Copy link", icon: "link", run: () => copy(link.href, "Link copied") }]);
  coinMenu(x, y);
});

/* ---- saved decisions coming due ---- */
export const due = () => state.parked.filter((p) => p.due <= Date.now());
function badge() {
  const n = due().length;
  $$('[data-badge="decide"]').forEach((b) => { b.hidden = !n; b.textContent = n; });
  try { n ? navigator.setAppBadge?.(n)?.catch?.(() => {}) : navigator.clearAppBadge?.()?.catch?.(() => {}); } catch { /* not supported */ }
}
export function openParked(p) {
  const q = `#a=${encodeURIComponent(p.a)}&b=${encodeURIComponent(p.b)}&from=${p.id}`;
  if (location.pathname.startsWith("/decide")) { location.hash = q; } else location.href = `/decide${q}`;
}
function remind() {
  const fresh = due().filter((p) => !p.told);
  if (fresh.length) {
    const p = fresh[0];
    fresh.forEach((x) => (x.told = true));
    save();
    sound.good();
    buzz("good");
    toast(`Slept on it? ${p.a} or ${p.b}`, { action: "Decide", run: () => openParked(p), time: 12000 });
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      navigator.serviceWorker?.ready.then((r) => r.showNotification("Time to decide", { body: `${p.a} or ${p.b}?`, icon: "/icons/icon-192.png", badge: "/icons/badge-96.png", tag: p.id, data: `/decide#a=${encodeURIComponent(p.a)}&b=${encodeURIComponent(p.b)}&from=${p.id}` })).catch(() => {});
    }
  }
  badge();
}

/* ---- scrolling ---- */
const up = $(".roll-up");
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    up.hidden = scrollY < 500;
    up.style.setProperty("--read", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  });
}
addEventListener("scroll", onScroll, { passive: true });

/* ---- clicks everywhere ---- */
document.addEventListener("click", (e) => {
  const act = e.target.closest("[data-do]");
  if (act) {
    ({
      sound: toggleSound, side: () => flipSide(act), more: moreSheet, settings: settingsSheet, keys: keysSheet, install, full: fullscreen,
      top: () => { up.classList.add("go"); sound.ping(1, 0.7, 0.5); scrollTo({ top: 0 }); setTimeout(() => up.classList.remove("go"), 750); },
      share: () => share({ title: document.title, url: location.href.split("#")[0] }),
    })[act.dataset.do]?.();
    return;
  }
  const a = e.target.closest("a[href]");
  if (a && a.origin === location.origin && a.target !== "_blank" && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.pathname !== location.pathname) {
    sound.tick();
    setTimeout(() => root.classList.add("going"), 180);
    setTimeout(() => root.classList.remove("going"), 6000);
  } else if (e.target.closest("button, summary")) buzz("tap");
});
addEventListener("pageshow", () => { root.classList.remove("going"); });

/* ---- offline and updates ---- */
addEventListener("offline", () => toast("No connection. The coin doesn't mind.", { side: "T" }));
addEventListener("online", () => toast("Back online", { time: 2000 }));
if ("serviceWorker" in navigator) {
  const had = !!navigator.serviceWorker.controller;
  addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").then((reg) => {
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        w?.addEventListener("statechange", () => {
          if (w.state === "activated" && had) toast("A new version is ready", { action: "Reload", run: () => location.reload(), time: 9000 });
        });
      });
    }).catch(() => {});
  });
}

/* ---- if something breaks, say so once ---- */
let told = false;
export function broke(err) {
  console.error(err);
  if (told) return;
  told = true;
  toast("Something slipped. Reloading usually fixes it.", { side: "T", action: "Reload", run: () => location.reload(), time: 9000 });
}
addEventListener("error", (e) => { if (e.filename?.startsWith(BASE)) broke(e.error || e.message); });
addEventListener("unhandledrejection", (e) => { if (String(e.reason?.stack || "").includes(BASE)) broke(e.reason); });

onChange(() => { paintSound(); badge(); });
paintSound();
onScroll();
remind();
setInterval(remind, 20000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) remind(); });
$$("details").forEach((d) => d.addEventListener("toggle", () => sound.tick()));

export { side, esc, mini, askMotion };
