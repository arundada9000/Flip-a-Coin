// The table: where the coins live, how they fly, and how fingers move them.

import { Renderer, METALS, THICK } from "./coin3d.js";
import { toss as fair, landsOnEdge, rand } from "./chance.js";
import { sound, buzz } from "./sound.js";
import { DESIGNS } from "./faces.js";

const PI = Math.PI;
const TAU = PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const mod = (a) => ((a % TAU) + TAU) % TAU;

export const calm = matchMedia("(prefers-reduced-motion: reduce)");
const PACE = { slow: 0.62, normal: 1, quick: 1.75 };

// column-major 3x3
const mul = (a, b) => {
  const o = new Float32Array(9);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
  return o;
};
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
/** lean by `lean` about the level axis at angle `about` */
const tilt = (about, lean) => mul(mul(rotY(about), rotX(lean)), rotY(-about));
const pose = (yaw, about, lean, turn) => mul(rotY(yaw), mul(tilt(about, lean), rotX(turn)));

const settleTurn = (from, side, turns) => {
  const want = side === "H" ? 0 : PI;
  let end = from + mod(want - from);
  if (end - from < 0.01) end += TAU;
  return end + TAU * turns;
};

/** Each plan answers: at time t, how high is the coin and which way does it face? */
function flipPlan(coin, side, power, reduced) {
  const a0 = mod(coin.turn);
  if (reduced) {
    const end = settleTurn(a0, side === "E" ? "H" : side, 0);
    const T = 0.3;
    return { T, land: T, end: mod(end), yaw: coin.yaw, cues: [[T, "clink", 0.5]], at: (t) => ({ y: 0, yaw: coin.yaw, about: 0, lean: 0, turn: mix(a0, end, clamp(t / T, 0, 1)) }) };
  }
  const air = 0.66 + 0.3 * power;
  const H = 2.2 + 3.1 * power;
  const turns = 3 + Math.round(3.4 * power);
  const yaw1 = (rand() - 0.5) * 0.5;
  const yaw0 = coin.yaw;
  const slip = (rand() - 0.5) * 0.12;
  if (side === "E") {
    const end = settleTurn(a0, "H", turns) + PI / 2;
    const T = air + 0.24 + 0.5;
    return {
      T, land: T, end: mod(end), yaw: 0.5, cues: [[0, "ping", power, air], [air, "clink", 1], [air + 0.24, "clink", 0.5]],
      at(t) {
        const k = clamp(t / air, 0, 1);
        if (t < air) return { y: 4 * H * k * (1 - k), yaw: mix(yaw0, 0.5, k), about: 0, lean: 0, turn: mix(a0, end - 0.25, k) };
        const j = clamp((t - air) / 0.24, 0, 1);
        const q = clamp((t - air - 0.24) / 0.5, 0, 1);
        return { y: 0.3 * j * (1 - j) * 4, yaw: 0.5, about: 0, lean: Math.sin(q * 16) * 0.06 * (1 - q), turn: mix(end - 0.25, end, j) };
      },
    };
  }
  const end = settleTurn(a0, side, turns);
  const miss = 0.42 + rand() * 0.2;
  const b1 = 0.25;
  const b2 = 0.15;
  const wob = 0.62 + rand() * 0.16;
  const w = 0.17;
  const T = air + b1 + b2 + wob;
  return {
    T, land: air + b1 + b2 + wob * 0.45, end: mod(end), yaw: yaw1,
    cues: [[0, "ping", power, air], [air, "clink", 1], [air + b1, "clink", 0.55], [air + b1 + b2, "settle", 0.8, wob]],
    at(t) {
      const yaw = mix(yaw0, yaw1, clamp(t / (air + b1), 0, 1));
      if (t < air) {
        const k = t / air;
        return { y: 4 * H * k * (1 - k), yaw, about: 0.1 * Math.sin(k * PI), lean: slip * Math.sin(k * 20), turn: mix(a0, end - miss, k) };
      }
      if (t < air + b1) {
        const k = (t - air) / b1;
        return { y: 0.09 * H * 4 * k * (1 - k), yaw, about: 0, lean: 0, turn: mix(end - miss, end + miss * 0.55, k) };
      }
      if (t < air + b1 + b2) {
        const k = (t - air - b1) / b2;
        return { y: 0.016 * H * 4 * k * (1 - k), yaw, about: 0, lean: 0, turn: mix(end + miss * 0.55, end + w, k) };
      }
      const k = clamp((t - air - b1 - b2) / wob, 0, 1);
      return { y: 0, yaw, about: 34 * (1 - (1 - k) ** 0.42), lean: w * (1 - k) ** 1.25, turn: end };
    },
  };
}

function spinPlan(coin, side, power, reduced) {
  if (reduced || side === "E") return flipPlan(coin, side, power, reduced);
  const a0 = mod(coin.turn) < 0.01 || mod(coin.turn) > TAU - 0.01 ? 0 : mod(coin.turn);
  const up = 0.24;
  const run = 1.35 + 0.55 * power;
  const fall = 0.34;
  const wob = 0.95;
  const edge = a0 + PI / 2;
  const target = side === "H" ? 0 : PI;
  let end = [a0, a0 + PI].find((a) => Math.abs(mod(a) - target) < 0.6 || Math.abs(mod(a) - target) > TAU - 0.6);
  if (end === undefined) end = edge + (side === "H" ? -PI / 2 : PI / 2);
  const dir = Math.sign(end - edge) || 1;
  const w = 0.24;
  const T = up + run + fall + wob;
  const yaw1 = (rand() - 0.5) * 0.4;
  const total = TAU * Math.round(9 + 5 * power) + yaw1 - coin.yaw;
  const yawAt = (t) => coin.yaw + total * (1 - (1 - clamp(t / T, 0, 1)) ** 2.4);
  return {
    T, land: up + run + fall + wob * 0.5, end: mod(end), yaw: yaw1,
    cues: [[0, "whirl", 1, up + run + fall], [up + run + fall, "settle", 1, wob]],
    at(t) {
      const yaw = yawAt(t);
      if (t < up) {
        const k = t / up;
        const e = k * k * (3 - 2 * k);
        return { y: 0.5 * k * (1 - k), yaw, about: 0, lean: 0, turn: mix(a0, edge, e) };
      }
      const s = t - up;
      if (s < run) return { y: 0, yaw, about: 0, lean: 0.05 * Math.sin(s * 9) * (s / run), turn: edge };
      if (s < run + fall) {
        const k = (s - run) / fall;
        return { y: 0, yaw, about: 0, lean: 0, turn: mix(edge, end - dir * w, k * k) };
      }
      const k = clamp((s - run - fall) / wob, 0, 1);
      return { y: 0, yaw, about: 40 * (1 - (1 - k) ** 0.4), lean: -dir * w * (1 - k) ** 1.3, turn: end };
    },
  };
}

const dropPlan = (coin, delay) => {
  const fall = 0.34;
  const b = 0.2;
  return {
    T: delay + fall + b, land: 9, end: coin.turn, yaw: coin.yaw, quiet: true, cues: [[delay + fall, "clink", 0.45]],
    at(t) {
      const s = t - delay;
      if (s < 0) return { y: 9, yaw: coin.yaw, about: 0, lean: 0, turn: coin.turn, hide: true };
      if (s < fall) return { y: 6 * (1 - (s / fall) ** 2), yaw: coin.yaw, about: 0, lean: 0.2, turn: coin.turn };
      const k = clamp((s - fall) / b, 0, 1);
      return { y: 0.7 * k * (1 - k), yaw: coin.yaw, about: 0, lean: 0.2 * (1 - k), turn: coin.turn };
    },
  };
};

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export class Stage {
  /**
   * el: a positioned box. opts: { look(), count, inset(), onLaunch, onLand, onAdd, onMenu, gestures, zoom }
   */
  constructor(el, opts) {
    this.el = el;
    this.opts = opts;
    this.coins = [];
    this.ripples = new Float32Array(16);
    this.waves = [];
    this.cam = { elev: 1.12, dist: 14, lift: 0, x: 0 };
    this.want = { elev: 1.12, dist: 14, lift: 0 };
    this.lightAt = [0, 0];
    this.lightTo = [0, 0];
    this.turn = 0;
    this.turnTo = 0;
    this.charge = 0;
    this.hover = -1;
    this.lastT = 0;
    this.glint = -1;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "stage-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    el.prepend(this.canvas);
    // let the page appear first, then wake the graphics chip
    requestAnimationFrame(() => setTimeout(() => {
      try {
        this.gl = new Renderer(this.canvas, (struck) => { if (struck) this.show(); this.wake(); });
      } catch {
        this.goFlat();
      }
      this.wake();
    }));
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; });
    this.canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.gl?.setup(); this.wake(); });
    this.paint();
    this.setCount(opts.count || 1, true);
    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }).observe(el);
    document.addEventListener("visibilitychange", () => this.wake());
    if (opts.gestures !== false) this.listen();
    this.resize();
    setInterval(() => {
      if (this.seen && !document.hidden && !calm.matches && !this.busy && this.glint < 0) { this.glint = 0; this.wake(); }
    }, 6500);
  }

  show() {
    this.canvas.classList.add("ready");
  }

  goFlat() {
    this.gl = null;
    const c = document.createElement("canvas");
    c.className = "stage-canvas ready";
    c.setAttribute("aria-hidden", "true");
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    this.canvas.replaceWith(c);
    this.canvas = c;
    this.flat = c.getContext("2d");
    if (this.vp && this.opts.gestures !== false) this.listen();
    document.fonts?.load("700 20px Khand").then(() => this.wake(), () => {});
  }

  paint() {
    this.colors = {
      table: rgb(css("--table")), line: rgb(css("--table-line")), tint: rgb(css("--table-tint")),
      shadow: rgb(css("--table-shadow")), vignette: Number(css("--table-dim")) || 0,
    };
    this.wake();
  }

  resize() {
    const r = this.el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, this.coins.length > 30 ? 1.5 : 2);
    this.w = r.width;
    this.h = r.height;
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.dpr = dpr;
    this.layout();
    this.cam.dist = this.want.dist;
    this.frame(performance.now(), true);
  }

  setCount(n, instant) {
    n = clamp(Math.round(n) || 1, 1, 100);
    const had = this.coins.length;
    while (this.coins.length > n) this.coins.pop();
    while (this.coins.length < n) {
      const c = { pos: [0, 0, 0], turn: 0, yaw: (rand() - 0.5) * 0.3, size: 1, lift: 0, press: 0, rot: null, side: "H" };
      this.coins.push(c);
      if (!instant && !calm.matches) {
        c.plan = dropPlan(c, Math.min(0.5, (this.coins.length - had - 1) * 0.03));
        c.t0 = performance.now();
        c.cue = 0;
      }
    }
    this.layout(!instant);
    this.wake();
  }

  layout(ease) {
    if (!this.w) return;
    const n = this.coins.length;
    const pad = this.opts.inset?.() || { top: 0, bottom: 0 };
    const freeH = Math.max(120, this.h - pad.top - pad.bottom);
    const aspect = this.w / freeH;
    const gap = 2.45;
    let cols = 1;
    let best = 0;
    for (let c = 1; c <= n; c++) {
      const rows = Math.ceil(n / c);
      const unit = Math.min(this.w / (c * gap), freeH / (rows * gap * 0.93));
      if (unit > best + 1e-6) { best = unit; cols = c; }
    }
    const rows = Math.ceil(n / cols);
    this.coins.forEach((c, i) => {
      const row = Math.floor(i / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const jit = n > 1 ? 0.12 : 0;
      c.jx ??= (rand() - 0.5) * 2;
      c.jz ??= (rand() - 0.5) * 2;
      c.home = [((i % cols) - (inRow - 1) / 2) * gap + c.jx * jit, (row - (rows - 1) / 2) * gap + c.jz * jit];
      if (!ease || !c.placed) { c.pos[0] = c.home[0]; c.pos[2] = c.home[1]; c.placed = true; }
    });
    const zoom = n === 1 ? this.opts.zoom || 1 : 1;
    const W = (cols * gap + (n === 1 ? 1.15 : 0.5)) / zoom;
    const D = (rows * gap + (n === 1 ? 1.25 : 0.5)) / zoom;
    const tan = Math.tan(0.3);
    const visible = freeH / this.h;
    this.want.dist = Math.max(D / 2 / (tan * visible), W / 2 / (tan * (this.w / this.h))) + 0.6;
    this.shift = (pad.bottom - pad.top) / this.h;
    this.span = 1.5 + Math.sqrt(n) * 0.35;
  }

  matrices() {
    const { elev, dist, lift } = this.cam;
    const f = 1 / Math.tan(0.3);
    const near = Math.max(0.5, dist - 9);
    const far = dist * 3 + 60;
    const s = Math.sin(elev);
    const c = Math.cos(elev);
    const eye = [0, lift + dist * s, dist * c];
    // the camera only ever pitches, so its axes are x, up = (0, c, -s), back = (0, s, c)
    const v = [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, -(c * eye[1] - s * eye[2]), -(s * eye[1] + c * eye[2]), 1];
    const p = [f / (this.w / this.h), 0, 0, 0, 0, f, 0, 0, 0, -this.shift, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
    const m = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let r = 0; r < 4; r++) { let q = 0; for (let k = 0; k < 4; k++) q += p[k * 4 + r] * v[i * 4 + k]; m[i * 4 + r] = q; }
    this.vp = m;
    this.eye = eye;
  }

  /** Where the first coin rests on screen, and how big it looks there. */
  spot() {
    const cam = { ...this.cam };
    Object.assign(this.cam, { elev: 1.2, dist: this.want.dist, lift: 0 });
    this.matrices();
    const [x, y] = this.project(0, THICK, 0);
    const [ex] = this.project(1, THICK, 0);
    this.cam = cam;
    this.matrices();
    return { x, y, r: ex - x };
  }

  project(x, y, z) {
    const m = this.vp;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * this.w, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * this.h, w];
  }

  hit(cx, cy) {
    if (!this.vp) return -1;
    const r = this.canvas.getBoundingClientRect();
    const x = cx - r.left;
    const y = cy - r.top;
    let best = -1;
    let near = 1;
    this.coins.forEach((c, i) => {
      const [px, py] = this.project(...c.pos);
      const [ex] = this.project(c.pos[0] + c.size, c.pos[1], c.pos[2]);
      const rad = Math.max(24, ex - px);
      const d = Math.hypot((x - px) / rad, (y - py) / (rad * Math.max(0.6, Math.sin(this.cam.elev))));
      if (d < near) { near = d; best = i; }
    });
    return best;
  }

  get busy() {
    return !!this.flight;
  }

  /** Toss. Results are drawn first, fairly; the flight only acts them out. */
  toss({ power = 1, style, only, allowEdge = false, results } = {}) {
    if (this.flight) return Promise.resolve(null);
    const set = only === undefined ? this.coins : [this.coins[only]].filter(Boolean);
    let r = results || set.map(() => fair());
    if (!results && allowEdge && set.length === 1 && landsOnEdge()) r = ["E"];
    const look = this.opts.look();
    const now = performance.now();
    const plan = (style || look.style) === "spin" ? spinPlan : flipPlan;
    set.forEach((c, i) => {
      c.plan = plan(c, r[i], clamp(power * (0.94 + rand() * 0.12), 0.35, 1.9), calm.matches);
      c.t0 = now + (set.length > 1 ? rand() * Math.min(420, set.length * 26) : 0);
      c.cue = 0;
      c.side = r[i];
      c.press = 0;
    });
    this.charge = 0;
    this.turnTo += 0.9;
    buzz("launch");
    this.opts.onLaunch?.(r.join(""));
    this.wake();
    const pace = calm.matches ? 1 : PACE[look.pace] || 1;
    this.pace = pace;
    return new Promise((done) => {
      this.flight = { set, r: r.join(""), done, land: Math.max(...set.map((c) => c.t0 + (c.plan.land / pace) * 1000)) };
    });
  }

  wake() {
    if (this.raf || !this.w) return;
    this.lastT = performance.now();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  frame(now, once) {
    if (!once) this.raf = 0;
    const dt = clamp((now - this.lastT) / 1000, 0, 0.05);
    this.lastT = now;
    const pace = this.pace || 1;
    let alive = false;
    let top = 0;
    const look = this.opts.look();
    const ringing = this.coins.length > 6 ? 0.45 : 1;
    const pitch = (METALS[look.metal] || METALS.copper).pitch;

    this.coins.forEach((c, i) => {
      let p;
      if (c.plan) {
        alive = true;
        const t = Math.max(0, ((now - c.t0) / 1000) * (c.plan.quiet ? 1 : pace));
        p = c.plan.at(t);
        while (c.cue < c.plan.cues.length && t >= c.plan.cues[c.cue][0] && now >= c.t0) {
          const [at, kind, a, len] = c.plan.cues[c.cue++];
          if (t - at > 0.3) continue;
          const loud = i % Math.ceil(this.coins.length / 8) === 0;
          if (kind === "clink") {
            if (loud) sound.clink(pitch * (0.94 + rand() * 0.12), a * ringing);
            this.ripple(c.home[0], c.home[1], a * (this.coins.length > 1 ? 0.5 : 1));
            if (i === 0) buzz("land");
          } else if (loud) kind === "ping" ? sound.ping(pitch, a * ringing, len / pace) : kind === "whirl" ? sound.whirl(pitch, len / pace) : sound.settle(pitch, len / pace, a * ringing);
        }
        if (t >= c.plan.T) {
          c.turn = c.plan.end;
          c.yaw = c.plan.yaw;
          c.plan = null;
        }
        if (this.coins.length === 1 && !c.plan?.quiet) top = p.y;
      } else {
        p = { y: 0, yaw: c.yaw, about: 0, lean: 0, turn: c.turn };
      }
      const liftTo = !c.plan && this.hover === i && !this.press ? 1 : 0;
      c.lift = mix(c.lift, liftTo, 1 - Math.exp(-dt * 14));
      if (Math.abs(c.lift - liftTo) > 0.004) alive = true;
      let rot = pose(p.yaw, p.about, p.lean, p.turn);
      if (c.lift > 0.004) rot = mul(mul(rotX(this.lightAt[1] * 0.16 * c.lift), tilt(PI / 2, -this.lightAt[0] * 0.16 * c.lift)), rot);
      c.press = mix(c.press, this.press && this.press.coin === i ? this.charge : 0, 1 - Math.exp(-dt * 18));
      const shake = c.press > 0.05 ? (rand() - 0.5) * 0.05 * c.press : 0;
      const flat = Math.abs(rot[4]);
      const rest = Math.sqrt(Math.max(0, 1 - flat * flat)) + THICK * flat;
      const ease = 1 - Math.exp(-dt * 9);
      c.pos[0] = mix(c.pos[0], c.home[0], ease) + shake;
      c.pos[2] = mix(c.pos[2], c.home[1], ease);
      if (Math.abs(c.pos[0] - c.home[0]) > 0.004 || Math.abs(c.pos[2] - c.home[1]) > 0.004) alive = true;
      c.pos[1] = (p.y + rest + c.lift * 0.14) * 1;
      c.size = 1 - c.press * 0.07;
      c.glow = c.press * 0.9;
      c.rot = rot;
      c.hide = p.hide;
    });

    const flying = !!this.flight;
    const reduced = calm.matches;
    this.want.elev = flying && !reduced ? 0.98 : 1.2;
    this.want.lift = reduced ? 0 : top * 0.42;
    const ce = 1 - Math.exp(-dt * (flying ? 5 : 3.4));
    for (const k of ["elev", "dist", "lift"]) {
      const speed = k === "lift" ? 1 - Math.exp(-dt * 12) : ce;
      this.cam[k] = reduced ? this.want[k] : mix(this.cam[k], this.want[k], speed);
      if (Math.abs(this.cam[k] - this.want[k]) > 0.002) alive = true;
    }
    if (this.glint >= 0) {
      this.glint += dt / 1.3;
      alive = true;
      if (this.glint > 1) this.glint = -1;
    }
    for (let i = 0; i < 2; i++) {
      this.lightAt[i] = mix(this.lightAt[i], this.lightTo[i], 1 - Math.exp(-dt * 7));
      if (Math.abs(this.lightAt[i] - this.lightTo[i]) > 0.003) alive = true;
    }
    this.turn = mix(this.turn, this.turnTo, 1 - Math.exp(-dt * 2.2));
    if (Math.abs(this.turn - this.turnTo) > 0.004) alive = true;
    this.waves = this.waves.filter((w) => now - w.t < 1400);
    this.ripples.fill(0);
    this.waves.slice(-4).forEach((w, i) => {
      const k = (now - w.t) / 1400;
      this.ripples.set([w.x, w.z, k * 5.2, w.a * (1 - k) ** 1.6], i * 4);
      alive = true;
    });
    if (this.press) alive = true;

    if (this.flight && now >= this.flight.land) {
      const f = this.flight;
      this.flight = null;
      f.done(f.r);
      this.opts.onLand?.(f.r, f.set);
      alive = true;
    }

    this.matrices();
    this.draw(look);
    if ((alive || this.pending) && !once && !document.hidden && (this.seen !== false || this.flight)) this.raf = requestAnimationFrame((t) => this.frame(t));
    else if (once) this.wake();
  }

  ripple(x, z, a) {
    if (!calm.matches) this.waves.push({ x, z, a, t: performance.now() });
  }

  draw(look) {
    if (this.lost || (!this.gl && !this.flat)) return;
    const sweep = this.glint >= 0 ? Math.sin(this.glint * PI * 2) * 0.7 : 0;
    const l = [-0.42 + this.lightAt[0] * 0.75 + sweep, 0.92, -0.42 + this.lightAt[1] * 0.45 + sweep * 0.3];
    const n = 1 / Math.hypot(...l);
    const coins = this.coins.filter((c) => !c.hide).map((c) => Object.assign(c, { metal: look.metal, design: look.design, custom: look.custom }));
    if (this.gl) {
      try {
        this.pending = !this.gl.render({ vp: this.vp, cam: this.eye, light: l.map((v) => v * n), coins, colors: this.colors, ripples: this.ripples, span: this.span, turn: this.turn });
      } catch {
        this.pending = false;
        this.goFlat();
      }
    }
    if (!this.gl) this.drawFlat(coins, look);
  }

  // no WebGL: the same flight, drawn as plain discs
  drawFlat(coins, look) {
    const g = this.flat;
    const col = (c, k = 1) => `rgb(${c.map((v) => Math.round(clamp(v * k, 0, 1) * 255)).join(",")})`;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = col(this.colors.table);
    g.fillRect(0, 0, this.w, this.h);
    g.strokeStyle = col(this.colors.line);
    g.globalAlpha = 0.35;
    const [ox, oy] = this.project(0, 0, 0);
    for (let r = 30; r < this.w; r += 26) { g.beginPath(); g.ellipse(ox, oy, r, r * 0.9, 0, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    const names = look.design === "custom" ? look.custom : DESIGNS[look.design]?.sides || ["Heads", "Tails"];
    const metal = METALS[look.metal] || METALS.copper;
    for (const c of coins) {
      const [x, y] = this.project(...c.pos);
      const [ex] = this.project(c.pos[0] + 1, c.pos[1], c.pos[2]);
      const [sx, sy] = this.project(c.pos[0], 0, c.pos[2]);
      const r = ex - x;
      const ny = c.rot[4];
      const face = Math.max(0.06, Math.abs(ny) * 0.93);
      g.fillStyle = "rgba(0,0,0,.28)";
      g.beginPath(); g.ellipse(sx, sy + r * 0.08, r, r * 0.9 * face, 0, 0, 7); g.fill();
      g.fillStyle = col(metal.core, 0.6);
      g.beginPath(); g.ellipse(x, y + r * 0.07, r, r * face, 0, 0, 7); g.fill();
      g.fillStyle = col(metal.ring);
      g.beginPath(); g.ellipse(x, y, r, r * face, 0, 0, 7); g.fill();
      g.fillStyle = col(metal.core, 0.86);
      g.beginPath(); g.ellipse(x, y, r * 0.86, r * 0.86 * face, 0, 0, 7); g.fill();
      g.save();
      g.translate(x, y);
      g.scale(1, face);
      g.fillStyle = "#2a1610";
      g.textAlign = "center";
      g.textBaseline = "middle";
      const label = String(names[ny > 0 ? 0 : 1] || "").toUpperCase();
      g.font = `700 ${Math.min(r * 0.6, (r * 2.6) / Math.max(3, label.length))}px Khand, sans-serif`;
      g.fillText(label, 0, 0);
      g.restore();
    }
  }

  listen() {
    const el = this.canvas;
    let last = { t: 0, x: 0, y: 0 };
    const start = (e) => {
      if (e.button) return;
      sound.wake();
      const coin = this.busy ? -1 : this.hit(e.clientX, e.clientY);
      this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), coin, trail: [] };
      this.charge = 0;
      if (coin >= 0) {
        el.setPointerCapture?.(e.pointerId);
        buzz("press");
        let step = 0;
        this.press.timer = setInterval(() => {
          if (!this.press) return;
          const held = performance.now() - this.press.t - 180;
          this.charge = clamp(held / 1000, 0, 1);
          this.opts.onCharge?.(this.charge);
          if (this.charge > step + 0.12 && this.charge < 1) { step = this.charge; sound.charge(step); buzz("step"); }
        }, 32);
      } else {
        this.press.menu = setTimeout(() => {
          if (e.pointerType !== "mouse" && this.press) { this.end(); this.opts.onMenu?.(e.clientX, e.clientY); }
        }, 520);
      }
      this.wake();
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      this.lightTo = [clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)];
      if (this.press) {
        this.press.trail.push([performance.now(), e.clientX, e.clientY]);
        if (this.press.trail.length > 8) this.press.trail.shift();
        if (Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > 10) clearTimeout(this.press.menu);
      } else if (e.pointerType === "mouse") {
        const over = this.busy ? -1 : this.hit(e.clientX, e.clientY);
        if (over !== this.hover) {
          this.hover = over;
          el.classList.toggle("on-coin", over >= 0);
        }
      }
      this.wake();
    };
    const up = (e) => {
      const p = this.press;
      if (!p || p.id !== e.pointerId) return;
      const held = this.charge;
      this.end();
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      const dist = Math.hypot(dx, dy);
      if (p.coin < 0) {
        const now = performance.now();
        if (dist < 10 && now - last.t < 340 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30) {
          last.t = 0;
          this.opts.onAdd?.();
        } else if (dist < 10) last = { t: now, x: e.clientX, y: e.clientY };
        return;
      }
      if (this.busy) return;
      const only = this.coins.length > 1 && dist < 14 && held < 0.08 ? p.coin : undefined;
      if (dist < 14) return this.opts.onToss?.({ power: held > 0.02 ? 0.8 + held * 0.95 : 0.85, only });
      const t0 = p.trail[0]?.[0] ?? p.t;
      const speed = dist / Math.max(16, performance.now() - t0);
      const power = clamp(0.55 + speed * 0.42 + held * 0.4, 0.55, 1.75);
      if (dy < -20 && Math.abs(dy) > Math.abs(dx) * 0.8) this.opts.onToss?.({ power, style: "flip" });
      else if (Math.abs(dx) > 24) this.opts.onToss?.({ power, style: "spin" });
    };
    const cancel = () => this.end();
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("pointerleave", () => { this.hover = -1; this.lightTo = [0, 0]; el.classList.remove("on-coin"); this.wake(); });
    // a finger on a coin should toss it, not scroll the page
    el.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      if (e.touches.length === 1 && this.hit(t.clientX, t.clientY) >= 0) e.preventDefault();
    }, { passive: false });
    el.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.end();
      if (e.pointerType !== "touch") this.opts.onMenu?.(e.clientX, e.clientY);
    });
  }

  end() {
    if (this.press) {
      clearInterval(this.press.timer);
      clearTimeout(this.press.menu);
    }
    this.press = null;
    this.charge = 0;
    this.opts.onCharge?.(0);
    this.wake();
  }
}
