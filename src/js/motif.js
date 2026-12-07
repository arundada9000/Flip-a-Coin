// The drawings on the coins, as path data on a 200 x 200 square.
// Both the SVG art (build time) and the relief striker (run time) use these.

const flipX = (d) => {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 ? n : String(200 - Number(n))));
};
const pair = (d) => [d, flipX(d)];

export const HEAD = {
  ears: pair("M36 84 C16 54 18 22 38 17 C60 12 88 34 96 54 Z"),
  innerEars: pair("M44 70 C32 50 32 34 43 31 C56 29 72 42 80 54 Z"),
  skull: "M100 42 C146 42 180 74 182 108 C183 128 170 143 152 151 C138 164 118 171 100 171 C82 171 62 164 48 151 C30 143 17 128 18 108 C20 74 54 42 100 42 Z",
  cheeks: pair("M20 104 C34 97 52 106 58 122 C64 137 59 151 50 152 C32 144 18 127 20 104 Z"),
  brows: pair("M54 86 C55 70 72 63 85 70 C88 79 74 89 57 93 Z"),
  tears: pair("M60 110 C55 126 60 146 74 159 C76 147 71 131 79 115 Z"),
  muzzle: "M100 112 C122 112 135 126 131 142 C127 158 114 166 100 166 C86 166 73 158 69 142 C65 126 78 112 100 112 Z",
  eyes: [[70, 103, 9.5], [130, 103, 9.5]],
  nose: "M87 119 C91 113 109 113 113 119 C113 128 105 133 100 133 C95 133 87 128 87 119 Z",
  mouth: "M100 133 L100 141 C96 149 87 149 83 144 M100 141 C104 149 113 149 117 144",
};

export const TAIL = {
  line: "M34 158 C74 186 150 180 162 122 C172 72 134 34 92 46 C72 52 64 68 70 84",
  width: 43,
  rings: "22 19",
  offset: -14,
};

export const SUN = {
  rays: Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const p = (r, o) => `${(100 + r * Math.cos(a + o)).toFixed(1)} ${(100 + r * Math.sin(a + o)).toFixed(1)}`;
    return `M${p(48, -0.15)} L${p(i % 2 ? 74 : 88, 0)} L${p(48, 0.15)} Z`;
  }),
  disc: [100, 100, 44],
};

export const MOON = {
  crescent: "M88 34 A66 66 0 1 0 166 122 A54 54 0 0 1 88 34 Z",
  star: "M144 38 L151 58 L172 58 L155 71 L161 91 L144 79 L127 91 L133 71 L116 58 L137 58 Z",
};
