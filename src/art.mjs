// All drawings on the site, as SVG strings. Built from the same paths that are struck on the coins.
import { HEAD, TAIL } from "./js/motif.js";

const C = { fur: "var(--sk-fur,#c65a30)", deep: "var(--sk-deep,#8f3717)", pale: "var(--sk-pale,#fbeee2)", dark: "var(--sk-dark,#2b1a16)" };
const paths = (list, fill) => [].concat(list).map((d) => `<path d="${d}" fill="${fill}"/>`).join("");

/** Sikka's face. eyes: open | shut | wide | wink */
export function face(eyes = "open") {
  const eye = ([x, y, r], i) => {
    if (eyes === "shut" || (eyes === "wink" && i)) return `<path d="M${x - 11} ${y} q11 11 22 0" fill="none" stroke="${C.dark}" stroke-width="5" stroke-linecap="round"/>`;
    const k = eyes === "wide" ? 1.25 : 1;
    return `<g class="sk-eye"><circle cx="${x}" cy="${y}" r="${r * k}" fill="${C.dark}"/><circle class="sk-glint" cx="${x + 3}" cy="${y - 3}" r="${3 * k}" fill="#fff"/></g>`;
  };
  return `<g class="sk-head"><g class="sk-ears">${paths(HEAD.ears, C.pale)}${paths(HEAD.innerEars, C.dark)}</g>${paths(HEAD.skull, C.fur)}${paths(HEAD.cheeks, C.pale)}${paths(HEAD.tears, C.deep)}${paths(HEAD.brows, C.pale)}${paths(HEAD.muzzle, C.pale)}${HEAD.eyes.map(eye).join("")}<path d="${HEAD.nose}" fill="${C.dark}"/><path d="${HEAD.mouth}" fill="none" stroke="${C.dark}" stroke-width="4" stroke-linecap="round"/></g>`;
}

export const tail = () => `<g class="sk-tail" fill="none"><path d="${TAIL.line}" stroke="${C.fur}" stroke-width="${TAIL.width}" stroke-linecap="round"/><path d="${TAIL.line}" stroke="${C.pale}" stroke-width="${TAIL.width}" stroke-dasharray="${TAIL.rings}" stroke-dashoffset="${TAIL.offset}"/></g>`;

export const faceSvg = (eyes, cls = "") => `<svg class="sikka ${cls}" viewBox="0 0 200 184" aria-hidden="true">${face(eyes)}</svg>`;
export const tailSvg = (cls = "") => `<svg class="sikka ${cls}" viewBox="4 10 192 192" aria-hidden="true">${tail()}</svg>`;

/** A flat coin. r is out of 100. */
export const coin = (inner, { rim = "var(--copper-hi)", field = "var(--copper)", r = 98 } = {}) =>
  `<circle cx="100" cy="100" r="${r}" fill="${rim}"/><circle cx="100" cy="100" r="${r - 9}" fill="${field}"/><circle cx="100" cy="100" r="${r - 14}" fill="none" stroke="${rim}" stroke-width="4" stroke-dasharray=".1 7.6" stroke-linecap="round"/>${inner}`;

const small = (inner, y = 100) => `<g transform="translate(100 ${y}) scale(.62) translate(-100 -100)">${inner}</g>`;

export function sikkaSitting({ eyes = "open", holding = true } = {}) {
  return `<svg class="sikka sikka-sit" viewBox="0 0 350 330" aria-hidden="true">
<ellipse cx="150" cy="312" rx="112" ry="13" fill="var(--shade)"/>
<g class="sk-sway" transform="translate(156 128)">${tail()}</g>
<path d="M92 190 C70 230 66 290 92 310 L208 310 C234 290 230 230 208 190 Z" fill="${C.fur}"/>
<path d="M112 196 C98 240 104 290 150 300 C196 290 202 240 188 196 Z" fill="${C.dark}"/>
<path d="M78 306 C70 286 96 276 116 288 C126 296 124 312 108 313 L92 313 C84 313 80 311 78 306 Z M222 306 C230 286 204 276 184 288 C174 296 176 312 192 313 L208 313 C216 313 220 311 222 306 Z" fill="${C.dark}"/>
${holding ? `<g class="sk-coin"><g transform="translate(108 206) scale(.42)">${coin(small(face("open")), { rim: "#f3b48c", field: "#d9774a" })}</g></g>` : ""}
<path class="sk-arm" d="M96 214 C86 236 92 258 112 262 C126 264 130 252 124 244 C116 236 114 226 116 214 Z M204 214 C214 236 208 258 188 262 C174 264 170 252 176 244 C184 236 186 226 184 214 Z" fill="${C.dark}" stroke="${C.fur}" stroke-width="3"/>
<g transform="translate(44 34) scale(1.06)">${face(eyes)}</g></svg>`;
}

/** Curled up and asleep, for quiet and empty places. */
export const sikkaAsleep = () => `<svg class="sikka sikka-nap" viewBox="0 0 320 210" aria-hidden="true">
<ellipse cx="160" cy="190" rx="136" ry="13" fill="var(--shade)"/>
<path class="sk-breath" d="M40 170 C30 100 100 62 170 66 C246 70 292 112 284 172 C282 188 262 192 160 192 C70 192 44 190 40 170 Z" fill="${C.fur}"/>
<g transform="translate(14 40) scale(.82)">${face("shut")}</g>
<g fill="none"><path d="M284 150 C300 190 220 196 176 186 C140 178 120 176 96 184" stroke="${C.fur}" stroke-width="34" stroke-linecap="round"/><path d="M284 150 C300 190 220 196 176 186 C140 178 120 176 96 184" stroke="${C.pale}" stroke-width="34" stroke-dasharray="18 16" stroke-dashoffset="-10"/></g>
<circle class="sk-bubble" cx="70" cy="146" r="13" fill="#cdeee6" opacity=".75"/>
<g class="sk-zz" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M214 40 h16 l-16 18 h16"/><path d="M246 14 h11 l-11 13 h11"/></g></svg>`;

/** Only the back of her, tail up: something got away. */
export const sikkaLeaving = () => `<svg class="sikka sikka-gone" viewBox="0 0 300 260" aria-hidden="true">
<ellipse cx="150" cy="244" rx="104" ry="11" fill="var(--shade)"/>
<g class="sk-dig" style="--to:105px;animation-delay:0s"><g transform="translate(132 118) scale(.18)">${coin(small(face("open")))}</g></g><g class="sk-dig" style="--to:-88px;animation-delay:0.8s"><g transform="translate(132 118) scale(.18)">${coin(small(face("open")))}</g></g><g class="sk-dig" style="--to:66px;animation-delay:1.6s"><g transform="translate(132 118) scale(.18)">${coin(small(face("open")))}</g></g>
<g class="sk-pot"><path d="M70 160 h160 l-14 78 c-2 6-6 8-12 8 H96 c-6 0-10-2-12-8 Z" fill="var(--patina)"/><path d="M62 146 h176 v20 H62 Z" fill="var(--patina-hi)"/>
<path d="M78 166 l10 72 M110 166 l4 74 M150 166 v76 M190 166 l-4 74 M222 166 l-10 72" stroke="var(--patina-hi)" stroke-width="4"/></g>
<g class="sk-sway" transform="translate(70 -22) scale(.9)">${tail()}</g></svg>`;

export const paw = () => `<svg class="sikka sikka-paw" viewBox="0 0 220 300" aria-hidden="true"><path d="M46 1100 L50 300 C44 200 34 160 30 120 C24 66 62 34 110 34 C158 34 196 66 190 120 C186 160 176 200 170 300 L176 1100 Z" fill="${C.dark}"/><path d="M48 80 C50 52 70 42 80 50 M88 62 C90 38 106 34 110 46 M130 62 C130 38 146 36 150 50 M172 80 C170 54 154 46 146 54" fill="none" stroke="${C.fur}" stroke-width="5" stroke-linecap="round"/><path d="M62 250 q48 18 96 0 M56 220 q54 20 108 0" stroke="${C.deep}" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;

const I = {
  toss: '<ellipse cx="12" cy="6.5" rx="5.2" ry="2.6" transform="rotate(-18 12 6.5)"/><path d="M12 12v3M8.6 12.4l.6 2M15.4 12.4l-.6 2"/><path d="M5 21c0-3 2.5-3.6 7-3.6s7 .6 7 3.6"/>',
  decide: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-3.4 4 3.4 6.4 0 9s3.4 5 0 9"/>',
  play: '<path d="M7.5 14.600c1-2 2.6-3.1 4.5-3.100s3.5 1.1 4.5 3.100c1.1 2.2-.2 4.7-2.3 4.7-1 0-1.4-.4-2.2-.4s-1.2.4-2.2.4c-2.1 0-3.4-2.5-2.3-4.700Z"/><ellipse cx="5.2" cy="10.6" rx="1.5" ry="2"/><ellipse cx="9.3" cy="6.8" rx="1.6" ry="2.2"/><ellipse cx="14.7" cy="6.8" rx="1.6" ry="2.2"/><ellipse cx="18.8" cy="10.6" rx="1.5" ry="2"/>',
  lab: '<path d="M3 12h18" stroke-dasharray="1.5 2.5"/><path d="M3 19c1-14 2.6-14 4-7s2.2 3.6 3.4 1 2-1.6 3-1 2.2.4 3 0 2.2-.2 4.6 0"/>',
  board: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><circle cx="8.7" cy="8.7" r="1.9"/><circle cx="15.3" cy="8.7" r="1.9"/><circle cx="8.7" cy="15.3" r="1.9"/><circle cx="15.3" cy="15.3" r="1.9" fill="currentColor"/>',
  help: '<path d="M8.5 9.200c0-2.2 1.5-3.7 3.6-3.700s3.5 1.4 3.5 3.200c0 2.6-3.4 2.6-3.4 5.3"/><path d="M12.2 18.200v.1"/>',
  blog: '<path d="M4 5.500c2.6-1 5.4-.8 8 .8 2.6-1.6 5.4-1.8 8-.8v13c-2.6-1-5.4-.8-8 .8-2.6-1.6-5.4-1.8-8-.8Z"/><path d="M12 6.300v13"/>',
  ask: '<path d="M4 6.500A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.500v7a2.5 2.5 0 0 1-2.5 2.500H11l-5 4v-4a2 2 0 0 1-2-2Z"/><path d="M8.5 10h7"/>',
  paw: '<path d="M4.6 8C2.7 5.6 3 3.4 4.7 3 6.5 2.7 8.4 4 9.3 5.500M19.4 8c1.9-2.4 1.6-4.6-.1-5-1.8-.3-3.7 1-4.6 2.5"/><path d="M12 5.300c4.6 0 8 3 8 6.7 0 5-4 8.7-8 8.700S4 17 4 12c0-3.7 3.4-6.7 8-6.700Z"/><path d="M9 11.500v.1M15 11.500v.1M10.8 15.200h2.4"/>',
  stamp: '<path d="M9.5 13.500c0-2-1.8-3-1.8-5.500a4.3 4.3 0 0 1 8.6 0c0 2.5-1.8 3.5-1.8 5.500Z"/><path d="M5 17.500c0-2.4 1.6-4 4-4h6c2.4 0 4 1.6 4 4ZM5 20.500h14"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.7 7.5-5.7"/>',
  sound: '<path d="M4 10v4h3l4.5 3.500v-11L7 10Z"/><path d="M15 9.200c1.3 1.7 1.3 3.9 0 5.600M17.6 6.800c2.7 3 2.7 7.4 0 10.4"/>',
  mute: '<path d="M4 10v4h3l4.5 3.500v-11L7 10Z"/><path d="m15.5 9.8 4.5 4.500M20 9.800l-4.5 4.5"/>',
  side: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.500a8.5 8.5 0 0 1 0 17Z" fill="currentColor"/>',
  more: '<ellipse cx="12" cy="6.5" rx="7.5" ry="2.8"/><path d="M4.5 6.500v5.300c0 1.6 3.4 2.8 7.5 2.800s7.5-1.2 7.5-2.800V6.5"/><path d="M4.5 11.800v5.300c0 1.6 3.4 2.8 7.5 2.800s7.5-1.2 7.5-2.800v-5.3"/>',
  close: '<path d="m6.5 6.5 11 11M17.5 6.500l-11 11"/>',
  next: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  up: '<path d="M12 19V5.500M6 11l6-6 6 6"/>',
  share: '<path d="M12 14.500V3.800M8 7.300l4-4 4 4"/><path d="M7 10.500H5.500v9h13v-9H17"/>',
  trash: '<path d="M4.5 6.500h15M9.5 6.500V4h5v2.500M6.5 6.500l.9 13h9.200l.9-13M10.3 10.500v5.500M13.7 10.500v5.5"/>',
  bell: '<path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2H5Z"/><path d="M10.3 20.500h3.4"/>',
  save: '<path d="M12 4v11M7.5 10.800l4.5 4.5 4.5-4.500M5 19.500h14"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 5.500v-1h-11v11h1"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  gear: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="8.8" stroke-dasharray="2.3 2.308" stroke-width="2.6"/>',
  coin: '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="5.6"/>',
  spin: '<ellipse cx="12" cy="12" rx="3" ry="8.5"/><path d="M4.5 14.500c-1.5-2.6 1-4.7 3-5.200M19.5 9.500c1.5 2.6-1 4.7-3 5.2"/>',
  undo: '<path d="M8.5 5 4.5 9l4 4"/><path d="M4.5 9H14a5 5 0 0 1 0 10H8"/>',
  check: '<path d="m5 12.5 4.5 4.500L19 7.5"/>',
  key: '<rect x="2.8" y="6" width="18.4" height="12" rx="2.5"/><path d="M6.5 9.800h.1M10 9.800h.1M13.7 9.800h.1M17.3 9.800h.1M8 14.200h8"/>',
  link: '<path d="M10 14a3.8 3.8 0 0 0 5.5.2l3-3a3.8 3.8 0 0 0-5.4-5.400l-1 1M14 10a3.8 3.8 0 0 0-5.5-.2l-3 3a3.8 3.8 0 0 0 5.4 5.400l1-1"/>',
  find: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
};
export const ICONS = Object.keys(I);

// so a line can be drawn from 0 to 1 whatever its real length
const inkable = (d) => d.replace(/<(path|circle|ellipse|rect)(?![^>]*stroke-dasharray) /g, '<$1 pathLength="1" ');
export function sprite() {
  const icons = Object.entries(I).map(([id, d]) => `<symbol id="${id}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${inkable(d)}</g></symbol>`).join("\n");
  const h = `<circle cx="16" cy="16" r="15.5" fill="var(--c-rim,#f0ac83)"/><circle cx="16" cy="16" r="13" fill="var(--c-field,#cf6a3d)"/><g transform="translate(16 16.3) scale(.098) translate(-100 -100)">${paths(HEAD.ears, "#5d2310")}${paths(HEAD.skull, "#5d2310")}${paths(HEAD.cheeks, "#f7cdb1")}${paths(HEAD.brows, "#f7cdb1")}${paths(HEAD.muzzle, "#f7cdb1")}<path d="${HEAD.nose}" fill="#5d2310"/></g>`;
  const t = `<circle cx="16" cy="16" r="15.5" fill="var(--t-rim,#9fd8c8)"/><circle cx="16" cy="16" r="13" fill="var(--t-field,#3c8c7c)"/><g transform="translate(16 16) scale(.105) translate(-100 -110)" fill="none"><path d="${TAIL.line}" stroke="#0f3a32" stroke-width="46" stroke-linecap="round"/><path d="${TAIL.line}" stroke="#bfe9dd" stroke-width="40" stroke-dasharray="26 24" stroke-dashoffset="-14"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${icons}\n<symbol id="h" viewBox="0 0 32 32">${h}</symbol>\n<symbol id="t" viewBox="0 0 32 32">${t}</symbol>\n</svg>\n`;
}

/** The mark: Sikka struck in copper. */
export const mark = ({ pad = 0, back = "" } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${200 + pad * 2} ${200 + pad * 2}">${back ? `<rect x="${-pad}" y="${-pad}" width="${200 + pad * 2}" height="${200 + pad * 2}" fill="${back}"/>` : ""}<circle cx="100" cy="100" r="99" fill="#f3b48c"/><circle cx="100" cy="100" r="88" fill="#cf6334"/><g transform="translate(100 98) scale(.78) translate(-100 -100)">${paths(HEAD.ears, "#4a1b0d")}${paths(HEAD.skull, "#4a1b0d")}${paths(HEAD.cheeks, "#fbe3d2")}${paths(HEAD.brows, "#fbe3d2")}${paths(HEAD.muzzle, "#fbe3d2")}${HEAD.eyes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbe3d2"/><circle cx="${x + 1}" cy="${y}" r="${r * 0.62}" fill="#4a1b0d"/>`).join("")}<path d="${HEAD.nose}" fill="#4a1b0d"/></g></svg>`;

export { C as COLORS, small };

/** Engine turning, one closed curve per ring. */
export const rose = (rings = 10) => `<svg class="rose" viewBox="-170 -170 340 340" aria-hidden="true">${Array.from({ length: rings }, (_, i) => {
  const r = 62 + i * 10;
  const d = Array.from({ length: 181 }, (_, k) => { const a = (k / 90) * Math.PI; const q = r + 9 * Math.sin(a * 18 + (i % 2) * Math.PI); return `${(q * Math.sin(a)).toFixed(1)} ${(-q * Math.cos(a)).toFixed(1)}`; }).join("L");
  return `<path pathLength="1" style="--i:${i}" d="M${d}Z"/>`;
}).join("")}</svg>`;
