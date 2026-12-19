// The board: a collector's folder that fills up with your tosses.
import { state, onChange, removeEntry, clearBoard, toCsv } from "./store.js";
import { longestRun, currentRun } from "./chance.js";
import { singles } from "./store.js";
import { PROOFS } from "./proof.js";
import { coinImg } from "./thumb.js";
import { sound, buzz } from "./sound.js";
import { $, $$, mini, menu, ask, toast, download, sheet, esc, plural, say } from "./ui.js";
import { keys, onMenu } from "./shell.js";
import { num } from "./motion.js";

const PER = 50;
const FROM = { toss: "Tossed", decide: "Decided", call: "Called" };
let filter = "all";
let page = 0; // 0 is the newest
let undo = null;
const nice = (t) => new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

function holes() {
  const all = [];
  for (const e of state.log) {
    if ((filter === "decide" || filter === "call") && e.from !== filter) continue;
    for (const r of e.r) if (filter !== "H" && filter !== "T" ? true : r === filter) all.push({ e, r });
  }
  return all;
}
let shown = [];
function paint() {
  const all = holes();
  const pages = Math.max(1, Math.ceil(all.length / PER));
  page = Math.min(page, pages - 1);
  const start = (pages - 1 - page) * PER;
  shown = all.slice(start, start + PER);
  const { h, t, best } = state.tally;
  const one = singles();
  num($("#b-h"), h.toLocaleString("en"));
  num($("#b-t"), t.toLocaleString("en"));
  num($("#b-share"), h + t ? `${((h / (h + t)) * 100).toFixed(1)}%` : "-");
  $("#b-run").textContent = Math.max(best, longestRun(one)) || "-";
  const run = currentRun(one);
  $("#b-now").textContent = run.length ? `${run.length} ${run.side === "H" ? "heads" : "tails"}` : "-";
  $("#folder").classList.toggle("empty", !all.length);
  $("#none").hidden = !!all.length;
  $("#none-text").textContent = state.log.length ? "Nothing here under that filter." : "No tosses yet. Sikka is keeping the holes warm.";
  $("#holes").innerHTML = Array.from({ length: PER }, (_, i) => {
    const c = shown[i];
    const no = start + i + 1;
    return c ? `<button type="button" class="hole" style="--k:${i}" data-i="${i}" aria-label="${no}: ${c.r === "H" ? "heads" : "tails"}, ${esc(c.e.note || FROM[c.e.from] || "")}">${mini(c.r)}</button>` : `<span class="hole"><small>${no}</small></span>`;
  }).join("");
  $("#page").textContent = `Page ${pages - page} of ${pages}`;
  $("#older").disabled = page >= pages - 1;
  $("#newer").disabled = page <= 0;
  $("#tools").hidden = !state.log.length;
  proof();
}
const turn = (by) => {
  const before = page;
  page = Math.max(0, page + by);
  paint();
  if (page === before) return;
  sound.lift();
  buzz("tap");
  const f = $("#holes");
  f.classList.remove("from-l", "from-r");
  void f.offsetWidth;
  f.classList.add(by > 0 ? "from-l" : "from-r");
  say($("#page").textContent);
};
$("#older").addEventListener("click", () => turn(1));
$("#newer").addEventListener("click", () => turn(-1));
$$("[data-filter]").forEach((b) => b.addEventListener("click", () => {
  filter = b.dataset.filter;
  page = 0;
  $$("[data-filter]").forEach((o) => o.setAttribute("aria-pressed", o === b));
  sound.tick();
  paint();
  say(plural(holes().length, "coin"));
}));

const remove = (c) => {
  undo = removeEntry(c.e);
  sound.drop();
  toast(c.e.r.length > 1 ? `Took out that handful of ${c.e.r.length}` : "Taken out", { side: "T", action: "Undo", run: goBack });
};
function goBack() { undo?.(); undo = null; }
const about = (c) => {
  const h = [...c.e.r].filter((x) => x === "H").length;
  sheet({ title: c.r === "H" ? "Heads" : "Tails", body: `<div class="one">${mini(c.r)}</div><div class="rows"><div class="row"><span>When</span><span class="soft">${nice(c.e.at)}</span></div><div class="row"><span>How</span><span class="soft">${FROM[c.e.from] || "Tossed"}</span></div>${c.e.r.length > 1 ? `<div class="row"><span>${c.e.from === "decide" ? "In a series of" : "In a handful of"} ${c.e.r.length}</span><span class="soft">${h} heads, ${c.e.r.length - h} tails</span></div>` : ""}${c.e.note ? `<div class="row"><span>Result</span><span class="soft">${esc(c.e.note)}</span></div>` : ""}</div><button type="button" class="btn plain wide" data-out>Take it out</button>`, onOpen: (d, close) => $("[data-out]", d).addEventListener("click", () => { close(); remove(c); }) });
};
let pressed;
let held = false;
$("#holes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-i]");
  if (b && !held) about(shown[b.dataset.i]);
  held = false;
});
const holeMenu = (x, y, c) => menu(x, y, [{ label: "About this toss", icon: "help", run: () => about(c) }, { label: c.e.r.length > 1 ? "Take out the handful" : "Take it out", icon: "trash", danger: true, run: () => remove(c) }]);
$("#holes").addEventListener("contextmenu", (e) => {
  const b = e.target.closest("[data-i]");
  if (!b) return;
  e.preventDefault();
  holeMenu(e.clientX, e.clientY, shown[b.dataset.i]);
});

// swipe the folder to turn the page; hold a coin for its menu
let from = null;
const folder = $("#folder");
folder.addEventListener("pointerdown", (e) => {
  from = [e.clientX, e.clientY];
  held = false;
  const b = e.target.closest("[data-i]");
  if (b && e.pointerType === "touch") pressed = setTimeout(() => { held = true; from = null; holeMenu(e.clientX, e.clientY, shown[b.dataset.i]); }, 480);
});
folder.addEventListener("pointermove", (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) clearTimeout(pressed); });
folder.addEventListener("pointerup", (e) => {
  clearTimeout(pressed);
  if (!from) return;
  const dx = e.clientX - from[0];
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - from[1]) * 1.5) { held = true; setTimeout(() => (held = false), 60); turn(dx > 0 ? 1 : -1); }
  from = null;
});
folder.addEventListener("pointercancel", () => { clearTimeout(pressed); from = null; });

let proofKey = "";
function proof() {
  const key = Object.keys(state.proof).join();
  if (key === proofKey && $("#proof-set").children.length) return;
  proofKey = key;
  const n = PROOFS.filter((p) => state.proof[p[0]]).length;
  $("#proof-n").textContent = `${n} of ${PROOFS.length}`;
  $("#proof-set").innerHTML = PROOFS.map(([id, name, how, side], i) => {
    const got = state.proof[id];
    const metal = ["copper", "silver", "gold", "bimetal", "aged"][i % 5];
    return `<li class="${got ? "got" : ""}"><span class="well">${got ? coinImg({ metal, design: i % 4 === 3 ? "sky" : "sikka", side }) || mini(side) : ""}</span><b>${name}</b><small>${how}</small>${got ? `<time>${new Date(got).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</time>` : ""}</li>`;
  }).join("");
}

const clear = async () => {
  const yes = await ask({ title: "Empty the board?", side: "T", text: "Every coin comes out and the tally goes back to zero. Your proof set stays.", actions: [{ label: "Cancel", value: false }, { label: "Empty it", value: true, danger: true }] });
  if (!yes) return;
  undo = clearBoard();
  toast("Board emptied", { side: "T", action: "Undo", run: goBack });
};
const csv = () => { download("easyflipping-board.csv", toCsv(), "text/csv"); toast("Board saved as a CSV file"); };
$("#csv").addEventListener("click", csv);
$("#clear").addEventListener("click", clear);
onMenu(() => (state.log.length ? [{ label: "Save as CSV", icon: "save", run: csv }, { label: "Empty the board", icon: "trash", danger: true, run: clear }] : []));
keys({ ArrowLeft: () => turn(1), ArrowRight: () => turn(-1), z: goBack });
onChange(paint);
paint();
$("#folder").classList.add("deal");
setTimeout(() => $("#folder").classList.remove("deal"), 2200);
