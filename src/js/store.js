// Everything the site remembers, kept in this browser only.

const KEY = "easyflipping.v2";
const MAX_ENTRIES = 1500;

export const fresh = () => ({
  settings: {
    sound: true, volume: 0.7, haptics: true, side: "auto", pace: "normal", style: "flip", shake: false, cursor: true,
    metal: "copper", design: "sikka", custom: ["", ""], coins: 1,
  },
  tally: { h: 0, t: 0, edge: 0, best: 0 },
  log: [], // newest last: { at, from, r, note? }
  parked: [], // { id, a, b, due, told }
  call: { best: 0, now: 0, right: 0, plays: 0 },
  race: { you: 0, sikka: 0 },
  fake: { right: 0, plays: 0 },
  simmed: 0,
  proof: {}, // id: time earned
  seen: {}, // onboarding, tips
});

const merge = (base, saved) => {
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
  if (base && typeof base === "object") {
    const src = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    const out = { ...src };
    for (const k in base) out[k] = merge(base[k], src[k]);
    return out;
  }
  return saved === undefined || (saved !== null && typeof saved !== typeof base) ? base : saved;
};

export function revive(text) {
  try {
    const s = merge(fresh(), JSON.parse(text));
    s.log = s.log.filter((e) => e && typeof e.r === "string" && /^[HT]+$/.test(e.r) && Number.isFinite(e.at));
    s.parked = s.parked.filter((p) => p && typeof p.a === "string" && typeof p.b === "string" && Number.isFinite(p.due));
    s.settings.coins = Math.min(100, Math.max(1, Math.round(s.settings.coins) || 1));
    return s;
  } catch {
    return fresh();
  }
}

const hasWindow = typeof localStorage !== "undefined" && typeof window !== "undefined";
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export let state = hasWindow ? revive(read() || "{}") : fresh();
const listeners = new Set();
export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));

export let storageFull = false;
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageFull = false;
  } catch {
    storageFull = true;
  }
  listeners.forEach((fn) => fn(state));
}

export function set(patch) {
  Object.assign(state.settings, patch);
  save();
}

export function record(from, r, note) {
  const entry = { at: Date.now(), from, r };
  if (note) entry.note = note;
  state.log.push(entry);
  if (state.log.length > MAX_ENTRIES) state.log.splice(0, state.log.length - MAX_ENTRIES);
  for (const x of r) x === "H" ? state.tally.h++ : state.tally.t++;
  save();
  return entry;
}

export function removeEntry(entry) {
  const i = state.log.indexOf(entry);
  if (i < 0) return () => {};
  state.log.splice(i, 1);
  const h = [...entry.r].filter((x) => x === "H").length;
  state.tally.h = Math.max(0, state.tally.h - h);
  state.tally.t = Math.max(0, state.tally.t - (entry.r.length - h));
  save();
  return () => {
    state.log.splice(i, 0, entry);
    state.tally.h += h;
    state.tally.t += entry.r.length - h;
    save();
  };
}

export function clearBoard() {
  const kept = { log: state.log, tally: { ...state.tally } };
  state.log = [];
  state.tally = { h: 0, t: 0, edge: 0, best: 0 };
  save();
  return () => {
    state.log = kept.log;
    state.tally = kept.tally;
    save();
  };
}

export function eraseAll() {
  state = fresh();
  try {
    localStorage.removeItem(KEY);
  } catch { /* nothing was stored */ }
  listeners.forEach((fn) => fn(state));
}

/** Single-coin results in order, newest last. Handfuls are left out of runs. */
export const singles = () => state.log.filter((e) => e.r.length === 1).map((e) => e.r).join("");

export function toCsv() {
  const cell = (v) => {
    const s = String(v ?? "");
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const rows = [["time", "from", "heads", "tails", "results", "note"]];
  for (const e of state.log) {
    const h = [...e.r].filter((x) => x === "H").length;
    rows.push([new Date(e.at).toISOString(), e.from, h, e.r.length - h, e.r, e.note]);
  }
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

if (hasWindow) {
  addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    state = revive(e.newValue || "{}");
    listeners.forEach((fn) => fn(state));
  });
}
