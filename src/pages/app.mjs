import { icon, mini, faqHtml, faqLd } from "../layout.mjs";
import { faceSvg, sikkaSitting, sikkaAsleep, paw } from "../art.mjs";
import { SITE, DEV } from "../site.mjs";

const appLd = {
  "@type": "WebApplication", "@id": `${SITE.url}/#app`, name: SITE.name, url: `${SITE.url}/`, applicationCategory: "UtilitiesApplication", operatingSystem: "Any",
  browserRequirements: "Requires JavaScript", description: "Flip a coin online. Toss one coin or up to 100, decide between two options, play probability games and simulate a million tosses.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: { "@id": `${DEV.site}/#person` }, image: `${SITE.url}/og/home.jpg`, screenshot: `${SITE.url}/icons/shot-wide.jpg`,
  featureList: ["Fair coin toss using secure randomness", "Toss up to 100 coins at once", "Custom text on each side", "Best of three and best of five decisions", "Probability lab with up to 1,000,000 tosses", "Penney's game", "Works offline"],
  datePublished: "2025-01-01", dateModified: SITE.updated,
};

export const HOME_FAQ = [
  ["Is this coin flip fair?", "Yes. The result is one bit from your browser&rsquo;s cryptographic random generator, so heads and tails each have a 50% chance. The result is picked first, and the coin then flies to match it. How hard you throw changes nothing."],
  ["Can I flip more than one coin at once?", "Yes. Press + to add coins, up to 100 on the table. For thousands, use the <a href=\"/lab\">lab</a>, which tosses up to a million in one go."],
  ["Can I put my own words on the coin?", "Yes. Open the coin picker beside the Toss button, choose <em>Your words</em>, and type one for each side. For a one-off choice, the <a href=\"/decide\">Decide</a> page does the same thing faster."],
  ["Does it work offline?", "Yes. After your first visit the coin works with no connection. You can also install it from the More menu."],
  ["Are my tosses stored anywhere?", "Only in this browser, so your board is still there tomorrow. Nothing about them is sent to a server. You can clear them on the <a href=\"/board\">board</a> or in Settings."],
];

const home = {
  path: "/", script: "toss", stage: true, bodyClass: "p-toss", og: "home",
  title: "Flip a Coin Online: Heads or Tails | EasyFlipping",
  desc: "Flip a coin online with a properly struck 3D coin. Tap for heads or tails, toss up to 100 at once, or put your own words on it. Free, fair and works offline.",
  schema: [appLd, faqLd(HOME_FAQ)],
  body: `<section class="stage table" id="stage" aria-label="Coin table">
<div class="lede"><h1>Flip a coin</h1><p>Tap it. Or flick it, spin it, wind it up.</p></div>
<output class="call" id="call"><b></b><span></span></output>
<button type="button" class="tool full" id="full" aria-label="Full screen">${icon("full")}</button>
<div class="coach" id="coach" hidden data-face='${faceSvg("open")}' data-wink='${faceSvg("wink")}'></div>
<div class="dock">
<div class="dock-row">
<div class="stepper" role="group" aria-label="How many coins"><button type="button" id="less" aria-label="One coin fewer">${icon("minus")}</button><input id="count" inputmode="numeric" value="1" maxlength="3" aria-label="Number of coins, up to 100"><button type="button" id="add" aria-label="One more coin">${icon("plus")}</button></div>
<button type="button" class="press" id="toss"><span>Toss</span></button>
<button type="button" class="pocket" id="pocket" aria-label="Choose a coin" aria-haspopup="dialog">${mini("H")}<span>Copper</span></button>
</div>
<a class="strip" href="/board" aria-label="Open your board"><span class="n">${mini("H")}<b id="n-h">0</b></span><span class="holes" id="holes" aria-hidden="true">${"<i></i>".repeat(24)}</span><span class="n">${mini("T")}<b id="n-t">0</b></span></a>
</div>
</section>
<div class="wrap">
<section class="intro">
<div><h2>Heads is a head. Tails is a tail.</h2>
<p>This is a coin flip for the browser: press Toss and you get heads or tails, 50/50, chosen by the same kind of randomness that protects passwords. On one side is Sikka, a red panda. On the other is the rest of her. <em>Sikka</em> is Nepali for coin.</p>
<p>You can throw it four ways. Tap for an ordinary toss, flick upward for a high one, swipe sideways to spin it on its edge, or hold to wind it up. The throw is for you. The odds don&rsquo;t move.</p>
<button type="button" class="btn" data-learn>Show me the four throws</button></div>
<div class="intro-art">${sikkaSitting()}</div>
</section>
<section class="flight"><div class="flight-pin"><h2>What happens when you press Toss</h2>
<div class="flight-air" aria-hidden="true"><svg viewBox="0 0 1000 440" preserveAspectRatio="none"><path class="path" d="M100 372 C 290 -70, 710 -70, 900 372"/><path class="arc" pathLength="1" d="M100 372 C 290 -70, 710 -70, 900 372"/><path class="ground" d="M20 436 H980"/><ellipse class="dust" cx="900" cy="432" rx="70" ry="9" fill="none" stroke="var(--copper)" stroke-width="4"/></svg><div class="flyer">${mini("H")}${mini("T")}</div></div>
<ol><li><b>First, the answer</b>Your browser draws one random bit: heads or tails. It&rsquo;s settled before the coin moves.</li><li><b>Then, the flight</b>However hard you threw it, the coin is sent up on a path that ends on that answer.</li><li><b>Then, the landing</b>It comes down on the side that was drawn, and drops into your board.</li></ol></div></section>
<section>
<h2>One coin, four other uses</h2>
<ul class="folder-links">
<li><a href="/decide"><span class="well">${icon("decide")}</span><h3>Decide between two things</h3><p>Type both options and they get struck onto the coin. Best of one, three or five, with a gut check before the reveal.</p></a></li>
<li><a href="/play"><span class="well">${icon("play")}</span><h3>Play against Sikka</h3><p>Call five in a row, race her to a pattern of three, or work out which list of tosses is made up.</p></a></li>
<li><a href="/lab"><span class="well">${icon("lab")}</span><h3>Toss a million</h3><p>Watch the share of heads settle on 50%, and see how long the streaks get on the way.</p></a></li>
<li><a href="/board"><span class="well">${icon("board")}</span><h3>Keep every result</h3><p>Your tosses fill a collector&rsquo;s folder, fifty to a page, with a proof set of fifteen coins to earn.</p></a></li>
</ul>
</section>
<section class="fact">
<p class="fact-n">50.8%</p>
<div><h2>A real coin isn&rsquo;t quite even</h2><p>In 2023 a team led by Franti&scaron;ek Barto&scaron; recorded 350,757 hand tosses. Coins came down on the side they started from 50.8% of the time. A wobble in the air is to blame, just as Persi Diaconis and colleagues had predicted in 2007.</p><p>This coin has no starting side and no wobble. <a href="/blog/is-a-coin-flip-really-50-50">Read the whole story</a>.</p></div>
</section>
<section><h2>Questions people ask</h2>${faqHtml(HOME_FAQ)}<p><a href="/faq">All the questions</a></p></section>
</div>`,
};

const decide = {
  path: "/decide", script: "decide", stage: true, bodyClass: "p-decide", og: "decide", crumbs: [["Decide", "/decide"]],
  title: "Coin Flip Decision Maker: Two Options, One Coin | EasyFlipping",
  desc: "Can't choose between two options? Type both, strike them onto a coin and toss for it. Best of 1, 3 or 5, a gut check before the reveal, and reminders to sleep on it.",
  schema: [{ "@type": "HowTo", name: "How to decide between two options with a coin", step: ["Type your two options", "Pick best of one, three or five", "Toss the coin", "Before you look, notice which side you hope for", "Lift the paw and read the answer"].map((t, i) => ({ "@type": "HowToStep", position: i + 1, text: t })) }],
  body: `<div class="split">
<section class="stage table small" id="stage" aria-label="Your coin"><div class="paw" id="paw" aria-hidden="true">${paw()}</div><div class="series" id="series" aria-hidden="true"></div></section>
<section class="panel">
<h1>This or that?</h1>
<p class="sub">Type both. They get struck onto the coin.</p>
<form id="decide" novalidate>
<label class="field"><span>${mini("H")} Heads</span><input class="input" maxlength="40" placeholder="Go out" autocomplete="off" enterkeyhint="next"></label>
<button type="button" class="tool swap" id="swap" aria-label="Swap the two options">${icon("spin")}</button>
<label class="field"><span>${mini("T")} Tails</span><input class="input" maxlength="40" placeholder="Stay in" autocomplete="off" enterkeyhint="go"></label>
<div class="opts"><div class="seg" id="games" role="group" aria-label="How many tosses"><button type="button" data-v="1" aria-pressed="true">One toss</button><button type="button" data-v="3" aria-pressed="false">Best of 3</button><button type="button" data-v="5" aria-pressed="false">Best of 5</button></div>
<label class="row flat"><span>Gut check<small>Sikka covers the answer and asks what you were hoping for</small></span><input class="switch" id="gut" type="checkbox" role="switch" checked></label></div>
<button class="btn wide" id="go"><span>Toss for it</span></button>
<div class="chips quiet"><button type="button" class="chip" id="later">${icon("bell")}Sleep on it</button><button type="button" class="chip" id="send">${icon("share")}Send as a link</button></div>
</form>
<div class="verdict" id="verdict" aria-live="polite"></div>
<section class="parked" id="parked-box" hidden><h2>Sleeping on it</h2><ul id="parked"></ul></section>
</section></div>
<template id="nap">${sikkaAsleep()}</template>
<div class="wrap">
<section><h2>Stuck for a question?</h2><div class="chips">${["Momo|Pizza", "Go out|Stay in", "Call|Text", "You pay|I pay", "Tea|Coffee", "Gym|Nap", "Now|Tomorrow", "Keep it|Bin it"].map((p) => `<button type="button" class="chip" data-pair="${p}">${p.replace("|", " or ")}</button>`).join("")}</div></section>
<section class="prose"><h2>Why cover the coin?</h2>
<p>A coin is most useful in the second before you see it. While it is in the air you often notice you want one side to win. That small tug tells you more than the result does, and it is gone once you look.</p>
<p>So with <strong>gut check</strong> on, Sikka puts a paw over the coin and asks which side you were hoping for. Then she lifts it. If the two match, go. If they don&rsquo;t, you have learned which option you want, and you are free to ignore a coin.</p>
<h2>When a coin is the right tool</h2>
<ul><li>Both options are fine and you have already spent longer on the choice than it deserves.</li><li>Two people want different things and neither should win by arguing longer.</li><li>You need someone to go first.</li></ul>
<p>It is the wrong tool when one option can hurt somebody, costs money you don&rsquo;t have, or can&rsquo;t be undone. For those, press <strong>Sleep on it</strong>, or talk to a person.</p>
<p>There is research on this, too. <a href="/blog/how-to-decide-with-a-coin-flip">Read what happened when thousands of people let a coin choose</a>.</p></section>
</div>`,
};

const play = {
  path: "/play", script: "play", stage: true, bodyClass: "p-play", og: "play", crumbs: [["Play", "/play"]],
  title: "Coin Flip Games: Heads or Tails Streak, Penney's Game | EasyFlipping",
  desc: "Three free coin games. Call heads or tails and build a streak, race a red panda in Penney's game, and spot which list of coin tosses is fake.",
  schema: [{ "@type": "ItemList", name: "Coin games", itemListElement: ["Call it", "Race of threes (Penney's game)", "Spot the fake"].map((name, i) => ({ "@type": "ListItem", position: i + 1, name })) }],
  body: `<div class="wrap top-wrap">
<h1>Play the odds</h1>
<div class="seg games" id="games" role="tablist" aria-label="Games"><button type="button" role="tab" data-v="call" aria-selected="true" aria-controls="call">Call it</button><button type="button" role="tab" data-v="race" aria-selected="false" aria-controls="race" tabindex="-1">Race of threes</button><button type="button" role="tab" data-v="fake" aria-selected="false" aria-controls="fake" tabindex="-1">Spot the fake</button></div>
<section id="call" role="tabpanel" aria-label="Call it" class="game">
<div class="call-grid"><div class="stage table small" id="stage" aria-label="Coin"></div>
<div><div class="game-out" id="call-out" aria-live="polite"><h2>Heads or tails?</h2><p>Call it before it goes up. How many can you get in a row?</p></div>
<div class="two"><button type="button" class="btn" data-call="H">Heads</button><button type="button" class="btn green" data-call="T">Tails</button></div>
<div class="slot-row" id="call-now" aria-hidden="true"></div>
<dl class="nums"><div><dt>Best streak</dt><dd id="call-best">0</dd></div><div><dt>Right</dt><dd id="call-rate">-</dd></div><div><dt>Calls</dt><dd id="call-plays">0</dd></div></dl></div></div>
</section>
<section id="race" role="tabpanel" aria-label="Race of threes" class="game" hidden>
<div class="race-top"><div class="side-card"><h2>Your three</h2><div class="three" id="mine"><button type="button"></button><button type="button"></button><button type="button"></button></div><small>Press a coin to turn it over</small></div>
<div class="score"><b id="score-you">0</b><span>to</span><b id="score-sikka">0</b></div>
<div class="side-card"><h2>Sikka&rsquo;s three</h2><div class="three" id="hers"><i></i><i></i><i></i></div><small>She picks after you</small></div><div class="race-panda" aria-hidden="true">${faceSvg("open")}</div></div>
<div class="track" id="track" aria-hidden="true"></div>
<div class="game-out" id="race-out" aria-live="polite"><p>Pick a pattern of three tosses. Sikka picks hers. One coin is tossed until somebody&rsquo;s pattern turns up.</p></div>
<button type="button" class="btn" id="race-go">Start the race</button>
</section>
<section id="fake" role="tabpanel" aria-label="Spot the fake" class="game" hidden>
<div class="rows40"><button type="button" class="row-card" data-row="0"></button><button type="button" class="row-card" data-row="1"></button></div>
<div class="game-out" id="fake-out" aria-live="polite"></div><p class="note" id="fake-score"></p>
</section>
</div>
<div class="wrap prose">
<h2>How the three games work</h2>
<h3>Call it</h3><p>Say heads or tails, then the coin goes up. Each call is right half the time, so a streak of five comes along once in 32 tries. The proof set has a coin for it.</p>
<h3>Race of threes</h3><p>This is Penney&rsquo;s game, published by Walter Penney in 1969. You choose three results in order, such as heads, tails, heads. Sikka then chooses hers. It looks even. It isn&rsquo;t: whoever picks second can always find a pattern that beats yours at least two times in three. <a href="/blog/penneys-game">Here is the trick she uses</a>.</p>
<h3>Spot the fake</h3><p>Ask someone to invent forty coin tosses and they will switch sides too often and avoid long runs. One row is real. Look for the one that is trying too hard to look random.</p>
</div>`,
};

const N = [[100, "100"], [1000, "1,000"], [10000, "10,000"], [100000, "100,000"], [1000000, "1 million"]];
const lab = {
  path: "/lab", script: "lab", bodyClass: "p-lab", og: "lab", crumbs: [["Lab", "/lab"]],
  title: "Coin Flip Simulator: Toss 1,000 to 1,000,000 Coins | EasyFlipping",
  desc: "Simulate 100 to 1,000,000 coin flips in a moment. See the share of heads close in on 50%, the longest streak, and how likely any run of heads or tails is.",
  schema: [{ ...appLd, "@id": `${SITE.url}/lab#app`, name: "EasyFlipping coin flip simulator", url: `${SITE.url}/lab`, applicationCategory: "EducationalApplication" }],
  body: `<div class="wrap top-wrap">
<h1>Toss a million</h1><p class="sub">One toss tells you nothing. Here is what a lot of them look like.</p>
<div class="lab-bar"><div class="chips" role="group" aria-label="How many tosses">${N.map(([v, t]) => `<button type="button" class="chip" data-n="${v}" aria-pressed="${v === 1000}">${t}</button>`).join("")}</div><button type="button" class="btn" id="run">Toss again</button></div>
<dl class="nums big"><div><dt>${mini("H")} Heads</dt><dd id="l-h">-</dd></div><div><dt>${mini("T")} Tails</dt><dd id="l-t">-</dd></div><div><dt>Share of heads</dt><dd id="l-share">-</dd></div><div><dt>Longest run</dt><dd id="l-run">-</dd></div></dl>
<p class="story" id="l-story"></p>
<div class="lab-grid">
<figure class="plot"><figcaption><h2>Settling down</h2><p>Share of heads after each toss. The shaded funnel is where 95% of runs should be at that point.</p></figcaption><div class="path" id="path"><div class="c-tip" hidden></div></div><p class="axis">Tosses so far, each step ten times the last</p></figure>
<figure class="plot"><figcaption><h2>Runs you got</h2><p>How often one side came up that many times in a row. The upright mark is what chance predicts.</p></figcaption><table class="runs"><thead><tr><th scope="col">Length</th><th scope="col"><span class="hide">Chart</span></th><th scope="col">Seen</th><th scope="col">Expected</th></tr></thead><tbody id="runs"></tbody></table></figure>
</div>
<p><button type="button" class="chip" id="csv">${icon("save")}Save this run as CSV</button></p>
<section class="calc"><div><h2>How likely is a streak?</h2><p>Longer runs are more common than they feel. Set the sliders.</p></div>
<div><label class="field"><span>Tosses: <b id="s-n-out">100</b></span><input class="range" id="s-n" type="range" min="5" max="500" value="100" step="5"></label>
<label class="field"><span>Run length: <b id="s-k-out">6</b> or more</span><input class="range" id="s-k" type="range" min="2" max="15" value="6"></label>
<dl class="nums"><div><dt>Either side</dt><dd id="s-any">-</dd></div><div><dt>Heads only</dt><dd id="s-heads">-</dd></div></dl></div></section>
</div>
<div class="wrap prose">
<h2>What to look for</h2>
<p><strong>The share settles, the count doesn&rsquo;t.</strong> Press 100 a few times, then a million. The percentage closes in on 50, while the gap between heads and tails usually grows. Both are true at once: a gap of 700 is huge in 1,000 tosses and nothing in a million.</p>
<p><strong>Runs are normal.</strong> In 100 tosses there is an 81% chance of six or more in a row on one side. That catches most people out, and it is the reason the <a href="/blog/coin-streaks-and-the-gamblers-fallacy">gambler&rsquo;s fallacy</a> is so hard to shake.</p>
<p><strong>For teachers:</strong> the CSV button saves the running share for a spreadsheet, and there is <a href="/blog/coin-flip-classroom-activities">a page of classroom activities</a>.</p>
</div>`,
};

const board = {
  path: "/board", script: "board", bodyClass: "p-board", og: "board", crumbs: [["Board", "/board"]],
  title: "Your Coin Toss History, Streaks and Proof Set | EasyFlipping",
  desc: "Every coin you toss, kept in a collector's folder on your own device. Check your longest streak, export to CSV and earn a proof set of fifteen coins.",
  body: `<div class="wrap top-wrap">
<h1>Your board</h1><p class="sub">Every toss drops into a hole. It all stays in this browser.</p>
<dl class="nums big"><div><dt>${mini("H")} Heads</dt><dd id="b-h">0</dd></div><div><dt>${mini("T")} Tails</dt><dd id="b-t">0</dd></div><div><dt>Share of heads</dt><dd id="b-share">-</dd></div><div><dt>Longest run</dt><dd id="b-run">-</dd></div><div><dt>Running now</dt><dd id="b-now">-</dd></div></dl>
<div class="chips" role="group" aria-label="Show">${[["all", "All"], ["H", "Heads"], ["T", "Tails"], ["decide", "Decisions"], ["call", "Calls"]].map(([v, t]) => `<button type="button" class="chip" data-filter="${v}" aria-pressed="${v === "all"}">${v === "H" || v === "T" ? mini(v) : ""}${t}</button>`).join("")}</div>
<div class="folder" id="folder"><div class="spine" aria-hidden="true"></div><div class="holes50" id="holes"></div>
<div class="none" id="none" hidden>${sikkaAsleep()}<p id="none-text"></p><a class="btn" href="/">Toss one</a></div>
<div class="folder-foot"><button type="button" class="tool" id="older" aria-label="Older tosses">${icon("back")}</button><span id="page">Page 1</span><button type="button" class="tool" id="newer" aria-label="Newer tosses">${icon("next")}</button></div></div>
<div class="chips" id="tools"><button type="button" class="chip" id="csv">${icon("save")}Save as CSV</button><button type="button" class="chip" id="clear">${icon("trash")}Empty the board</button></div>
<section id="proof"><div class="head-row"><h2>Proof set</h2><p id="proof-n"></p></div><p class="sub">Fifteen coins you can&rsquo;t buy. Some take a minute. One needs luck of about 1 in 6,000.</p><ul class="proof" id="proof-set"></ul></section>
</div>`,
};

export default [home, decide, play, lab, board];
