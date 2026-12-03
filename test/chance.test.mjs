import test from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/js/chance.js";

test("tosses are fair within five standard errors", () => {
  const n = 1_000_000;
  const s = c.simulate(n);
  assert.equal(s.h + s.t, n);
  assert.ok(Math.abs(s.h / n - 0.5) < 5 * (0.5 / Math.sqrt(n)));
  let h = 0;
  for (let i = 0; i < 200_000; i++) if (c.toss() === "H") h++;
  assert.ok(Math.abs(h / 200_000 - 0.5) < 5 * (0.5 / Math.sqrt(200_000)));
});

test("simulated runs add up to every toss", () => {
  const s = c.simulate(12_345);
  assert.equal(s.runs.reduce((sum, many, len) => sum + many * len, 0), 12_345);
  assert.equal(s.runs.length - 1, s.longest);
  assert.deepEqual(s.path.at(-1), [12_345, s.h / 12_345]);
});

test("pick stays in range and reaches both ends", () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i++) seen.add(c.pick(7));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5, 6]);
});

test("runs", () => {
  assert.deepEqual(c.currentRun("HTTT"), { side: "T", length: 3 });
  assert.deepEqual(c.currentRun(""), { side: null, length: 0 });
  assert.equal(c.longestRun("HHTHHHHT"), 4);
  assert.equal(c.longestRun(""), 0);
});

test("chance of a run matches brute force", () => {
  for (const [n, k] of [[5, 2], [10, 3], [12, 4], [4, 4], [3, 5]]) {
    let hit = 0;
    let any = 0;
    for (let m = 0; m < 2 ** n; m++) {
      const s = m.toString(2).padStart(n, "0");
      if (s.includes("1".repeat(k))) hit++;
      if (s.includes("1".repeat(k)) || s.includes("0".repeat(k))) any++;
    }
    assert.ok(Math.abs(c.chanceOfRun(n, k) - hit / 2 ** n) < 1e-12);
    assert.ok(Math.abs(c.chanceOfAnyRun(n, k) - any / 2 ** n) < 1e-12);
  }
});

test("series winner", () => {
  assert.equal(c.seriesWinner("H", 1), "H");
  assert.equal(c.seriesWinner("HT", 3), null);
  assert.equal(c.seriesWinner("HTT", 3), "T");
});

test("Penney's game: formula agrees with play, and the answer always wins more", () => {
  const want = { HHH: 7 / 8, HHT: 3 / 4, HTH: 2 / 3, HTT: 2 / 3, THH: 2 / 3, THT: 2 / 3, TTH: 3 / 4, TTT: 7 / 8 };
  for (const [call, p] of Object.entries(want)) {
    const answer = c.penneyAnswer(call);
    assert.ok(Math.abs(c.penneyChance(call, answer) - p) < 1e-12, call);
    let wins = 0;
    const games = 20_000;
    for (let g = 0; g < games; g++) {
      let s = c.sequence(3);
      while (s !== call && s !== answer) s = s.slice(1) + c.toss();
      if (s === answer) wins++;
    }
    assert.ok(Math.abs(wins / games - p) < 0.02, `${call} played ${wins / games}`);
  }
});

test("invented sequences switch more than real ones", () => {
  const switches = (s) => [...s].filter((x, i) => i && x !== s[i - 1]).length / (s.length - 1);
  assert.ok(switches(c.fakeSequence(20_000)) > 0.58);
  assert.ok(Math.abs(switches(c.sequence(20_000)) - 0.5) < 0.03);
});
