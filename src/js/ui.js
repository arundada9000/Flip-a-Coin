// Sheets, alerts, menus and toasts. All built on <dialog>, all drawn by us.

import { sound, buzz } from "./sound.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const BASE = new URL("..", import.meta.url).href;
export const icon = (id, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="${BASE}sprite.svg#${id}"/></svg>`;
export const mini = (side, cls = "") => `<svg class="mini ${cls}" aria-hidden="true"><use href="${BASE}sprite.svg#${side.toLowerCase()}"/></svg>`;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const say = (text) => {
  const el = $("#live");
  if (el) { el.textContent = ""; setTimeout(() => (el.textContent = text), 30); }
};
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

function open(dialog, { onClose, lightClose = true } = {}) {
  document.body.append(dialog);
  dialog.showModal();
  void dialog.offsetWidth;
  dialog.classList.add("in");
  let closing = false;
  const close = (value) => {
    if (closing) return;
    closing = true;
    dialog.classList.remove("in");
    sound.drop();
    setTimeout(() => { dialog.close(); dialog.remove(); }, calm() ? 0 : dialog.classList.contains("sheet") ? 260 : 150);
    onClose?.(value);
  };
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  if (lightClose) dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  return close;
}

/** A sheet. Slides up on phones, pops in on larger screens. Drag it down to put it away. */
export function sheet({ title, body, onOpen, onClose, cls = "" }) {
  const d = document.createElement("dialog");
  d.className = `sheet ${cls}`;
  d.setAttribute("aria-label", title);
  d.innerHTML = `<div class="sheet-top"><h2>${esc(title)}</h2><button type="button" class="sheet-x" aria-label="Close">${icon("close")}</button></div><div class="sheet-body">${body}</div>`;
  const close = open(d, { onClose });
  sound.lift();
  $(".sheet-x", d).addEventListener("click", () => close());
  const top = $(".sheet-top", d);
  let from = null;
  let at = 0;
  top.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    from = e.clientY;
    at = performance.now();
    d.classList.add("pulling");
    top.setPointerCapture(e.pointerId);
  });
  top.addEventListener("pointermove", (e) => {
    if (from === null) return;
    const y = e.clientY - from;
    d.style.setProperty("--pull", `${y > 0 ? y : y / 6}px`);
  });
  const drop = (e) => {
    if (from === null) return;
    const y = e.clientY - from;
    const fast = y / Math.max(1, performance.now() - at) > 0.5;
    from = null;
    d.classList.remove("pulling");
    if (e.type === "pointerup" && (y > 130 || (fast && y > 30))) close();
    d.style.setProperty("--pull", "0px");
  };
  top.addEventListener("pointerup", drop);
  top.addEventListener("pointercancel", drop);
  onOpen?.(d, close);
  return { el: d, close };
}

/** An alert. Resolves with the pressed button's value, or null. */
export function ask({ title, text = "", side, input, actions = [{ label: "OK", value: true, main: true }] }) {
  return new Promise((done) => {
    const d = document.createElement("dialog");
    d.className = "alert";
    d.setAttribute("role", "alertdialog");
    d.setAttribute("aria-label", title);
    const long = actions.length > 2 || actions.some((a) => a.label.length > 15);
    d.innerHTML = `<form method="dialog"><div class="alert-text">${side ? mini(side) : ""}<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}${input ? `<input class="input" aria-label="${esc(input.label)}" value="${esc(input.value || "")}" maxlength="${input.max || 60}" autocomplete="off">` : ""}</div><div class="alert-acts ${long ? "stack" : ""}">${actions.map((a, i) => `<button type="${a.main ? "submit" : "button"}" data-i="${i}" class="${a.main ? "main" : ""} ${a.danger ? "danger" : ""}">${esc(a.label)}</button>`).join("")}</div></form>`;
    const close = open(d, { lightClose: false, onClose: (v) => done(v ?? null) });
    sound.tick();
    const give = (a) => close(input && a.value ? $("input", d).value.trim() : a.value);
    $("form", d).addEventListener("submit", (e) => { e.preventDefault(); give(actions.find((a) => a.main) || actions[0]); });
    $$("button", d).forEach((b) => b.type === "button" && b.addEventListener("click", () => give(actions[b.dataset.i])));
    (input ? $("input", d) : $(".main", d))?.focus();
    if (input) $("input", d).select();
  });
}

/** A context menu at a point. items: { label, icon, run, danger, gap } */
export function menu(x, y, items) {
  items = items.filter(Boolean);
  if (!items.length) return;
  $$("dialog.menu").forEach((m) => m.remove());
  const d = document.createElement("dialog");
  d.className = "menu";
  d.setAttribute("aria-label", "Actions");
  d.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" class="${it.danger ? "danger" : ""} ${it.gap ? "gap" : ""}">${esc(it.label)}${icon(it.icon)}</button>`).join("");
  const close = open(d);
  const w = d.offsetWidth;
  const h = d.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - w - 8, x));
  const top = Math.max(8, y + h + 8 > innerHeight ? y - h : y);
  d.style.left = `${left}px`;
  d.style.top = `${top}px`;
  d.style.transformOrigin = `${x - left}px ${y - top}px`;
  sound.tick();
  buzz("press");
  d.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    close();
    items[b.dataset.i].run();
  });
  d.addEventListener("contextmenu", (e) => { e.preventDefault(); if (e.target === d) close(); });
  d.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = $$("button", d);
    all[(all.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
  });
}

let tray;
/** A small note from the top. Swipe it up to dismiss. */
export function toast(text, { side = "H", action, run, time = 4200 } = {}) {
  if (!tray) {
    tray = document.createElement("div");
    tray.className = "toasts";
    if (tray.showPopover) tray.popover = "manual";
    document.body.append(tray);
  }
  // re-show so a note sits above any open sheet
  try { if (tray.popover) { tray.matches(":popover-open") && tray.hidePopover(); tray.showPopover(); } } catch { /* older browser: plain stacking */ }
  while (tray.children.length > 1) tray.firstChild.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `${mini(side)}<span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ""}`;
  tray.append(t);
  say(text);
  const go = () => {
    if (t.classList.contains("out")) return;
    t.classList.add("out");
    setTimeout(() => t.remove(), calm() ? 0 : 230);
  };
  let timer = setTimeout(go, action ? time + 2500 : time);
  t.addEventListener("pointerenter", () => clearTimeout(timer));
  t.addEventListener("pointerleave", () => { timer = setTimeout(go, 1800); });
  if (action) $("button", t).addEventListener("click", () => { go(); run(); });
  let y0 = null;
  t.addEventListener("pointerdown", (e) => { y0 = e.clientY; });
  t.addEventListener("pointermove", (e) => { if (y0 !== null && e.clientY - y0 < -14) go(); });
  return go;
}

/** Wire a segmented switch. */
export function seg(el, onPick) {
  const thumb = document.createElement("i");
  el.append(thumb);
  const all = $$("button", el);
  const place = () => {
    const on = all.find((b) => b.getAttribute("aria-selected") === "true" || b.getAttribute("aria-pressed") === "true") || all[0];
    thumb.style.width = `${on.offsetWidth}px`;
    thumb.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  };
  const attr = all[0].hasAttribute("aria-selected") ? "aria-selected" : "aria-pressed";
  const pick = (b, quiet) => {
    all.forEach((o) => { o.setAttribute(attr, o === b); if (attr === "aria-selected") o.tabIndex = o === b ? 0 : -1; });
    place();
    if (!quiet) { sound.tick(); buzz("tap"); onPick(b.dataset.v, b); }
  };
  all.forEach((b) => b.addEventListener("click", () => pick(b)));
  if (attr === "aria-selected") el.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const n = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
    n.focus();
    pick(n);
  });
  new ResizeObserver(place).observe(el);
  place();
  return { pick: (v, quiet = true) => { const b = all.find((o) => o.dataset.v === v); if (b) pick(b, quiet); } };
}

export async function copy(text, done = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
    return true;
  } catch {
    sheet({ title: "Copy this", body: `<p>Your browser blocked the clipboard. Select the text and copy it.</p><textarea class="input" rows="4" readonly>${esc(text)}</textarea>`, onOpen: (d) => $("textarea", d).select() });
    return false;
  }
}

export function download(name, data, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function share({ title, text, url, blob, name = "easyflipping.png" }) {
  try {
    const file = blob && new File([blob], name, { type: blob.type });
    if (file && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title, text }); return; }
    if (navigator.share && !blob) { await navigator.share({ title, text, url }); return; }
  } catch (e) {
    if (e.name === "AbortError") return;
  }
  if (blob) { download(name, blob); toast("Picture saved to your downloads"); } else copy(url || text, "Link copied");
}
