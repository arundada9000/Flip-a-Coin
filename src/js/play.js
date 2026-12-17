// Three games: call it, race of threes, spot the fake.
import { state, save, record } from "./store.js";
import { toss as fair, penneyAnswer, penneyChance, sequence, fakeSequence, longestRun, word } from "./chance.js";
import { Stage } from "./stage.js";
import { sound, buzz } from "./sound.js";
import { $, $$, mini, say, seg, plural, calm } from "./ui.js";
import { keys, onMenu, coinMenu, onSide } from "./shell.js";
import { lookNow } from "./thumb.js";
import { earn } from "./proof.js";
import { burstAt } from "./motion.js";

const PANES = ["call", "race", "fake"];
let pane = "call";
const tabs = seg($("#games"), (v) => show(v));
function show(v) {
  pane = PANES.includes(v) ? v : "call";
  PANES.forEach((p) => { $(`#${p}`).hidden = p !== pane; });
  history.replaceState(null, "", `#${pane}`);
  if (pane === "call") stage.wake();
}

/* ---- call it ---- */
const callOut = $("#call-out");
const stage = new Stage($("#stage"), { look: () => ({ ...lookNow(), pace: state.settings.pace, style: "flip" }), count: 1, inset: () => ({ top: 16, bottom: 16 }), onToss: () => { sound.bad(); note("Call it first."); }, onMenu: coinMenu });
onSide(() => stage.paint());
const note = (t) => { callOut.innerHTML = `<p>${t}</p>`; say(t); };
async function call(side) {
  if (stage.busy) return;
  $$("[data-call]").forEach((b) => { b.disabled = true; b.classList.toggle("picked", b.dataset.call === side); });
  callOut.innerHTML = `<p>You called ${word(side).toLowerCase()}&hellip;</p>`;
  const r = await stage.toss({ power: 1 });
  $$("[data-call]").forEach((b) => { b.disabled = false; });
  const c = state.call;
  const right = r === side;
  c.plays++;
  if (right) { c.right++; c.now++; } else c.now = 0;
  const best = c.now > c.best;
  if (best) c.best = c.now;
  record("call", r, right ? "Called it" : "Missed");
  if (right) { sound.good(); buzz("good"); burstAt($("#call-now") || $("#call-out"), 14); } else { sound.bad(); buzz("bad"); }
  const line = right ? (c.now > 2 ? `${c.now} in a row. The chance of that was 1 in ${(2 ** c.now).toLocaleString("en")}.` : c.now === 2 ? "Twice running." : "Right.") : `${word(r)}. Streak gone.`;
  callOut.innerHTML = `<h2>${word(r)}</h2><p>${line}${best && c.now > 1 ? " That's your best yet." : ""}</p>`;
  say(`${word(r)}. ${line}`);
  if (c.now >= 5) earn("caller");
  callStats();
}
function callStats() {
  const c = state.call;
  $("#call-now").innerHTML = Array.from({ length: Math.max(5, c.now) }, (_, i) => `<i>${i < c.now ? mini("H") : ""}</i>`).slice(-12).join("");
  $("#call-best").textContent = c.best;
  $("#call-rate").textContent = c.plays ? `${Math.round((c.right / c.plays) * 100)}%` : "-";
  $("#call-plays").textContent = c.plays;
}
$$("[data-call]").forEach((b) => b.addEventListener("click", () => call(b.dataset.call)));

/* ---- race of threes (Penney's game) ---- */
const mine = $("#mine");
let pick = "HTH";
let racing = false;
const three = (s) => [...s].map((x) => mini(x)).join("");
function paintPick() {
  $$("button", mine).forEach((b, i) => { b.innerHTML = mini(pick[i]); b.setAttribute("aria-label", `Coin ${i + 1}: ${word(pick[i])}. Press to turn it over`); });
}
$$("button", mine).forEach((b, i) => b.addEventListener("click", () => {
  if (racing) return;
  pick = [...pick].map((x, k) => (k === i ? (x === "H" ? "T" : "H") : x)).join("");
  sound.clink(1, 0.5);
  $("#hers").innerHTML = "<i></i><i></i><i></i>";
  $("#track").innerHTML = "";
  $("#race-out").innerHTML = "<p>Then start the race.</p>";
  paintPick();
}));
const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? Math.min(ms, 90) : ms));
$("#race-go").addEventListener("click", async () => {
  if (racing) return;
  racing = true;
  $("#race-go").disabled = true;
  const answer = penneyAnswer(pick);
  const track = $("#track");
  track.innerHTML = "";
  $("#hers").innerHTML = three(answer);
  $("#race-out").innerHTML = "<p>Sikka looked at yours, then picked hers.</p>";
  sound.tick();
  await wait(900);
  let s = "";
  while (!s.endsWith(pick) && !s.endsWith(answer)) {
    const r = fair();
    s += r;
    track.insertAdjacentHTML("beforeend", mini(r, "pop"));
    track.scrollLeft = track.scrollWidth;
    sound.clink(r === "H" ? 1.1 : 0.9, 0.35);
    buzz("step");
    await wait(330);
  }
  const won = s.endsWith(pick);
  [...track.children].slice(-3).forEach((c) => c.classList.add("win"));
  state.race[won ? "you" : "sikka"]++;
  save();
  won ? sound.good() : sound.bad();
  if (won) burstAt(track, 24);
  buzz(won ? "good" : "bad");
  const odds = penneyChance(pick, answer);
  const text = won ? "You got there first. That's the harder side of the bet." : "Sikka got there first.";
  $("#race-out").innerHTML = `<h2>${won ? "Yours" : "Hers"}, after ${s.length} tosses</h2><p>${text} Against your three, hers wins ${Math.round(odds * 100)}% of races.</p>`;
  say(`${won ? "You win" : "Sikka wins"} after ${s.length} tosses.`);
  if (won) earn("beater");
  score();
  racing = false;
  $("#race-go").disabled = false;
});
const score = () => { $("#score-you").textContent = state.race.you; $("#score-sikka").textContent = state.race.sikka; };

/* ---- spot the fake ---- */
let rows;
let answered = false;
function deal() {
  const real = sequence(40);
  let fake = fakeSequence(40);
  while (longestRun(fake) >= longestRun(real) && longestRun(real) > 3) fake = fakeSequence(40);
  const flip = fair() === "H";
  rows = flip ? [fake, real] : [real, fake];
  rows.fake = flip ? 0 : 1;
  answered = false;
  $$("[data-row]").forEach((b, i) => {
    b.className = "row-card";
    b.innerHTML = `<strong>Row ${i + 1}</strong><span class="run40" aria-hidden="true">${[...rows[i]].map((x) => mini(x)).join("")}</span><span class="hide">${rows[i].split("").join(" ")}</span>`;
    b.disabled = false;
  });
  $("#fake-out").innerHTML = "<p>One row is 40 real tosses. The other was made up the way people make them up. Press the fake.</p>";
}
const switches = (s) => [...s].filter((x, i) => i && x !== s[i - 1]).length;
$$("[data-row]").forEach((b, i) => b.addEventListener("click", () => {
  if (answered) return;
  answered = true;
  const right = i === rows.fake;
  state.fake.plays++;
  if (right) state.fake.right++;
  save();
  right ? sound.good() : sound.bad();
  if (right) burstAt(b, 20);
  buzz(right ? "good" : "bad");
  $$("[data-row]").forEach((x, k) => { x.classList.add(k === rows.fake ? "is-fake" : "is-real"); x.disabled = true; });
  const f = rows[rows.fake];
  const r = rows[1 - rows.fake];
  $("#fake-out").innerHTML = `<h2>${right ? "You spotted it" : "That one was real"}</h2><p>The fake changes side ${switches(f)} times and never runs past ${longestRun(f)}. The real row changes ${switches(r)} times, with a run of ${longestRun(r)}. People avoid long runs. Coins don't.</p><button type="button" class="btn" id="fake-again">Deal another</button>`;
  say(right ? "Right, that was the fake." : "Wrong, that row was real.");
  $("#fake-again").addEventListener("click", deal);
  $("#fake-again").focus({ preventScroll: true });
  if (state.fake.right >= 5) earn("sharp");
  fakeStats();
}));
const fakeStats = () => { $("#fake-score").textContent = state.fake.plays ? `${plural(state.fake.right, "fake")} caught in ${plural(state.fake.plays, "round")}` : ""; };

keys({ h: () => pane === "call" && call("H"), t: () => pane === "call" && call("T"), " ": () => (pane === "race" ? $("#race-go").click() : pane === "fake" ? (answered ? deal() : 0) : note("Call it first. H for heads, T for tails.")) });
onMenu(() => (pane === "call" ? [{ label: "Call heads", icon: "coin", run: () => call("H") }, { label: "Call tails", icon: "coin", run: () => call("T") }] : pane === "race" ? [{ label: "Start the race", icon: "play", run: () => $("#race-go").click() }] : [{ label: "Deal new rows", icon: "undo", run: deal }]));
callStats();
paintPick();
score();
deal();
fakeStats();
const first = location.hash.slice(1);
if (PANES.includes(first)) { tabs.pick(first); show(first); }
addEventListener("hashchange", () => { const v = location.hash.slice(1); if (PANES.includes(v)) { tabs.pick(v); show(v); } });
