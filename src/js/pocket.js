// The pocket: choose the metal, the design, and how it is thrown.
import { state, set } from "./store.js";
import { METALS } from "./coin3d.js";
import { DESIGNS } from "./faces.js";
import { coinImg } from "./thumb.js";
import { $, $$, sheet, seg, esc, mini } from "./ui.js";
import { sound, buzz } from "./sound.js";

export function pocket(onChange) {
  const s = state.settings;
  const custom = () => [s.custom[0] || "Heads", s.custom[1] || "Tails"];
  const pic = (metal, design, side = "H") => coinImg({ metal, design, custom: custom(), side }) || mini(side);
  const pair = () => pic(s.metal, s.design, "H") + pic(s.metal, s.design, "T");
  sheet({
    title: "Your pocket",
    cls: "pocket-sheet",
    body: `<div class="pair" aria-hidden="true">${pair()}</div>
<div class="group"><h3>Metal</h3><div class="coin-row" data-of="metal" role="radiogroup" aria-label="Metal">${Object.entries(METALS).map(([k, m]) => `<button type="button" role="radio" data-v="${k}" aria-checked="${s.metal === k}">${pic(k, "sikka")}<span>${m.name}</span></button>`).join("")}</div></div>
<div class="group"><h3>Design</h3><div class="coin-row" data-of="design" role="radiogroup" aria-label="Design">${Object.entries(DESIGNS).map(([k, d]) => `<button type="button" role="radio" data-v="${k}" aria-checked="${s.design === k}">${pic(s.metal, k)}<span>${d.name}</span></button>`).join("")}</div><p class="note" id="design-note">${DESIGNS[s.design].note}</p>
<form class="own" ${s.design === "custom" ? "" : "hidden"}><label class="field"><span>Heads side</span><input class="input" name="a" maxlength="24" value="${esc(s.custom[0])}" placeholder="Me" autocomplete="off"></label><label class="field"><span>Tails side</span><input class="input" name="b" maxlength="24" value="${esc(s.custom[1])}" placeholder="You" autocomplete="off"></label><button class="btn wide">Strike it</button></form></div>
<div class="group"><h3>Usual throw</h3><div class="seg" data-style><button type="button" data-v="flip" aria-pressed="${s.style === "flip"}">Flip in the air</button><button type="button" data-v="spin" aria-pressed="${s.style === "spin"}">Spin on the table</button></div></div>`,
    onOpen(d) {
      const again = () => { $(".pair", d).innerHTML = pair(); onChange(); };
      seg($("[data-style]", d), (v) => set({ style: v }));
      $$(".coin-row", d).forEach((row) => row.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        $$("button", row).forEach((o) => o.setAttribute("aria-checked", o === b));
        set({ [row.dataset.of]: b.dataset.v });
        sound.clink(METALS[s.metal].pitch, 0.7);
        buzz("tap");
        const own = $(".own", d);
        own.hidden = state.settings.design !== "custom";
        $("#design-note", d).textContent = DESIGNS[state.settings.design].note;
        if (row.dataset.of === "metal") $$('[data-of="design"] button', d).forEach((o) => { const i = o.querySelector("img, svg"); i.outerHTML = pic(state.settings.metal, o.dataset.v); });
        if (!own.hidden && b.dataset.v === "custom") $("input", own).focus({ preventScroll: true });
        again();
      }));
      $(".own", d).addEventListener("submit", (e) => {
        e.preventDefault();
        const [a, b] = $$("input", e.target);
        const bad = [a, b].find((i) => !i.value.trim());
        [a, b].forEach((i) => i.setAttribute("aria-invalid", i === bad));
        if (bad) { bad.focus(); return sound.bad(); }
        set({ custom: [a.value.trim(), b.value.trim()] });
        a.blur();
        sound.strike();
        buzz("strike");
        const p = $(".pair", d);
        again();
        p.classList.remove("hit");
        void p.offsetWidth;
        p.classList.add("hit");
        const own = $('[data-v="custom"]', d);
        own.querySelector("img, svg").outerHTML = pic(s.metal, "custom");
      });
    },
  });
}
