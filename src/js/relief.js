// Turns a flat black-and-white drawing into a struck surface. Runs in a worker when it can.
function blur(src, size, radius) {
  if (radius < 1) return src;
  let a = src;
  let b = new Float32Array(src.length);
  const w = radius * 2 + 1;
  for (let pass = 0; pass < 4; pass++) {
    // each pass blurs rows and writes them out as columns
    for (let y = 0; y < size; y++) {
      const row = y * size;
      let sum = a[row] * (radius + 1);
      for (let i = 1; i <= radius; i++) sum += a[row + i];
      for (let x = 0; x < size; x++) {
        b[x * size + y] = sum / w;
        sum += a[row + Math.min(size - 1, x + radius + 1)] - a[row + Math.max(0, x - radius)];
      }
    }
    const t = a === src ? new Float32Array(src.length) : a;
    a = b;
    b = t;
  }
  return a;
}

/** RGBA bytes: normal x, normal y, height, and how deep in a recess the point sits. */
export function relief(raw, size) {
  const k = size / 512;
  const fine = blur(raw, size, Math.max(1, Math.round(1 * k)));
  const mid = blur(raw, size, Math.round(3 * k));
  const wide = blur(raw, size, Math.round(9 * k));
  const h = new Float32Array(raw.length);
  for (let i = 0; i < h.length; i++) h[i] = fine[i] * 0.42 + mid[i] * 0.36 + wide[i] * 0.22;
  const out = new Uint8Array(size * size * 4);
  const steep = 26 * k;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const dx = (h[y * size + Math.min(size - 1, x + 1)] - h[y * size + Math.max(0, x - 1)]) * steep;
      const dy = (h[Math.min(size - 1, y + 1) * size + x] - h[Math.max(0, y - 1) * size + x]) * steep;
      const n = 1 / Math.hypot(dx, dy, 1);
      out[i * 4] = (-dx * n * 0.5 + 0.5) * 255;
      out[i * 4 + 1] = (dy * n * 0.5 + 0.5) * 255;
      out[i * 4 + 2] = h[i] * 255;
      out[i * 4 + 3] = Math.max(0, Math.min(1, 0.5 + (wide[i] - fine[i]) * 1.6)) * 255;
    }
  }
  return out;
}

if (typeof document === "undefined" && typeof self !== "undefined" && self.postMessage) {
  self.onmessage = ({ data: { id, raw, size } }) => {
    const out = relief(raw, size);
    self.postMessage({ id, out }, [out.buffer]);
  };
}
