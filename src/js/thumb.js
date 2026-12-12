// Still pictures of coins: for the pocket, the share card and the developer page.
import { Renderer } from "./coin3d.js";
import { state } from "./store.js";

let studio;
let dead = false;
const cache = new Map();

/** A data URL of one side of a coin, seen from straight above. null without WebGL. */
export function thumb({ metal, design, custom = ["", ""], side = "H", size = 176 }) {
  const key = [metal, design, design === "custom" ? custom.join("|") : "", side, size].join("~");
  if (cache.has(key)) return cache.get(key);
  if (dead) return null;
  try {
    if (!studio) {
      const canvas = document.createElement("canvas");
      studio = new Renderer(canvas);
    }
    studio.canvas.width = studio.canvas.height = size;
    const vp = new Float32Array([1, 0, 0, 0, 0, 0, -0.1, 0, 0, -1, 0, 0, 0, 0, 0, 1]);
    const rot = side === "H" ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const n = Math.hypot(0.4, 0.92, 0.45);
    studio.render({
      vp, cam: [0.4, 6, 1.6], light: [-0.4 / n, 0.92 / n, -0.45 / n], ripples: new Float32Array(16), span: 2, turn: 0,
      colors: { table: [0.5, 0.7, 0.63], line: [0.5, 0.7, 0.63], tint: [0, 0, 0], shadow: [0, 0, 0], vignette: 0 },
      coins: [{ pos: [0, 0, 0], rot: new Float32Array(rot), size: 1, metal, design, custom }],
    });
    const url = studio.canvas.toDataURL("image/png");
    cache.set(key, url);
    return url;
  } catch {
    dead = true;
    return null;
  }
}

export const coinImg = (opts, cls = "") => {
  const src = thumb(opts);
  return src ? `<img class="struck ${cls}" src="${src}" alt="" width="${opts.size || 176}" height="${opts.size || 176}">` : "";
};

/** A picture of a result, for sharing. */
export async function resultCard({ title, line, look, side }) {
  await document.fonts.load("700 40px Khand");
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const g = c.getContext("2d");
  const dark = document.documentElement.dataset.side === "tails";
  g.fillStyle = dark ? "#12372f" : "#b4d9cc";
  g.fillRect(0, 0, 1080, 1080);
  g.strokeStyle = dark ? "#2c6a5b" : "#7fb5a4";
  g.lineWidth = 2;
  for (let r = 60; r < 900; r += 34) for (const s of [0, Math.PI]) {
    g.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = (i / 180) * Math.PI;
      const k = r + 22 * Math.sin(a * 18 + s);
      g.lineTo(540 + k * Math.cos(a), 430 + k * Math.sin(a));
    }
    g.stroke();
  }
  const src = thumb({ ...look, side, size: 640 });
  if (src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    g.save();
    g.shadowColor = "#0008";
    g.shadowBlur = 50;
    g.shadowOffsetY = 26;
    g.beginPath();
    g.arc(540, 430, 304, 0, 7);
    g.fillStyle = "#444";
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    g.arc(540, 430, 306, 0, 7);
    g.clip();
    g.drawImage(img, 234, 124, 612, 612);
    g.restore();
  }
  g.fillStyle = dark ? "#e6f4ee" : "#132e28";
  g.textAlign = "center";
  let size = 170;
  do g.font = `700 ${(size -= 4)}px Khand, sans-serif`; while (g.measureText(title).width > 960 && size > 40);
  g.fillText(title, 540, 900);
  g.font = "600 36px Figtree, sans-serif";
  g.fillText(line, 540, 958, 960);
  g.font = "700 34px Khand, sans-serif";
  g.fillText(location.host, 540, 1030);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

export const lookNow = () => {
  const { metal, design, custom } = state.settings;
  return { metal, design: design === "custom" && !(custom[0] && custom[1]) ? "sikka" : design, custom };
};
