// How things arrive, and how they answer. Everything here is decoration:
// without it, or with reduced motion on, every page is complete and still.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---- arriving: each kind of thing has its own way in ---- */
const WAYS = [
  [".posts li, .works li, .folder-links li", "land"], // cards turn over and settle, like coins
  ["main h2, .foot-word", "strike"], // headings are pressed in, word by word
  [".prose li, main .rows > *", "roll"], // bullets are coins, so they roll
  [".prose tr, .runs tr, .qa details", "slide"],
  [".throw, .proof li, .chips > *", "pop"],
  [".plot, .calc, .widget, .short, .side-card, .row-card, .mail > *", "lift"],
  [".intro-art, .lost-art, .ask-side .sikka, .about-art > *, .nap", "peek"],
  [".prose > p, .sub, .intro p, .fact p, .intro .btn, .slab-side > *, .note", "rise"],
  [".fact-n", "count"],
  [".dates", "rim"],
  [".foot nav a, .foot nav h2, .foot-lead p + p, .moneyer p", "rise"],
  [".foot-tail", "tail"],
  [".moneyer-mark", "stamped"],
];
function arrive() {
  const kind = new Map();
  for (const [sel, way] of WAYS) for (const el of $$(sel)) if (!kind.has(el) && !el.closest("[hidden], dialog, .stage, #verdict, .game-out")) kind.set(el, way);
  const seen = new IntersectionObserver((list) => {
    let n = 0;
    for (const { isIntersecting, target } of list) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      enter(target, kind.get(target), Math.min(n++, 9));
    }
  }, { rootMargin: "0px 0px -7% 0px" });
  const fold = innerHeight * 0.94;
  const below = [...kind.keys()].filter((el) => el.getBoundingClientRect().top >= fold); // in view already: leave it be
  for (const el of below) { el.classList.add("wait"); seen.observe(el); }
  // a jump down the page skips past things. Those are simply there when you go back up
  let rest;
  addEventListener("scroll", () => {
    clearTimeout(rest);
    rest = setTimeout(() => {
      const passed = $$(".wait").filter((el) => el.getBoundingClientRect().bottom < 0);
      for (const el of passed) { seen.unobserve(el); el.classList.remove("wait"); }
    }, 120);
  }, { passive: true });
}
function enter(el, way, n) {
  el.style.setProperty("--n", n);
  el.classList.remove("wait");
  el.classList.add("enter", way);
  if (way === "count") return countUp(el);
  const tidy = (e) => {
    if (e && e.target !== el && way !== "strike") return;
    clearTimeout(t);
    if (way === "rim") return;
    el.classList.remove("enter", way);
  };
  const t = setTimeout(tidy, 2600);
  if (way !== "strike" && way !== "land") el.addEventListener("animationend", tidy);
}

/** Run a number up to what the text already says. */
export function countUp(el, from = 0) {
  const text = el.textContent;
  const m = text.match(/[\d,]*\.?\d+/);
  if (!m || calm.matches) return;
  const to = Number(m[0].replace(/,/g, ""));
  const places = (m[0].split(".")[1] || "").length;
  const t0 = performance.now();
  const job = (el.count = {});
  (function step() {
    if (el.count !== job) return;
    const k = clamp((performance.now() - t0) / 800);
    const v = from + (to - from) * (1 - (1 - k) ** 4);
    el.textContent = k === 1 ? text : text.replace(m[0], v.toLocaleString("en", { minimumFractionDigits: places, maximumFractionDigits: places }));
    if (k < 1) requestAnimationFrame(step);
  })();
}

const value = (t) => Number((String(t).match(/[\d,]*\.?\d+/) || ["0"])[0].replace(/,/g, ""));
/** Set a number, rolling from what was there before. */
export function num(el, text) {
  text = String(text);
  if (el.last === text) return;
  const from = value(el.last || 0);
  el.last = text;
  el.count = null;
  el.textContent = text;
  countUp(el, from);
}

/* ---- scrubbed by the scroll: the flight, the engraving, the reeded edges ---- */
const top = document.querySelector(".top");
const foot = document.querySelector(".foot");
const etch = document.querySelector(".etch");
const flight = document.querySelector(".flight");
const arc = flight?.querySelector(".arc");
const flyer = flight?.querySelector(".flyer");
const beats = flight ? $$("li", flight) : [];
let arcLen = 0;
let lastY = scrollY;
function scrub() {
  const y = scrollY;
  top?.style.setProperty("--y", `${(y * 0.35) % 6}px`);
  foot?.style.setProperty("--y", `${(-y * 0.35) % 6}px`);
  if (y > 260 && y > lastY + 4) top?.classList.add("tucked");
  else if (y < lastY - 4 || y < 200) top?.classList.remove("tucked");
  lastY = y;
  if (etch) {
    const r = etch.parentElement.getBoundingClientRect();
    etch.style.setProperty("--p", clamp((innerHeight * 0.55 - r.top) / (r.height - innerHeight * 0.3)).toFixed(4));
  }
  if (flight && !calm.matches) {
    const r = flight.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    const p = clamp((56 - r.top) / (r.height - innerHeight));
    arcLen ||= arc.getTotalLength();
    const fly = clamp((p - 0.16) / 0.68);
    const at = arc.getPointAtLength(arcLen * fly);
    flight.style.setProperty("--p", fly.toFixed(4));
    flyer.style.setProperty("--x", `${at.x / 10}%`);
    flyer.style.setProperty("--fy", `${at.y / 4.4}%`);
    flyer.style.setProperty("--turn", `${fly * 1620}deg`);
    flyer.style.setProperty("--big", 1 + Math.sin(fly * Math.PI) * 0.35);
    const now = p < 0.16 ? 0 : p < 0.84 ? 1 : 2;
    beats.forEach((b, i) => b.classList.toggle("on", i === now));
    flight.classList.toggle("landed", now === 2);
  }
}

/* ---- answering ---- */
/** Flecks of copper, thrown from a point. */
export function burst(x, y, n = 14) {
  if (calm.matches || document.hidden) return;
  const box = document.createElement("div");
  box.className = "flecks";
  document.body.append(box);
  let left = n;
  for (let i = 0; i < n; i++) {
    const f = document.createElement("i");
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const d = 70 + Math.random() * 110;
    const w = 5 + Math.random() * 8;
    f.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w}px;background:var(--${["copper", "copper-hi", "patina", "patina-hi"][i % 4]})`;
    box.append(f);
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d - 50;
    f.animate([
      { transform: "translate(-50%, -50%) rotateX(0)", opacity: 1 },
      { transform: `translate(${dx * 0.8}px, ${dy}px) rotateX(540deg)`, opacity: 1, offset: 0.55, easing: "ease-in" },
      { transform: `translate(${dx}px, ${dy + 130}px) rotateX(1080deg)`, opacity: 0 },
    ], { duration: 750 + Math.random() * 450, easing: "cubic-bezier(.1, .8, .4, 1)" }).onfinish = () => { if (!--left) box.remove(); };
  }
}
export const burstAt = (el, n) => {
  const r = el.getBoundingClientRect();
  burst(r.x + r.width / 2, r.y + r.height / 2, n);
};
/** Restart a one-shot class. */
export function kick(el, name) {
  el.classList.remove(name);
  void el.getBoundingClientRect();
  el.classList.add(name);
}

function answer() {
  // a press leaves a ring, the way a coin does on a wet bar
  addEventListener("pointerdown", (e) => {
    if (e.button || !e.target.closest?.("button, .btn, .chip, .dockbar a, .tabs a, .strip, summary, .flip, .folder-links a")) return;
    const ring = document.createElement("i");
    ring.className = "ring";
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    (e.target.closest("dialog") || document.body).append(ring);
    ring.animate([{ transform: "scale(.15)", opacity: 0.8 }, { transform: "scale(1)", opacity: 0 }], { duration: 480, easing: "cubic-bezier(.1, .7, .3, 1)" }).onfinish = () => ring.remove();
  }, { passive: true });

  // Sikka notices things
  const pandas = $$(".sikka").filter((s) => s.querySelector(".sk-eye"));
  if (matchMedia("(pointer: fine)").matches) {
    let q = 0;
    addEventListener("pointermove", (e) => {
      if (q) return;
      q = requestAnimationFrame(() => {
        q = 0;
        for (const s of pandas) {
          const r = s.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
          const dx = e.clientX - (r.x + r.width / 2);
          const dy = e.clientY - (r.y + r.height * 0.35);
          const k = Math.min(1, 160 / Math.hypot(dx, dy, 1));
          s.style.setProperty("--ex", `${(dx * k * 0.03).toFixed(2)}px`);
          s.style.setProperty("--ey", `${(dy * k * 0.025).toFixed(2)}px`);
        }
      });
    }, { passive: true });
    // cards lean towards the pointer
    for (const c of $$(".flip, .folder-links a, .slab")) {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--ry", `${(((e.clientX - r.x) / r.width - 0.5) * 11).toFixed(1)}deg`);
        c.style.setProperty("--rx", `${((0.5 - (e.clientY - r.y) / r.height) * 11).toFixed(1)}deg`);
      }, { passive: true });
      c.addEventListener("pointerleave", () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
    }
  }
  for (const s of $$(".intro-art .sikka, .ask-side .sikka, .about-art .sikka, .lost-art .sikka, .none .sikka, .foot-tail .sikka, .blank .sikka")) {
    s.addEventListener("click", (e) => { kick(s, "poked"); burst(e.clientX, e.clientY, 8); import("./sound.js").then(({ sound, buzz }) => { sound.ping(1.3, 0.6, 0.4); buzz("tap"); }); });
    s.addEventListener("animationend", (e) => { if (e.target === s) s.classList.remove("poked"); });
  }

  // a post's coin travels from its card to the article
  document.addEventListener("click", (e) => {
    const well = e.target.closest?.('a.flip[href^="/blog/"]')?.querySelector(".well");
    if (!well) return;
    $$(".post-well").forEach((w) => (w.style.viewTransitionName = "none"));
    well.style.viewTransitionName = "postart";
  });
}

document.documentElement.classList.add("moving");
if (!calm.matches) requestAnimationFrame(() => { arrive(); answer(); });
let tick = 0;
addEventListener("scroll", () => { tick ||= requestAnimationFrame(() => { tick = 0; scrub(); }); }, { passive: true });
addEventListener("resize", () => { arcLen = 0; scrub(); });
scrub();
