// Two options, one coin, and a paw over the result.
import { state, save, record } from "./store.js";
import { count, seriesWinner, toss as fair, other } from "./chance.js";
import { Stage } from "./stage.js";
import { sound, buzz } from "./sound.js";
import { $, $$, icon, mini, sheet, ask, toast, say, seg, share, copy, download, esc } from "./ui.js";
import { keys, onMenu, coinMenu, onSide } from "./shell.js";
import { resultCard } from "./thumb.js";
import { earn } from "./proof.js";
import { burstAt, kick } from "./motion.js";

const form = $("#decide");
const [inA, inB] = $$(".input", form);
const box = $("#stage");
const out = $("#verdict");
const paw = $("#paw");
const go = $("#go");
const holes = $("#series");
let games = 1;
let series = "";
let stateNow = "ready"; // ready, tossing, covered, done
let from = null;
let result = null;

const opt = (r) => (r === "H" ? inA : inB).value.trim();
const filled = () => inA.value.trim() && inB.value.trim();
const look = () => ({ metal: state.settings.metal, design: filled() ? "custom" : "sikka", custom: [inA.value.trim(), inB.value.trim()], pace: state.settings.pace, style: state.settings.style });
const stage = new Stage(box, { look, count: 1, inset: () => ({ top: 20, bottom: 96 }), onToss: (o) => run(o), onMenu: coinMenu, zoom: 1.05 });
onSide(() => stage.paint());

seg($("#games"), (v) => { games = Number(v); reset(); });
const paintHoles = () => { holes.innerHTML = games === 1 ? "" : Array.from({ length: games }, (_, i) => `<i>${series[i] ? mini(series[i]) : ""}</i>`).join(""); };

function reset() {
  series = "";
  result = null;
  stateNow = "ready";
  out.innerHTML = "";
  paw.className = "paw";
  go.disabled = false;
  $("span", go).textContent = "Toss for it";
  paintHoles();
}

let typing;
[inA, inB].forEach((i) => i.addEventListener("input", () => {
  i.removeAttribute("aria-invalid");
  if (stateNow === "done" || series) reset();
  clearTimeout(typing);
  typing = setTimeout(restrike, 650);
}));
let struck = "";
function restrike() {
  const now = filled() ? `${inA.value}|${inB.value}` : "";
  if (now === struck) return;
  struck = now;
  if (now) { sound.strike(); buzz("strike"); stage.ripple(0, 0, 1.2); box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit"); }
  stage.wake();
}

async function run(opts = {}) {
  if (stateNow === "tossing" || stateNow === "covered") return;
  if (!filled()) {
    const bad = inA.value.trim() ? inB : inA;
    bad.setAttribute("aria-invalid", "true");
    bad.focus();
    sound.bad();
    return toast("Give the coin two options first", { side: "T" });
  }
  if (stateNow === "done") reset();
  clearTimeout(typing);
  restrike();
  if (innerWidth < 821) box.scrollIntoView({ block: "center" });
  stateNow = "tossing";
  go.disabled = true;
  out.innerHTML = "";
  const gut = $("#gut").checked;
  const r = fair();
  const final = seriesWinner(series + r, games);
  const covering = gut && final;
  if (covering) setTimeout(() => {
    const at = stage.spot();
    for (const k of ["x", "y", "r"]) paw.style.setProperty(`--${k}`, `${at[k]}px`);
    paw.classList.add("over");
  }, 900);
  await stage.toss({ power: 1, ...opts, results: [r] });
  series += r;
  if (!covering) paintHoles();
  if (!final) {
    stateNow = "ready";
    const c = count(series);
    $("span", go).textContent = "Toss again";
    go.disabled = false;
    out.innerHTML = `<p class="so-far">${esc(opt("H"))} <b>${c.h}</b>, ${esc(opt("T"))} <b>${c.t}</b>. First to ${(games + 1) / 2}.</p>`;
    say(`${opt(r)}. ${c.h} to ${c.t}`);
    return;
  }
  result = final;
  if (!covering) return verdict();
  stateNow = "covered";
  sound.drop();
  out.innerHTML = `<h2>Don't look yet.</h2><p>Sikka is sitting on the answer. Which one did you just catch yourself hoping for?</p><div class="chips"><button type="button" class="chip" data-hope="H">${mini("H")}${esc(opt("H"))}</button><button type="button" class="chip" data-hope="T">${mini("T")}${esc(opt("T"))}</button><button type="button" class="chip" data-hope="-">Neither, honestly</button></div>`;
  say("The result is covered. Which one were you hoping for?");
  $("[data-hope]", out).focus({ preventScroll: true });
}

function verdict(hope) {
  stateNow = "done";
  paintHoles();
  paw.classList.remove("over");
  if (hope) paw.classList.add("off");
  const pick = opt(result);
  const c = count(series);
  record("decide", series, `${pick}, over ${opt(other(result))}`);
  if (from) { state.parked = state.parked.filter((p) => p.id !== from); from = null; save(); parkedList(); }
  const read = !hope ? "" : hope === "-" ? "You had no favourite, so either was fine. That makes it a good job for a coin." : hope === result ? "Same as you were hoping. Off you go." : `You were hoping for ${opt(hope)}. Now you know something the coin didn't.`;
  out.innerHTML = `<p class="so">The coin says</p><h2 class="big-answer">${esc(pick)}</h2>${games > 1 ? `<p>${Math.max(c.h, c.t)} to ${Math.min(c.h, c.t)}.</p>` : ""}${read ? `<p>${esc(read)}</p>` : ""}<div class="chips"><button type="button" class="chip" data-act="share">${icon("share")}Share</button><button type="button" class="chip" data-act="sleep">${icon("bell")}Sleep on it</button><button type="button" class="chip" data-act="new">${icon("undo")}New question</button></div>`;
  $("span", go).textContent = "Toss for it";
  go.disabled = false;
  sound.good();
  buzz("good");
  burstAt($(".big-answer", out), 16);
  say(`The coin says ${pick}. ${read}`);
  earn("decider");
  if (hope && hope !== "-") earn("gut");
}

out.addEventListener("click", (e) => {
  const hope = e.target.closest("[data-hope]")?.dataset.hope;
  if (hope) return verdict(hope);
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "sleep") park();
  if (act === "new") { inA.value = inB.value = ""; struck = ""; reset(); stage.wake(); inA.focus(); }
  if (act === "share") resultCard({ title: opt(result).toUpperCase(), line: `${opt("H")} or ${opt("T")}? The coin has spoken.`, look: look(), side: result }).then((blob) => share({ title: "The coin has spoken", text: `${opt(result)}, says the coin`, blob }));
});
form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
$$("[data-pair]").forEach((b) => b.addEventListener("click", () => {
  [inA.value, inB.value] = b.dataset.pair.split("|");
  sound.tick();
  reset();
  restrike();
}));
$("#swap").addEventListener("click", () => { kick($("#swap"), "turn"); [inA.value, inB.value] = [inB.value, inA.value]; sound.tick(); reset(); restrike(); });

/* ---- sleeping on it ---- */
function when(kind) {
  const d = new Date();
  if (kind === "hour") d.setHours(d.getHours() + 1);
  if (kind === "tonight") { d.setHours(20, 0, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); }
  if (kind === "morning") { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); }
  if (kind === "week") { d.setDate(d.getDate() + 7); d.setHours(9, 0, 0, 0); }
  return d.getTime();
}
const nice = (t) => new Date(t).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function park() {
  if (!filled()) return run();
  sheet({
    title: "Sleep on it",
    body: `<div class="nap">${$("#nap").innerHTML}</div><p><b>${esc(inA.value.trim())}</b> or <b>${esc(inB.value.trim())}</b>? Sikka will bring it up the next time EasyFlipping is open after the time you pick.</p><div class="rows">${[["hour", "In an hour"], ["tonight", "At 8 pm"], ["morning", "Tomorrow, 9 am"], ["week", "In a week"]].map(([k, t]) => `<button class="row" data-k="${k}"><span>${t}</span><small>${nice(when(k))}</small></button>`).join("")}</div>`,
    onOpen: (d, close) => d.addEventListener("click", async (e) => {
      const k = e.target.closest("[data-k]")?.dataset.k;
      if (!k) return;
      const p = { id: `p${Date.now().toString(36)}`, a: inA.value.trim(), b: inB.value.trim(), due: when(k), told: false };
      state.parked.push(p);
      save();
      parkedList();
      close();
      const got = await ask({ title: `Saved for ${nice(p.due)}`, side: "T", text: "A website can only remind you while it's open. For a proper alarm, put it in your calendar too.", actions: [{ label: "Add to calendar", value: "cal", main: true }, ..."Notification" in window && Notification.permission === "default" ? [{ label: "Notify me while it's open", value: "note" }] : [], { label: "That's enough", value: null }] });
      if (got === "cal") calendar(p);
      if (got === "note") Notification.requestPermission().then((v) => toast(v === "granted" ? "You'll get a notification while the app is open" : "Notifications are off. The reminder still shows in the app.", { side: v === "granted" ? "H" : "T" }));
    }),
  });
}
function calendar(p) {
  const f = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const safe = (t) => t.replace(/[\\;,]/g, "\\$&").replace(/\n/g, " ");
  const link = `${location.origin}/decide#a=${encodeURIComponent(p.a)}&b=${encodeURIComponent(p.b)}`;
  download("decide.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EasyFlipping//EN", "BEGIN:VEVENT", `UID:${p.id}@easyflipping`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(p.due)}`, `DTEND:${f(p.due + 9e5)}`, `SUMMARY:${safe(`Decide: ${p.a} or ${p.b}`)}`, `URL:${link}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${safe(`${p.a} or ${p.b}?`)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n"), "text/calendar");
}
const drop = (id) => {
  const i = state.parked.findIndex((p) => p.id === id);
  if (i < 0) return;
  const [p] = state.parked.splice(i, 1);
  save();
  parkedList();
  toast("Removed", { side: "T", action: "Undo", run: () => { state.parked.splice(i, 0, p); save(); parkedList(); } });
};
function parkedList() {
  const list = $("#parked");
  const all = [...state.parked].sort((a, b) => a.due - b.due);
  $("#parked-box").hidden = !all.length;
  list.innerHTML = all.map((p) => `<li data-id="${p.id}"><button type="button" class="cut" tabindex="-1" aria-hidden="true">Remove</button><div class="slip ${p.due <= Date.now() ? "due" : ""}"><button type="button" class="slip-go"><b>${esc(p.a)}</b> or <b>${esc(p.b)}</b><small>${p.due <= Date.now() ? "Ready when you are" : nice(p.due)}</small></button><button type="button" class="tool" data-drop aria-label="Remove ${esc(p.a)} or ${esc(p.b)}">${icon("trash")}</button></div></li>`).join("");
}
$("#parked").addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  if (e.target.closest("[data-drop], .cut")) return drop(li.dataset.id);
  if (li.dataset.moved) return delete li.dataset.moved;
  const p = state.parked.find((x) => x.id === li.dataset.id);
  if (p) load(p.a, p.b, p.id);
});
let slide = null;
$("#parked").addEventListener("pointerdown", (e) => { const el = e.target.closest(".slip"); if (el) slide = { el, x: e.clientX, y: e.clientY }; });
addEventListener("pointermove", (e) => {
  if (!slide) return;
  const dx = e.clientX - slide.x;
  if (Math.abs(dx) < 8 || Math.abs(e.clientY - slide.y) > Math.abs(dx)) return;
  slide.dx = Math.min(0, Math.max(-150, dx));
  slide.el.style.translate = `${slide.dx}px`;
  slide.el.parentElement.dataset.moved = 1;
});
const slid = () => {
  if (!slide) return;
  const { el, dx = 0 } = slide;
  slide = null;
  if (dx < -120) return drop(el.parentElement.dataset.id);
  el.style.translate = dx < -50 ? "-92px" : "";
  setTimeout(() => delete el.parentElement?.dataset.moved, 50);
};
addEventListener("pointerup", slid);
addEventListener("pointercancel", slid);

/* ---- links that carry a question. The part after # never leaves the browser. ---- */
function load(a, b, id) {
  inA.value = a.slice(0, 40);
  inB.value = b.slice(0, 40);
  from = id || null;
  reset();
  restrike();
  scrollTo({ top: 0 });
}
function fromHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  if (q.get("a") && q.get("b")) { load(q.get("a"), q.get("b"), q.get("from")); history.replaceState(null, "", location.pathname); }
}
addEventListener("hashchange", fromHash);
$("#send").addEventListener("click", () => {
  if (!filled()) return run();
  const url = `${location.origin}/decide#a=${encodeURIComponent(inA.value.trim())}&b=${encodeURIComponent(inB.value.trim())}`;
  share({ title: `${inA.value.trim()} or ${inB.value.trim()}?`, text: "Toss for it", url });
});
$("#later").addEventListener("click", park);
onMenu(() => [{ label: "Toss for it", icon: "toss", run: () => run() }, { label: "Sleep on it", icon: "bell", run: park }, filled() && { label: "Copy as text", icon: "copy", run: () => copy(`${inA.value.trim()} or ${inB.value.trim()}?`) }]);
keys({ " ": () => run(), s: () => run({ style: "spin" }) });
parkedList();
fromHash();
paintHoles();
