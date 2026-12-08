// Strikes a design into metal: draws the parts as a height map, softens it the
// way a die would, then turns it into surface normals for the shader.

import { relief } from "./relief.js";
import { HEAD, TAIL, SUN, MOON } from "./motif.js";

export const DESIGNS = {
  sikka: { name: "Sikka", sides: ["Head", "Tail"], note: "A red panda's head, and its tail" },
  words: { name: "Plain words", sides: ["Heads", "Tails"], note: "No arguing over which side is which" },
  sky: { name: "Sun and moon", sides: ["Sun", "Moon"], note: "Heads is the sun, tails is the moon" },
  yesno: { name: "Yes and no", sides: ["Yes", "No"], note: "For questions with two answers" },
  custom: { name: "Your words", sides: null, note: "Strike your own two sides" },
};

const grey = (v) => {
  const c = Math.round(v * 255);
  return `rgb(${c},${c},${c})`;
};

function arcText(g, text, radius, centre, size, below) {
  g.font = `700 ${size}px Khand, "Arial Narrow", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const gap = size * 0.16;
  const widths = [...text].map((ch) => g.measureText(ch).width + gap);
  const total = widths.reduce((a, b) => a + b, 0) / radius;
  let a = centre + (below ? total / 2 : -total / 2);
  [...text].forEach((ch, i) => {
    const half = widths[i] / radius / 2;
    a += below ? -half : half;
    g.save();
    g.translate(100 + radius * Math.sin(a), 100 - radius * Math.cos(a));
    g.rotate(below ? a + Math.PI : a);
    g.fillText(ch, 0, 0);
    g.restore();
    a += below ? -half : half;
  });
}

function wrap(text, lines) {
  const words = text.trim().split(/\s+/);
  let best = [text];
  let bestLen = Infinity;
  const walk = (i, acc) => {
    if (i === words.length) {
      const len = Math.max(...acc.map((l) => l.length));
      if (len < bestLen || (len === bestLen && acc.length < best.length)) {
        bestLen = len;
        best = acc.slice();
      }
      return;
    }
    if (acc.length) walk(i + 1, [...acc.slice(0, -1), `${acc.at(-1)} ${words[i]}`]);
    if (acc.length < lines) walk(i + 1, [...acc, words[i]]);
  };
  if (words.length < 9) walk(0, []);
  return best;
}

function bigText(g, text) {
  const label = text.toUpperCase();
  const lines = wrap(label, label.length > 14 ? 3 : 2);
  let size = lines.length === 1 ? 74 : lines.length === 2 ? 52 : 38;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const fit = () => {
    g.font = `700 ${size}px Khand, "Arial Narrow", sans-serif`;
    return lines.every((l, i) => {
      const y = (i - (lines.length - 1) / 2) * size * 0.86;
      const edge = Math.abs(y) + size * 0.36;
      return g.measureText(l).width / 2 < Math.sqrt(Math.max(0, 74 * 74 - edge * edge));
    });
  };
  while (size > 10 && !fit()) size -= 1;
  lines.forEach((l, i) => g.fillText(l, 100, 100 + (i - (lines.length - 1) / 2) * size * 0.86 + size * 0.05));
}

function draw(g, design, side, custom) {
  const fill = (d, v) => {
    g.fillStyle = grey(v);
    for (const p of [].concat(d)) g.fill(new Path2D(p));
  };
  const disc = (x, y, r, v) => {
    g.fillStyle = grey(v);
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  // field, rim, beads
  disc(100, 100, 100, 1);
  disc(100, 100, 91.5, 0.26);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    disc(100 + 87.2 * Math.cos(a), 100 + 87.2 * Math.sin(a), 2.1, 0.62);
  }

  const text = design === "custom" ? custom?.[side] : design === "words" ? ["Heads", "Tails"][side] : design === "yesno" ? ["Yes", "No"][side] : null;
  if (text) {
    g.fillStyle = grey(0.8);
    bigText(g, text);
    return;
  }

  g.save();
  g.translate(100, 101);
  g.scale(0.62, 0.62);
  g.translate(-100, -100);
  if (design === "sky") {
    if (side === 0) {
      fill(SUN.rays, 0.62);
      disc(...SUN.disc, 0.9);
      disc(86, 94, 4, 0.5);
      disc(114, 94, 4, 0.5);
      g.strokeStyle = grey(0.5);
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.arc(100, 100, 18, 0.5, 2.64);
      g.stroke();
    } else {
      fill(MOON.crescent, 0.84);
      fill(MOON.star, 0.7);
    }
  } else if (side === 0) {
    fill(HEAD.ears, 0.6);
    fill(HEAD.innerEars, 0.4);
    fill(HEAD.skull, 0.74);
    fill(HEAD.cheeks, 0.9);
    fill(HEAD.tears, 0.58);
    fill(HEAD.brows, 0.92);
    fill(HEAD.muzzle, 0.96);
    HEAD.eyes.forEach(([x, y, r]) => {
      disc(x, y, r + 2, 0.42);
      disc(x + 2, y - 2, r * 0.42, 0.8);
    });
    fill(HEAD.nose, 0.5);
    g.strokeStyle = grey(0.6);
    g.lineWidth = 4.5;
    g.lineCap = "round";
    g.stroke(new Path2D(HEAD.mouth));
  } else {
    const line = new Path2D(TAIL.line);
    g.lineCap = "round";
    g.lineWidth = TAIL.width + 5;
    g.strokeStyle = grey(0.5);
    g.stroke(line);
    g.lineWidth = TAIL.width;
    g.strokeStyle = grey(0.66);
    g.stroke(line);
    g.lineCap = "butt";
    g.setLineDash(TAIL.rings.split(" ").map(Number));
    g.lineDashOffset = TAIL.offset;
    g.strokeStyle = grey(0.95);
    g.stroke(line);
    g.setLineDash([]);
  }
  g.restore();
  g.fillStyle = grey(0.66);
  const top = design === "sky" ? ["SUN", "MOON"][side] : ["HEADS", "TAILS"][side];
  arcText(g, top, 74, 0, 17, false);
  arcText(g, "EASYFLIPPING", 75, Math.PI, 10.5, true);
}

function flat(design, side, custom, size) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  g.fillRect(0, 0, size, size);
  g.scale(size / 200, size / 200);
  draw(g, design, side, custom);
  const px = g.getImageData(0, 0, size, size).data;
  const raw = new Float32Array(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = px[i * 4] / 255;
  return raw;
}

export const strike = (design, side, custom, size = 512) => relief(flat(design, side, custom, size), size);

let press;
let jobs = 0;
const waiting = new Map();
/** The same, without holding up the page. */
export function strikeSoon(design, side, custom, size = 512) {
  const raw = flat(design, side, custom, size);
  if (press === undefined) {
    try {
      press = new Worker(new URL("relief.js", import.meta.url), { type: "module" });
      press.onmessage = ({ data }) => { waiting.get(data.id)?.ok(data.out); waiting.delete(data.id); };
      press.onerror = () => { press = null; for (const w of waiting.values()) w.ok(relief(w.raw, w.size)); waiting.clear(); };
    } catch { press = null; }
  }
  if (!press) return Promise.resolve(relief(raw, size));
  return new Promise((ok) => {
    waiting.set(++jobs, { ok, raw, size });
    press.postMessage({ id: jobs, raw, size });
  });
}
