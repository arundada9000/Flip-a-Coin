// Reading pages: everything from the shell, plus small things that wake up only where they are used.
import "./shell.js";
import { $, $$, mini, say } from "./ui.js";
import { sound, buzz } from "./sound.js";
import { toss, chanceOfAnyRun, penneyAnswer, penneyChance, word } from "./chance.js";

/* a coin you can flip in the middle of an article */
$$("[data-widget='coin']").forEach((w) => {
  const b = $("button", w);
  const out = $("output", w);
  let turns = 0;
  let h = 0;
  let t = 0;
  b.addEventListener("click", () => {
    if (b.classList.contains("up")) return;
    const r = toss();
    turns += 6;
    if ((turns % 2 === 1) !== (r === "T")) turns++;
    b.style.setProperty("--turn", `${turns * 180}deg`);
    b.classList.add("up");
    sound.ping(1, 0.8, 0.8);
    buzz("launch");
    setTimeout(() => {
      b.classList.remove("up");
      r === "H" ? h++ : t++;
      sound.clink(1, 0.8);
      buzz("land");
      out.innerHTML = `<b>${word(r)}.</b> ${h} heads, ${t} tails so far.`;
      say(word(r));
    }, 900);
  });
});

/* streak odds */
$$("[data-widget='streak']").forEach((w) => {
  const [n, k] = $$("input", w);
  const go = () => {
    [n, k].forEach((r) => r.style.setProperty("--at", `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
    const p = chanceOfAnyRun(Number(n.value), Number(k.value));
    $("output", w).innerHTML = `A run of <b>${k.value}</b> or more somewhere in <b>${n.value}</b> tosses: <strong>${p > 0.999 && p < 1 ? "over 99.9" : p < 0.001 && p > 0 ? "under 0.1" : (p * 100).toFixed(1)}%</strong>`;
  };
  w.addEventListener("input", go);
  go();
});

/* Penney's game: press the three coins, see the answer */
$$("[data-widget='penney']").forEach((w) => {
  let pick = "HHH";
  const all = $$("button", w);
  const go = () => {
    all.forEach((b, i) => { b.innerHTML = mini(pick[i]); b.setAttribute("aria-label", `Coin ${i + 1}: ${word(pick[i])}`); });
    const a = penneyAnswer(pick);
    $("output", w).innerHTML = `<span class="ans">${[...a].map((x) => mini(x)).join("")}</span><span>beats it <strong>${(penneyChance(pick, a) * 100).toFixed(1)}%</strong> of the time</span>`;
  };
  all.forEach((b, i) => b.addEventListener("click", () => { pick = [...pick].map((x, j) => (i === j ? (x === "H" ? "T" : "H") : x)).join(""); sound.clink(1, 0.5); go(); }));
  go();
});

/* blog filter and search */
const list = $("#posts");
if (list) {
  let tag = "all";
  const find = $("#find");
  const cards = $$("li", list);
  const go = () => {
    const q = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach((c) => {
      const ok = (tag === "all" || c.dataset.tag === tag) && q.every((x) => c.dataset.text.includes(x));
      c.hidden = !ok;
      if (ok) n++;
    });
    $("#no-posts").hidden = n > 0;
    $("#no-posts b").textContent = find.value.trim();
  };
  $$("[data-tag-pick]").forEach((b) => b.addEventListener("click", () => {
    tag = b.dataset.tagPick;
    $$("[data-tag-pick]").forEach((o) => o.setAttribute("aria-pressed", o === b));
    sound.tick();
    document.startViewTransition ? document.startViewTransition(go) : go();
  }));
  find.addEventListener("input", go);
  $("#clear-find").addEventListener("click", () => { find.value = ""; tag = "all"; $$("[data-tag-pick]").forEach((o) => o.setAttribute("aria-pressed", o.dataset.tagPick === "all")); go(); find.focus(); });
}

/* a full struck coin, where a page asks for one */
const box = $("[data-stage]");
if (box) {
  const [{ Stage }, { state }, { onSide }] = await Promise.all([import("./stage.js"), import("./store.js"), import("./shell.js")]);
  const kind = box.dataset.stage;
  const custom = (box.dataset.sides || "|").split("|");
  let side = "H";
  const stage = new Stage(box, {
    look: () => ({ metal: box.dataset.metal || state.settings.metal, design: custom[0] ? "custom" : "sikka", custom, style: "flip", pace: state.settings.pace }),
    count: 1, zoom: 1.12, inset: () => ({ top: 0, bottom: 0 }),
    onToss: async (o) => {
      // on the developer page the coin always turns over: it is a card, not a decision
      const next = kind === "turn" ? (side === "H" ? "T" : "H") : undefined;
      const r = await stage.toss({ power: 0.8, ...o, results: next && [next] });
      if (!r) return;
      side = r;
      $$("[data-face]").forEach((f) => (f.hidden = f.dataset.face !== r));
      if (kind === "lost") $("#lost-out").textContent = r === "H" ? "Heads. Back to the start, then." : "Tails. Try the blog instead.";
      if (kind === "lost") $("#lost-go").href = r === "H" ? "/" : "/blog/";
    },
  });
  onSide(() => stage.paint());
  $("[data-flip]")?.addEventListener("click", () => stage.opts.onToss({}));
}

/* contact: build the mail, never send anything ourselves */
const mail = $("#mail");
mail?.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("textarea", mail);
  if (!text.value.trim()) { text.setAttribute("aria-invalid", "true"); text.focus(); return sound.bad(); }
  const about = $("[name=about]:checked", mail).value;
  location.href = `mailto:arunneupane0000@gmail.com?subject=${encodeURIComponent(`EasyFlipping: ${about}`)}&body=${encodeURIComponent(text.value.trim())}`;
});
$("textarea", mail || document.createElement("i"))?.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));

/* offline page: go back as soon as there is a signal */
if ($("[data-offline]")) addEventListener("online", () => location.reload());
