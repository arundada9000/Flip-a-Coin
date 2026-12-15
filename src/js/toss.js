// The front page: toss a coin, or a handful.
import { state, set, save, record, singles, onChange, clearBoard } from "./store.js";
import { currentRun, count } from "./chance.js";
import { Stage } from "./stage.js";
import { DESIGNS } from "./faces.js";
import { METALS } from "./coin3d.js";
import { sound, buzz } from "./sound.js";
import { $, $$, icon, mini, toast, say, plural, share, esc } from "./ui.js";
import { keys, onMenu, coinMenu, onSide, fullscreen } from "./shell.js";
import { pocket } from "./pocket.js";
import { lookNow, resultCard } from "./thumb.js";
import { checkToss, earn } from "./proof.js";
import { burstAt, kick } from "./motion.js";

const box = $("#stage");
const call = $("#call");
const press = $("#toss");
const dock = $(".dock");
const coach = $("#coach");
const s = () => state.settings;
const names = () => {
  const l = lookNow();
  return l.design === "custom" ? l.custom : DESIGNS[l.design].sides;
};

let last = null;
const stage = new Stage(box, {
  look: () => ({ ...lookNow(), style: s().style, pace: s().pace }),
  count: s().coins,
  zoom: 1.2,
  inset: () => ({ top: innerHeight < 620 ? 70 : 118, bottom: dock.offsetHeight + (coach.hidden ? 26 : coach.offsetHeight + 34) }),
  onToss: (o) => toss(o),
  onAdd: () => coins(s().coins + 1),
  onMenu: coinMenu,
  onCharge: (k) => press.style.setProperty("--wind", k),
});
onSide(() => stage.paint());

const spoken = (side) => {
  const n = names()[side === "H" ? 0 : 1];
  const plainWord = side === "H" ? "Heads" : "Tails";
  return { word: ["Head", "Tail"].includes(n) ? plainWord : n, side: plainWord };
};

export async function toss(opts = {}) {
  if (stage.busy) return;
  $(".lede")?.classList.add("gone");
  call.className = "call away";
  press.disabled = true;
  const r = await stage.toss({ allowEdge: true, ...opts });
  press.disabled = false;
  if (!r) return;
  step(opts);
  if (r === "E") {
    state.tally.edge++;
    save();
    show("On its edge", "About one toss in 6,000. It doesn't count, so toss again.");
    sound.good();
    checkToss(r);
    return;
  }
  record("toss", r);
  last = r;
  if (r.length === 1) {
    const run = currentRun(singles()).length;
    const w = spoken(r);
    const sub = [w.word !== w.side ? w.side : "", run > 1 ? `${run} in a row` : ""].filter(Boolean).join(", ");
    show(w.word, sub, r);
    if (run > 2) burstAt(call, 8 + run * 4);
    if (run > state.tally.best) { state.tally.best = run; save(); }
  } else {
    const c = count(r);
    show(`${c.h} : ${c.t}`, `${plural(c.h, "head")}, ${plural(c.t, "tail")}`, c.h > c.t ? "H" : c.t > c.h ? "T" : "");
  }
  buzz("land");
  checkToss(r);
}

function show(big, small, side = "") {
  let w = 0;
  $("b", call).innerHTML = big.split(" ").map((x) => `<span class="w">${[...x].map((c) => `<span class="l" style="--w:${w++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
  call.lastElementChild.textContent = small;
  call.className = `call in ${side}`;
  call.style.setProperty("--len", Math.max(5, big.length));
  say(`${big}. ${small}`);
}

function coins(n) {
  const to = Math.min(100, Math.max(1, n));
  if (to === s().coins) {
    if (n > 100) toast("The table holds 100. For more, use the lab.", { side: "T", action: "Lab", run: () => { location.href = "/lab"; } });
    return;
  }
  if (stage.busy) return;
  set({ coins: to });
  stage.setCount(to);
  sound.tick();
  buzz("tap");
}

function strip() {
  const { h, t } = state.tally;
  for (const [id, v] of [["#n-h", h], ["#n-t", t]]) {
    const el = $(id);
    const text = v.toLocaleString("en");
    if (el.textContent !== text) { el.textContent = text; kick(el, "bump"); }
  }
  const many = $("#count");
  if (many.value !== String(s().coins)) {
    many.style.setProperty("--from", s().coins > Number(many.value) ? "14px" : "-14px");
    many.value = s().coins;
    kick(many, "bump");
  }
  press.classList.toggle("invite", !state.log.length);
  $("#less").disabled = s().coins <= 1;
  press.querySelector("span").textContent = s().coins > 1 ? `Toss ${s().coins}` : "Toss";
  $("#pocket span").textContent = METALS[s().metal].name;
  const all = [];
  for (let i = state.log.length - 1; i >= 0 && all.length < 24; i--) for (let k = state.log[i].r.length - 1; k >= 0 && all.length < 24; k--) all.unshift(state.log[i].r[k]);
  const holes = $("#holes");
  const want = 24;
  holes.innerHTML = Array.from({ length: want }, (_, i) => { const r = all[i - (want - all.length)]; return `<i>${r ? mini(r) : ""}</i>`; }).join("");
  if (all.length) holes.lastChild.classList.add("new");
}
onChange(strip);
strip();

/* ---- the buttons, with wind-up on the big one ---- */
let hold;
press.addEventListener("pointerdown", (e) => {
  if (e.button || stage.busy) return;
  sound.wake();
  const t0 = performance.now();
  let beat = 0;
  hold = { t0, id: setInterval(() => {
    const k = Math.min(1, Math.max(0, (performance.now() - t0 - 180) / 1000));
    hold.k = k;
    stage.press = k ? { coin: 0 } : null;
    stage.charge = k;
    stage.wake();
    press.style.setProperty("--wind", k);
    if (k > beat + 0.12 && k < 1) { beat = k; sound.charge(k); buzz("step"); }
  }, 32) };
});
const letGo = () => {
  if (!hold) return 0;
  clearInterval(hold.id);
  const k = hold.k || 0;
  hold = null;
  stage.end();
  press.style.setProperty("--wind", 0);
  return k;
};
addEventListener("pointerup", () => { if (hold) press.dataset.k = letGo(); });
addEventListener("pointercancel", letGo);
press.addEventListener("click", () => {
  const k = Number(press.dataset.k) || 0;
  press.dataset.k = 0;
  toss({ power: k > 0.02 ? 0.8 + k * 0.95 : 0.9 });
});
press.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); });
$("#less").addEventListener("click", () => coins(s().coins - 1));
$("#add").addEventListener("click", () => coins(s().coins + 1));
$("#count").addEventListener("change", (e) => {
  const n = parseInt(e.target.value, 10);
  if (Number.isFinite(n)) coins(n);
  e.target.value = s().coins;
});
$("#count").addEventListener("focus", (e) => e.target.select());
$("#count").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); });
$("#pocket").addEventListener("click", () => pocket(() => { stage.wake(); strip(); }));
$("#full").addEventListener("click", fullscreen);
document.addEventListener("fullscreenchange", () => document.documentElement.classList.toggle("fs", !!document.fullscreenElement));

const shareLast = async () => {
  const c = count(last);
  const side = c.h >= c.t ? "H" : "T";
  const blob = await resultCard({ title: last.length === 1 ? spoken(last).word.toUpperCase() : `${c.h} : ${c.t}`, line: last.length === 1 ? "The coin has spoken" : `${c.h} heads, ${c.t} tails from ${last.length} coins`, look: lookNow(), side });
  share({ title: "My toss", text: "Tossed on EasyFlipping", blob });
};
const undoable = () => {
  const undo = clearBoard();
  toast("Tally and board cleared", { side: "T", action: "Undo", run: undo });
};
onMenu(() => [
  { label: "Toss", icon: "toss", run: () => toss() },
  { label: "Spin", icon: "spin", run: () => toss({ style: "spin" }) },
  { label: "Add a coin", icon: "plus", run: () => coins(s().coins + 1) },
  { label: "Choose a coin", icon: "coin", run: () => $("#pocket").click() },
  last && { label: "Share this toss", icon: "share", run: shareLast },
  state.log.length && { label: "Clear the tally", icon: "trash", danger: true, run: undoable },
]);
keys({
  " ": () => toss(), s: () => toss({ style: "spin", power: 1 }), "+": () => coins(s().coins + 1), "=": () => coins(s().coins + 1), "-": () => coins(s().coins - 1), c: () => $("#pocket").click(),
});

/* ---- shake to toss ---- */
let shook = 0;
let before = null;
addEventListener("devicemotion", (e) => {
  if (!s().shake || document.hidden || $("dialog[open]")) return;
  const a = e.accelerationIncludingGravity;
  if (!a) return;
  if (before) {
    const jolt = Math.abs(a.x - before.x) + Math.abs(a.y - before.y) + Math.abs(a.z - before.z);
    if (jolt > 26 && Date.now() - shook > 1200) { shook = Date.now(); toss({ power: Math.min(1.7, jolt / 28) }); }
  }
  before = { x: a.x, y: a.y, z: a.z };
});

/* ---- first visit: Sikka teaches the four throws, on the real coin ---- */
const LESSONS = [
  ["Tap the coin.", "Her head is heads. Her tail is tails.", (o) => !o.style && (o.power || 0) < 0.95],
  ["Now flick it upward.", "The harder you flick, the higher it goes.", (o) => o.style === "flip"],
  ["Swipe it sideways.", "That spins it on its edge.", (o) => o.style === "spin"],
  ["Press, hold, let go.", "Holding winds it up.", (o) => !o.style && o.power > 0.95],
];
let at = -1;
function lesson(i) {
  at = i;
  if (i >= LESSONS.length) {
    coach.innerHTML = `<div class="coach-face">${coach.dataset.wink}</div><div><b>That's all of it.</b><p>Right-click, or hold the table, for more.</p></div><button type="button" class="chip" data-coach="end">Done</button>`;
    state.seen.coach = true;
    save();
    earn("apprentice");
    setTimeout(() => { if (at >= LESSONS.length) end(); }, 6000);
    return;
  }
  const [a, b] = LESSONS[i];
  coach.innerHTML = `<div class="coach-face">${coach.dataset.face}</div><div><b>${a}</b><p>${b}</p><span class="pips">${LESSONS.map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`).join("")}</span></div><button type="button" class="chip" data-coach="skip">Skip</button>`;
  coach.hidden = false;
  coach.style.setProperty("--coach", `${dock.offsetHeight + parseFloat(getComputedStyle(dock).bottom) + 10}px`);
  stage.resize();
  say(`${a} ${b}`);
}
function step(opts) {
  if (at >= 0 && at < LESSONS.length && LESSONS[at][2](opts)) { sound.good(); setTimeout(() => lesson(at + 1), 700); }
}
function end() {
  at = -1;
  coach.hidden = true;
  stage.resize();
  state.seen.coach = true;
  save();
}
coach.addEventListener("click", (e) => { if (e.target.closest("[data-coach]")) end(); });
if (location.hash === "#learn" || !state.seen.coach) setTimeout(() => lesson(0), location.hash === "#learn" ? 400 : 1700);
addEventListener("hashchange", () => { if (location.hash === "#learn") { scrollTo(0, 0); lesson(0); } });
$$("[data-learn]").forEach((b) => b.addEventListener("click", () => { scrollTo({ top: 0 }); lesson(0); }));
