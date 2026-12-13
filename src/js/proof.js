// The proof set: fifteen coins you earn rather than buy.

import { burst } from "./motion.js";
import { state, save } from "./store.js";
import { toast } from "./ui.js";
import { sound, buzz } from "./sound.js";
import { currentRun, count } from "./chance.js";

export const PROOFS = [
  ["first", "First strike", "Toss a coin", "H"],
  ["apprentice", "Apprentice", "Learn all four ways to throw", "H"],
  ["five", "Five alive", "One side, five times running", "T"],
  ["eight", "Stuck needle", "One side, eight times running", "T"],
  ["hundred", "Century", "Toss 100 coins in all", "H"],
  ["thousand", "Worn smooth", "Toss 1,000 coins in all", "H"],
  ["even", "Dead even", "Split a handful of ten or more down the middle", "T"],
  ["sweep", "Clean sweep", "Five or more coins, all on one side", "H"],
  ["edge", "On the edge", "Land one on its edge. Good luck", "T"],
  ["decider", "Settled", "Let the coin decide something", "H"],
  ["gut", "Gut feeling", "Admit which side you were hoping for", "T"],
  ["caller", "Called it", "Five right calls in a row", "H"],
  ["beater", "Beat the panda", "Win a race of threes against Sikka", "T"],
  ["million", "Mass production", "Toss a million coins in the lab", "H"],
  ["sharp", "Sharp eye", "Spot five fakes", "T"],
];

const fresh = [];
let soon;
export function earn(id) {
  if (state.proof[id]) return false;
  const p = PROOFS.find((x) => x[0] === id);
  if (!p) return false;
  state.proof[id] = Date.now();
  save();
  fresh.push(p);
  clearTimeout(soon);
  // wait until the result has been read, then say it once
  soon = setTimeout(() => {
    const got = fresh.splice(0);
    sound.good();
    buzz("good");
    burst(innerWidth / 2, 36, 16);
    toast(got.length > 1 ? `${got.length} new proof coins` : `Proof coin: ${got[0][1]}`, { side: got[0][3], action: "See it", run: () => { location.href = "/board#proof"; } });
  }, 1500);
  return true;
}

export function checkToss(r) {
  if (r === "E") return earn("edge");
  earn("first");
  const { h, t } = state.tally;
  if (h + t >= 100) earn("hundred");
  if (h + t >= 1000) earn("thousand");
  const c = count(r);
  if (r.length >= 10 && c.h === c.t) earn("even");
  if (r.length >= 5 && (!c.h || !c.t)) earn("sweep");
  if (r.length === 1) {
    const recent = state.log.filter((e) => e.r.length === 1).slice(-8).map((e) => e.r).join("");
    const run = currentRun(recent).length;
    if (run >= 5) earn("five");
    if (run >= 8) earn("eight");
  }
}
