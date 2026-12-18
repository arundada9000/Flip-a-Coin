// The lab: toss up to a million coins and look at the shape of chance.
import { state, save } from "./store.js";
import { simulate, chanceOfAnyRun, chanceOfRun } from "./chance.js";
import { sound, buzz } from "./sound.js";
import { $, $$, say, calm, toast, download } from "./ui.js";
import { keys, onMenu } from "./shell.js";
import { earn } from "./proof.js";
import { num } from "./motion.js";

const fmt = (n) => n.toLocaleString("en");
const pct = (v, d = 2) => `${(v * 100).toFixed(d)}%`;
let n = 1000;
let got = null;

const chips = $$("[data-n]");
chips.forEach((b) => b.addEventListener("click", () => { n = Number(b.dataset.n); chips.forEach((c) => c.setAttribute("aria-pressed", c === b)); run(); }));
$("#run").addEventListener("click", () => run());

function run(quiet = false) {
  got = simulate(n);
  if (!quiet) {
    state.simmed += n;
    save();
    sound.whirl(1, 0.5);
    buzz("launch");
  }
  const off = got.h - n / 2;
  num($("#l-h"), fmt(got.h));
  num($("#l-t"), fmt(got.t));
  num($("#l-share"), pct(got.h / n, n >= 100000 ? 3 : 2));
  $("#l-run").textContent = `${got.longest} ${got.longestSide === "H" ? "heads" : "tails"}`;
  const wide = 1 / Math.sqrt(n);
  const usual = Math.abs(got.h / n - 0.5) <= wide;
  const story = `${off === 0 ? "Exactly half" : `${fmt(Math.abs(off))} ${off > 0 ? "more" : "fewer"} heads than an even split`}. With ${fmt(n)} tosses, about 19 runs in 20 finish between ${pct(0.5 - wide, 1)} and ${pct(0.5 + wide, 1)}. ${usual ? "This one did." : "This one is the odd one out."}`;
  $("#l-story").textContent = story;
  if (!quiet) say(story);
  drawPath();
  drawRuns();
  if (n >= 1e6) earn("million");
}

/* ---- share of heads, toss by toss ---- */
const NS = "http://www.w3.org/2000/svg";
const el = (tag, at, text) => {
  const e = document.createElementNS(NS, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (text !== undefined) e.textContent = text;
  return e;
};
const pathBox = $("#path");
let geo;
function drawPath(still) {
  const W = pathBox.clientWidth;
  const H = Math.min(340, Math.max(230, W * 0.46));
  const m = { l: 46, r: 14, t: 12, b: 34 };
  const x = (i) => m.l + (Math.log10(i) / Math.log10(got.n)) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - v) * (H - m.t - m.b);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": `Share of heads across ${fmt(got.n)} tosses, ending at ${pct(got.h / got.n)}` });
  const band = got.path.map(([i]) => [x(i), y(Math.min(1, 0.5 + 1 / Math.sqrt(i))), y(Math.max(0, 0.5 - 1 / Math.sqrt(i)))]);
  svg.append(el("path", { class: "c-band", d: `M${band.map((b) => `${b[0].toFixed(1)} ${b[1].toFixed(1)}`).join("L")}L${band.reverse().map((b) => `${b[0].toFixed(1)} ${b[2].toFixed(1)}`).join("L")}Z` }));
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    svg.append(el("line", { class: v === 0.5 ? "c-mid" : "c-grid", x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }));
    svg.append(el("text", { class: "c-text", x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, `${v * 100}%`));
  }
  const decades = Math.log10(got.n);
  for (let d = 0; d <= decades; d++) svg.append(el("text", { class: "c-text", x: x(10 ** d), y: H - 12, "text-anchor": d === 0 ? "start" : d === decades ? "end" : "middle" }, d >= 6 ? "1M" : d >= 3 ? `${10 ** (d - 3)}K` : 10 ** d));
  const line = el("path", { class: "c-line", pathLength: 1, d: `M${got.path.map(([i, v]) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}` });
  if (still || calm()) line.style.animation = "none";
  const cross = el("line", { class: "c-cross", y1: m.t, y2: H - m.b, visibility: "hidden" });
  const dot = el("circle", { class: "c-dot", r: 5, visibility: "hidden" });
  svg.append(line, cross, dot);
  $("svg", pathBox)?.remove();
  pathBox.prepend(svg);
  geo = { x, y, cross, dot, W };
}
const tip = $(".c-tip", pathBox);
pathBox.addEventListener("pointermove", (e) => {
  if (!got || !geo) return;
  const px = e.clientX - pathBox.getBoundingClientRect().left;
  let p = got.path[0];
  for (const q of got.path) if (Math.abs(geo.x(q[0]) - px) < Math.abs(geo.x(p[0]) - px)) p = q;
  const at = geo.x(p[0]);
  geo.cross.setAttribute("x1", at);
  geo.cross.setAttribute("x2", at);
  geo.dot.setAttribute("cx", at);
  geo.dot.setAttribute("cy", geo.y(p[1]));
  [geo.cross, geo.dot].forEach((o) => o.setAttribute("visibility", "visible"));
  tip.hidden = false;
  tip.innerHTML = `<b>${pct(p[1])}</b> heads after ${fmt(p[0])}`;
  tip.style.left = `${Math.min(geo.W - tip.offsetWidth - 4, Math.max(4, at - tip.offsetWidth / 2))}px`;
});
pathBox.addEventListener("pointerleave", () => { tip.hidden = true; geo && [geo.cross, geo.dot].forEach((o) => o.setAttribute("visibility", "hidden")); });

/* ---- how long the runs were, against what theory expects ---- */
function drawRuns() {
  const top = Math.min(12, Math.max(6, got.longest));
  const seen = Array.from({ length: top }, (_, i) => (i + 1 === top ? got.runs.slice(top).reduce((a, b) => a + b, 0) : got.runs[i + 1] || 0));
  // expected runs of exactly k in n tosses: (n - k + 3) / 2^(k+1), and the tail summed
  const exact = (k) => (k < got.n ? (got.n - k + 3) / 2 ** (k + 1) : k === got.n ? 2 / 2 ** got.n : 0);
  const want = seen.map((_, i) => { if (i + 1 < top) return exact(i + 1); let s = 0; for (let k = top; k <= Math.min(got.n, top + 60); k++) s += exact(k); return s; });
  const max = Math.max(...seen, ...want);
  $("#runs").innerHTML = seen.map((v, i) => `<tr><th scope="row">${i + 1}${i + 1 === top ? "+" : ""}</th><td class="bar"><span style="--v:${(v / max) * 100}%"></span><i style="left:calc(10px + (100% - 10px) * ${want[i] / max})"></i></td><td>${fmt(v)}</td><td>${want[i] >= 10 ? fmt(Math.round(want[i])) : want[i].toFixed(1)}</td></tr>`).join("");
}
let sized = 0;
new ResizeObserver(() => { if (got && Math.abs(pathBox.clientWidth - sized) > 2) { sized = pathBox.clientWidth; drawPath(true); } }).observe(pathBox);

/* ---- streak calculator ---- */
const [rn, rk] = [$("#s-n"), $("#s-k")];
function odds() {
  const a = Number(rn.value);
  const k = Number(rk.value);
  [rn, rk].forEach((r) => r.style.setProperty("--at", `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
  $("#s-n-out").textContent = a;
  $("#s-k-out").textContent = k;
  const any = chanceOfAnyRun(a, k);
  const p = (v) => (v > 0 && v < 0.001 ? "under 0.1%" : v > 0.999 && v < 1 ? "over 99.9%" : pct(v, 1));
  $("#s-any").textContent = p(any);
  $("#s-heads").textContent = p(chanceOfRun(a, k));
}
[rn, rk].forEach((r) => r.addEventListener("input", odds));
odds();

const csv = () => {
  if (!got) return;
  download(`easyflipping-lab-${got.n}.csv`, ["toss,share_of_heads", ...got.path.map(([i, v]) => `${i},${v.toFixed(6)}`)].join("\r\n"), "text/csv");
  toast("Saved the run as a CSV file");
};
$("#csv").addEventListener("click", csv);
keys({ " ": () => run() });
onMenu(() => [{ label: `Toss ${fmt(n)} again`, icon: "undo", run: () => run() }, { label: "Save as CSV", icon: "save", run: csv }]);
// the first run is quiet, so nobody is greeted by a noise they did not ask for
run(true);
