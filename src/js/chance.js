// Pure chance and counting. No DOM in here, so Node can test it.

const pool = new Uint8Array(1024);
let at = pool.length;

function nextByte() {
  if (at >= pool.length) {
    crypto.getRandomValues(pool);
    at = 0;
  }
  return pool[at++];
}

/** One fair toss. "H" or "T", from one bit of the system's secure generator. */
export const toss = () => (nextByte() & 1 ? "H" : "T");

/** A fair number from 0 up to (not including) 1, for looks only. */
export function rand() {
  return (nextByte() * 65536 + nextByte() * 256 + nextByte()) / 16777216;
}

/** Fair whole number from 0 to n - 1, by rejection, for n up to 65536. */
export function pick(n) {
  const limit = 65536 - (65536 % n);
  for (;;) {
    const v = nextByte() * 256 + nextByte();
    if (v < limit) return v % n;
  }
}

/** About once in 6,000 single tosses the coin stops on its edge. It never counts. */
export const landsOnEdge = () => pick(6000) === 0;

export const other = (side) => (side === "H" ? "T" : "H");
export const word = (side) => (side === "H" ? "Heads" : "Tails");

export function count(results) {
  let h = 0;
  for (const r of results) if (r === "H") h++;
  return { h, t: results.length - h };
}

/** Length and side of the run at the end of a string of results. */
export function currentRun(results) {
  if (!results.length) return { side: null, length: 0 };
  const side = results[results.length - 1];
  let length = 0;
  for (let i = results.length - 1; i >= 0 && results[i] === side; i--) length++;
  return { side, length };
}

export function longestRun(results) {
  let best = 0;
  let run = 0;
  let last = "";
  for (const r of results) {
    run = r === last ? run + 1 : 1;
    last = r;
    if (run > best) best = run;
  }
  return best;
}

/** Chance of at least one run of k or more heads in n fair tosses. */
export function chanceOfRun(n, k) {
  if (k <= 0) return 1;
  if (k > n) return 0;
  // state[j]: no run yet, and the last j tosses were heads
  let state = new Float64Array(k);
  state[0] = 1;
  let done = 0;
  for (let i = 0; i < n; i++) {
    const next = new Float64Array(k);
    for (let j = 0; j < k; j++) {
      next[0] += state[j] / 2;
      if (j + 1 === k) done += state[j] / 2;
      else next[j + 1] += state[j] / 2;
    }
    state = next;
  }
  return done;
}

/** Same, but a run of either side counts. */
export const chanceOfAnyRun = (n, k) => (k <= 1 ? (n > 0 ? 1 : 0) : chanceOfRun(n - 1, k - 1));

/** First side to win most of `games`. games is odd. */
export function seriesWinner(results, games) {
  const need = (games + 1) / 2;
  const { h, t } = count(results);
  return h >= need ? "H" : t >= need ? "T" : null;
}

/** Penney's game: the best answer to a call of three. */
export const penneyAnswer = (call) => other(call[1]) + call[0] + call[1];

/** Chance that `answer` turns up before `call`, by Conway's leading numbers. */
export function penneyChance(call, answer) {
  const lead = (a, b) => {
    let v = 0;
    for (let i = 0; i < 3; i++) if (a.slice(i) === b.slice(0, 3 - i)) v += 2 ** (2 - i);
    return v;
  };
  const forAnswer = lead(call, call) - lead(call, answer);
  const forCall = lead(answer, answer) - lead(answer, call);
  return forAnswer / (forAnswer + forCall);
}

/** What a person tends to write when asked to invent coin tosses: too much switching, no long runs. */
export function fakeSequence(n) {
  let out = toss();
  while (out.length < n) {
    const run = currentRun(out);
    const swap = run.length >= 3 ? 0.94 : run.length === 2 ? 0.7 : 0.58;
    out += rand() < swap ? other(run.side) : run.side;
  }
  return out;
}

export function sequence(n) {
  let out = "";
  for (let i = 0; i < n; i++) out += toss();
  return out;
}

/**
 * Toss n coins and keep the shape of it: the share of heads at log-spaced
 * points, and how many runs of each length turned up.
 */
export function simulate(n, points = 160) {
  const marks = new Set();
  for (let i = 0; i <= points; i++) marks.add(Math.max(1, Math.round(n ** (i / points))));
  const buf = new Uint8Array(65536);
  const runs = [];
  const path = [];
  let h = 0;
  let last = -1;
  let run = 0;
  let longest = 0;
  let longestSide = "H";
  let i = 0;
  while (i < n) {
    crypto.getRandomValues(buf);
    for (let b = 0; b < buf.length && i < n; b++) {
      for (let k = 0; k < 8 && i < n; k++) {
        const v = (buf[b] >> k) & 1;
        i++;
        h += v;
        if (v === last) run++;
        else {
          if (run) runs[run] = (runs[run] || 0) + 1;
          run = 1;
          last = v;
        }
        if (run > longest) {
          longest = run;
          longestSide = v ? "H" : "T";
        }
        if (marks.has(i)) path.push([i, h / i]);
      }
    }
  }
  if (run) runs[run] = (runs[run] || 0) + 1;
  return { n, h, t: n - h, path, longest, longestSide, runs: Array.from(runs, (v) => v || 0) };
}
