import { icon, mini, crumbsHtml, faqHtml, faqLd, personLd, plain, esc } from "../layout.mjs";
import { faceSvg, tailSvg, sikkaSitting, sikkaAsleep, sikkaLeaving, coin, small, face, rose } from "../art.mjs";
import { SITE, DEV } from "../site.mjs";
import { POSTS, postArt } from "../posts/index.mjs";
import { HOME_FAQ } from "./app.mjs";

const top = (crumb, h1, sub = "") => `<div class="wrap page-top">${crumbsHtml(crumb)}<h1>${h1}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>`;
const etch = `<div class="etch" aria-hidden="true"><div class="etch-in">${rose()}<div class="flyer">${mini("H")}${mini("T")}</div></div></div>`;
const mins = (p) => Math.max(2, Math.round(plain(p.body).split(" ").length / 200));
const nice = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const card = (p) => `<li data-tag="${p.tag}" data-text="${esc(plain(`${p.title} ${p.desc} ${p.tag}`).toLowerCase())}"><a class="flip" href="/blog/${p.slug}"><span class="well">${postArt(p)}</span><small>${p.tag}, ${mins(p)} min</small><h3>${p.title}</h3></a></li>`;
const newest = [...POSTS].reverse();
const tags = [...new Set(newest.map((p) => p.tag))];

const blog = {
  path: "/blog/", og: "blog", bodyClass: "p-blog", crumbs: [["Blog", "/blog/"]],
  title: "The Flip Side: Coin Tosses, Chance and Decisions | EasyFlipping",
  desc: "Short, sourced articles about coin flips: whether they are really 50/50, how to decide with one, Penney's game, streaks, famous tosses and how to use EasyFlipping.",
  schema: [{ "@type": "Blog", name: "The Flip Side", url: `${SITE.url}/blog/`, blogPost: newest.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE.url}/blog/${p.slug}`, datePublished: p.date })) }],
  body: `${top([["Blog", "/blog/"]], "The Flip Side", "Short pieces about coins, chance and making up your mind. Every claim has its source at the bottom.")}
<div class="wrap"><div class="blog-bar"><div class="chips" role="group" aria-label="Topic"><button type="button" class="chip" data-tag-pick="all" aria-pressed="true">All</button>${tags.map((t) => `<button type="button" class="chip" data-tag-pick="${t}" aria-pressed="false">${t}</button>`).join("")}</div><label class="find">${icon("find")}<input class="input" type="search" id="find" placeholder="Search the articles" aria-label="Search the articles"></label></div>
<ul class="posts" id="posts">${newest.map(card).join("")}</ul>
<div class="blank" id="no-posts" hidden>${sikkaLeaving()}<h2>Nothing about &ldquo;<b></b>&rdquo;</h2><button type="button" class="btn" id="clear-find">Show everything</button></div></div>`,
};

const posts = POSTS.map((p, i) => {
  const next = POSTS[(i + 1) % POSTS.length];
  const third = POSTS[(i + 4) % POSTS.length];
  const crumbs = [["Blog", "/blog/"], [p.title, `/blog/${p.slug}`]];
  return {
    path: `/blog/${p.slug}`, og: `blog-${p.slug}`, bodyClass: "p-post", crumbs, type: "article", published: p.date, modified: p.date,
    title: `${p.title} | EasyFlipping`, ogTitle: p.title, desc: p.desc, post: p,
    schema: [{ "@type": "BlogPosting", headline: p.title, description: p.desc, abstract: plain(p.short), datePublished: p.date, dateModified: p.date, author: { "@id": personLd["@id"] }, publisher: { "@id": personLd["@id"] }, image: `${SITE.url}/og/blog-${p.slug}.jpg`, mainEntityOfPage: `${SITE.url}/blog/${p.slug}`, articleSection: p.tag, wordCount: plain(p.body).split(" ").length, inLanguage: "en" }],
    body: `<article class="post"><header class="wrap page-top"><div class="post-head"><div>${crumbsHtml(crumbs)}<h1>${p.title}</h1><p class="by">By <a href="/developer" rel="author">Arun Neupane</a>, <time datetime="${p.date}">${nice(p.date)}</time>. ${mins(p)} minute read.</p></div><div class="well post-well">${postArt(p)}</div></div></header>
<div class="wrap read"><div class="prose post-body"><p class="short"><strong>The short answer.</strong> ${p.short}</p>${p.body}
<div class="post-end"><button type="button" class="chip" data-do="share">${icon("share")}Share this</button><a class="chip" href="/">${icon("toss")}Toss a coin</a></div></div>${etch}</div></article>
<section class="wrap more-posts"><h2>Turn it over</h2><ul class="posts">${[next, third].map(card).join("")}</ul></section>`,
  };
});

const row = (k, t) => `<tr><th scope="row">${k}</th><td>${t}</td></tr>`;
const help = {
  path: "/help", og: "help", crumbs: [["Help", "/help"]],
  title: "How to Use EasyFlipping: Gestures, Keys and Features",
  desc: "How to toss, spin and wind up the coin, use your own words, decide between two options, play the games, run the lab, read your board, set reminders and install the app.",
  schema: [{ "@type": "TechArticle", headline: "How to use EasyFlipping", author: { "@id": personLd["@id"] }, dateModified: SITE.updated }],
  body: `${top([["Help", "/help"]], "How to use it", "Everything the coin does, in the order you&rsquo;ll need it.")}
<div class="wrap help"><nav class="toc" aria-label="On this page"><h2>On this page</h2>${[["throw", "Throwing"], ["pocket", "Choosing a coin"], ["many", "More than one coin"], ["decide", "Deciding"], ["games", "Games"], ["lab", "The lab"], ["board", "The board"], ["keys", "Keyboard"], ["install", "Installing"], ["fix", "If something&rsquo;s wrong"]].map(([i, t]) => `<a href="#${i}">${t}</a>`).join("")}</nav>
<div class="prose">
<h2 id="throw">Throwing</h2><div class="throws">${[["Tap", "A normal toss", "t-tap"], ["Flick up", "Harder flick, higher toss", "t-up"], ["Swipe sideways", "Spins on its edge", "t-spin"], ["Hold, let go", "Winds up, then launches", "t-hold"]].map(([a, b, c]) => `<div class="throw ${c}"><div class="well">${mini("H")}<i class="finger"></i></div><b>${a}</b><span>${b}</span></div>`).join("")}</div>
<p>The Toss button does the same, and you can hold that too. The throw never changes the odds. <a href="/#learn">Practise all four on the real coin</a>.</p>
<p>On a phone you can also shake to toss. Turn it on in Settings, under Feel.</p>
<h2 id="pocket">Choosing a coin</h2><p>Press the coin beside the Toss button. Choose a metal, then a design. Pick <strong>Your words</strong> to strike your own text on each side, up to 24 letters. The same sheet sets whether Toss flips the coin or spins it.</p>
<h2 id="many">More than one coin</h2><p>Press + and -, type a number, or double-tap an empty part of the table. The table holds 100. Tap one coin to toss only that one. The big button tosses them all.</p>
<h2 id="decide">Deciding</h2><ol><li>Open <a href="/decide">Decide</a> and type two options. They get struck onto the coin.</li><li>Choose one toss, best of 3, or best of 5.</li><li>Leave <strong>Gut check</strong> on if you want Sikka to cover the answer and ask which one you were hoping for.</li><li>Toss.</li></ol>
<p><strong>Sleep on it</strong> saves the question for later. When the time comes, EasyFlipping brings it up the next time it&rsquo;s open and puts a number on the Decide tab. A website can&rsquo;t wake your phone by itself, so there is also a button that adds the reminder to your calendar. Swipe a saved question left to remove it.</p>
<p><strong>Send as a link</strong> gives you a link with both options in it. The options sit after the # sign, which browsers don&rsquo;t send to websites.</p>
<h2 id="games">Games</h2><p><strong>Call it:</strong> say heads or tails, then watch. <strong>Race of threes:</strong> pick a pattern and try to see it before Sikka sees hers. <strong>Spot the fake:</strong> find the invented list. All on the <a href="/play">Play</a> page.</p>
<h2 id="lab">The lab</h2><p>Choose how many coins to toss, up to a million. Move your pointer along the line to read any point. The streak calculator underneath tells you how likely a run of any length is. <strong>Save this run as CSV</strong> opens in Excel or Google Sheets.</p>
<h2 id="board">The board</h2><p>Each hole is one coin. Swipe the folder or use the arrows to turn pages. Press a coin to see when it was tossed. Hold it, or right-click, to take it out. If you take out the wrong one, press Undo or Z. The filters show only heads, tails, decisions or calls.</p><p>The proof set under the board has fifteen coins that you earn as you go.</p>
<h2 id="keys">Keyboard</h2><table><tbody>${[["Space", "Toss"], ["S", "Spin"], ["+ and -", "Add or remove a coin"], ["C", "Choose a coin"], ["H and T", "Call heads or tails, on the Play page"], ["1 to 5", "Toss, Decide, Play, Lab, Board"], ["N", "Turn the site over, light or dark"], ["M", "Sound on or off"], ["F", "Full screen"], ["Left and right", "Turn the pages of your board"], ["Z", "Undo a removal on the board"], ["?", "Show this list"], ["Esc", "Close what&rsquo;s open"]].map(([k, t]) => row(`<kbd>${k}</kbd>`, t)).join("")}</tbody></table>
<p>Right-click opens our own menu. Hold Shift and right-click to get your browser&rsquo;s.</p>
<h2 id="install">Installing</h2><p>EasyFlipping installs from the browser, with no app store. On Android and on a computer, use <strong>Install the app</strong> in the More menu. On an iPhone, tap Share in Safari and choose Add to Home Screen.</p><button type="button" class="btn" data-do="install">Install the app</button>
<h2 id="fix">If something&rsquo;s wrong</h2><ul><li><strong>No sound:</strong> check the speaker button at the top, then the phone&rsquo;s silent switch. Browsers keep quiet until your first tap.</li><li><strong>No vibration:</strong> iPhones don&rsquo;t let websites vibrate.</li><li><strong>The coin looks flat:</strong> your browser has 3D graphics turned off, so you are seeing a simpler drawing. The results are just as fair.</li><li><strong>The coin barely moves:</strong> your device asks for less motion, and we listen.</li><li><strong>Your board is empty:</strong> private windows and &ldquo;clear browsing data&rdquo; wipe it. Save a CSV if you want to keep it.</li></ul>
<p>Still stuck? <a href="/contact">Write to Arun</a>.</p>
</div></div>`,
};

const FAQ = [
  ...HOME_FAQ,
  ["Does flicking harder change the result?", "No. The result is chosen before the coin leaves the table. The throw decides how high it goes and how long you wait."],
  ["Can a coin land on its edge here?", "Yes, about once in 6,000 single tosses, which is the figure physicists estimated for a US nickel. It counts as neither side, so you toss again. <a href=\"/blog/can-a-coin-land-on-its-edge\">More on that</a>."],
  ["Is a real coin toss 50/50?", "Very nearly. In a study of 350,757 tosses, coins landed on the side they started from 50.8% of the time. If nobody knows the starting side, heads and tails are equally likely. <a href=\"/blog/is-a-coin-flip-really-50-50\">Here is the study</a>."],
  ["What are the odds of getting heads 10 times in a row?", "1 in 1,024 for any particular ten tosses. Over a longer session it gets much more likely. The <a href=\"/lab\">lab</a> has a calculator for it."],
  ["Can I use it for a raffle, a bet or a match?", "For friendly decisions, yes. For anything with money or legal weight, use a method that everyone involved can check. The result is fair, but someone in another room can&rsquo;t verify that you tossed only once."],
  ["Will it remind me about a decision?", "It brings the question up the next time EasyFlipping is open. For an alarm that rings on its own, use the Add to calendar button."],
  ["Who is Sikka?", "The red panda on the coin. <em>Sikka</em> is Nepali for coin, and red pandas live in the hills of Nepal. Her head is heads and her tail is tails."],
  ["Is it free? Are there ads?", "It&rsquo;s free. The home page may show Google ads, which help pay for it. The <a href=\"/privacy\">privacy page</a> explains what that involves."],
  ["Who made it?", "<a href=\"/developer\">Arun Neupane</a>, a frontend developer and UI/UX designer in Kathmandu, Nepal."],
];
const faq = {
  path: "/faq", og: "faq", crumbs: [["Questions", "/faq"]],
  title: "Coin Flip Questions and Answers | EasyFlipping", desc: "Is the coin fair? Does flicking harder matter? What are the odds of ten heads in a row? Can it land on its edge? Straight answers about EasyFlipping and coin tosses.",
  schema: [faqLd(FAQ)],
  body: `${top([["Questions", "/faq"]], "Questions")}<div class="wrap two-col"><div>${faqHtml(FAQ)}</div><aside class="ask-side">${sikkaSitting({ eyes: "wide" })}<p>Not here? <a href="/contact">Ask Arun</a>.</p></aside></div>`,
};

const about = {
  path: "/about", og: "about", crumbs: [["About", "/about"]],
  title: "About EasyFlipping and Sikka the Red Panda", desc: "Why a coin toss website has a red panda on it, how the coin is drawn and struck, how the results are chosen, and who made it.",
  schema: [{ "@type": "AboutPage", name: "About EasyFlipping", url: `${SITE.url}/about`, about: { "@id": `${SITE.url}/#app` } }],
  body: `${top([["About", "/about"]], "A coin with a head and a tail")}
<div class="wrap about"><div class="prose"><p class="lead">Most coins have a head on one side and then, for some reason, a building. We thought the other side should have a tail.</p>
<h2>Sikka</h2><p>So the coin has a red panda on it. Red pandas live in the forests of the eastern Himalaya, Nepal included, and have the best tail of any animal that fits on a coin: thick, ringed and slightly too big. They are also endangered, with numbers still falling. If you like Sikka, the <a href="https://redpandanetwork.org" target="_blank" rel="noopener">Red Panda Network</a> looks after her relatives. We have no connection with them.</p>
<p>Her name is the Nepali word for coin.</p></div>
<div class="about-art">${faceSvg("wink")}${tailSvg()}</div></div>
<div class="wrap prose"><h2>Struck, not drawn</h2><p>The coin isn&rsquo;t a picture. When you open the page, the design is pressed into a height map, the way a die presses into a blank, and your graphics chip lights it from there. That&rsquo;s why the shine slides around the relief, and why any words you type come out in metal too.</p>
<p>The green on the table is verdigris, the colour copper turns as it ages. The lines are modelled on engine turning, the cut patterns on old watch dials and banknotes. The sounds are made live from the uneven overtones of a ringing disc. There are no recordings.</p>
<h2>How a toss is chosen</h2><p>Your browser has a cryptographic random generator, built for making keys. We take one bit from it: heads or tails. Only then does the coin take off, and its flight is worked out so that it ends on that answer. Same odds every time, whatever you do with your thumb.</p>
<h2>What we don&rsquo;t do</h2><ul><li>No accounts.</li><li>No copy of your tosses anywhere but your own device.</li><li>No paid coins. The proof set can only be earned.</li></ul>
<h2>Who made it</h2><p>EasyFlipping is designed and built by <a href="/developer">Arun Neupane</a> in Kathmandu, Nepal. The first version was a plain gold disc. This is the second. <a href="/changelog">See what changed</a>.</p></div>`,
};

const WORK = [
  ["Grooma", "Booking and shop software for barbers in Nepal, in English and Nepali. Co-founder, frontend and design.", "https://groomabooking.online", "2026", "G"],
  ["YourSarathi", "Preparation for Loksewa and licence exams, with one app per exam. Co-founder, frontend and design.", "https://yoursarathi.app", "2026", "YS"],
  ["Sajilo Sahayata", "Disaster reporting that keeps working offline and falls back to SMS where there is no data.", "https://deer-hack-sajilo-sahayata.vercel.app", "2025", "SS"],
  ["Easy Sorting", "Sorting algorithms you can watch, instead of pseudocode you have to imagine.", "https://easysorting.netlify.app", "2024", "So"],
  ["EasyStack", "The stack data structure, taught with rings on a peg.", "https://easystack.netlify.app", "2024", "St"],
  ["SajiloQR", "Makes and scans QR codes.", "https://sajiloqr.vercel.app", "2024", "QR"],
];
const developer = {
  path: "/developer", og: "developer", stage: true, crumbs: [["Developer", "/developer"]], bodyClass: "p-dev",
  title: "Arun Neupane, the Developer Behind EasyFlipping", desc: "Arun Neupane (arundada9000) is a frontend developer and UI/UX designer in Kathmandu, Nepal, co-founder of Grooma and YourSarathi, and the maker of EasyFlipping.",
  schema: [{ "@type": "ProfilePage", url: `${SITE.url}/developer`, mainEntity: { "@id": personLd["@id"] } }],
  body: `<div class="wrap page-top">${crumbsHtml([["Developer", "/developer"]])}</div>
<div class="wrap slab-wrap"><div class="slab"><div class="slab-label"><div><h1>Arun Neupane</h1><p>Frontend developer and UI/UX designer</p></div><dl><div><dt>Mint</dt><dd>Kathmandu, Nepal</dd></div><div><dt>First strike</dt><dd>2023</dd></div><div><dt>Mint mark</dt><dd>arundada9000</dd></div></dl></div>
<div class="slab-well table" data-stage="turn" data-sides="Arun Neupane|Say hello" data-metal="copper"></div>
<div class="slab-foot"><button type="button" class="chip" data-flip>${icon("undo")}Turn it over</button>
<p data-face="H">Self-taught. Opened a first HTML course in 2023 and has been pushing commits past midnight since.</p><p data-face="T" hidden>Open to work, freelancing and collaboration. <a href="mailto:${DEV.email}">${DEV.email}</a></p></div></div>
<div class="slab-side prose"><p class="lead">On old coins, the person in charge of the mint left a small mark of their own near the rim. That person was called the moneyer. This page is that mark.</p>
<p>Arun is from Butwal and now lives in Kirtipur, Kathmandu. Arun co-founded <a href="https://groomabooking.online" target="_blank" rel="noopener">Grooma</a> and <a href="https://yoursarathi.app" target="_blank" rel="noopener">YourSarathi</a> and does the frontend and the design for both. There&rsquo;s a degree in computer science and IT in there, plus time spent teaching React and Git to other beginners.</p>
<blockquote>I like to code till I don&rsquo;t like to code. (It never happens.)</blockquote>
<a class="btn" href="${DEV.site}" target="_blank" rel="noopener me">Visit arundada9000.vercel.app</a></div></div>
<section class="wrap dev-sec"><h2>The type set</h2><p class="sub">Other pieces from the same mint.</p><ul class="works">${WORK.map(([n, d, u, y, m]) => `<li><a class="flip" href="${u}" target="_blank" rel="noopener"><span class="well"><svg viewBox="0 0 200 200" aria-hidden="true">${coin(`<text x="100" y="128" text-anchor="middle" font-family="Khand,sans-serif" font-weight="700" font-size="84" fill="#4a1b0d">${m}</text>`)}</svg></span><small>${y}</small><h3>${n}</h3><p>${d}</p></a></li>`).join("")}</ul></section>
<section class="wrap dev-sec"><h2>Dates on the rim</h2><ol class="dates">${[["2023", "Opened a first HTML course. Built small things until they stopped falling over."], ["2024", "Algorithm visualisers, converters and QR tools. Won CodeOlympiad 2080."], ["2025", "A case management system for the Area Police Office in Butwal, and Sajilo Sahayata. Joined Sajilo Digital as CTO."], ["2026", "Finished a BSc in CSIT in April. Co-founded Grooma and YourSarathi in August."]].map(([y, t]) => `<li><b>${y}</b><span>${t}</span></li>`).join("")}</ol><p class="note">Also a winner of the InnovateX National Hackathon and the Girls in ICT Coding Competition.</p></section>
<section class="wrap dev-sec"><h2>Where to find Arun</h2><div class="chips">${DEV.links.map(([n, u]) => `<a class="chip" href="${u}" target="_blank" rel="noopener me">${n}</a>`).join("")}<a class="chip" href="mailto:${DEV.email}">${icon("mail")}Email</a></div></section>`,
};

const contact = {
  path: "/contact", og: "contact", crumbs: [["Contact", "/contact"]],
  title: "Contact Arun Neupane | EasyFlipping", desc: "Report a bug, suggest a feature or ask a question about EasyFlipping. Messages go straight to Arun Neupane, who made it.",
  schema: [{ "@type": "ContactPage", url: `${SITE.url}/contact`, mainEntity: { ...personLd, email: DEV.email } }],
  body: `${top([["Contact", "/contact"]], "Drop a coin in the box", "Messages go to Arun, who reads every one.")}
<div class="wrap two-col"><form id="mail" class="mail" novalidate><div class="slot" aria-hidden="true"><i></i>${mini("H")}</div>
<fieldset class="chips"><legend>What is it about?</legend>${[["A bug", 1], ["An idea"], ["A question"], ["Working together"]].map(([t, on]) => `<label class="chip pick"><input type="radio" name="about" value="${t}" ${on ? "checked" : ""}>${t}</label>`).join("")}</fieldset>
<label class="field"><span>Your message</span><textarea class="input" rows="6" placeholder="If something broke, say which phone or browser you were using."></textarea></label>
<button class="btn">Open in your mail app</button><p class="note">This only opens a draft in your own mail app. Nothing is sent from this page.</p></form>
<aside class="prose"><h2>Or directly</h2><p><a href="mailto:${DEV.email}">${DEV.email}</a></p><p>Bugs can also go on <a href="${SITE.repo}/issues" target="_blank" rel="noopener">GitHub</a>. For a security problem, please use email and not a public issue.</p><p>Nepal is 5 hours 45 minutes ahead of UTC. Replies often arrive after midnight there.</p><p><a href="/developer">More about Arun</a></p></aside></div>`,
};

const legalTop = (name, path) => top([[name, path]], name, `Last updated ${nice(SITE.updated)}`);
const privacy = {
  path: "/privacy", og: "home", crumbs: [["Privacy", "/privacy"]],
  title: "Privacy | EasyFlipping", desc: "What EasyFlipping keeps, where it keeps it, and what Google AdSense may do on the home page. In short: your tosses stay on your device.",
  body: `${legalTop("Privacy", "/privacy")}<div class="wrap read legal-read"><div class="prose legal"><p class="short"><strong>In short.</strong> Your tosses, decisions and settings stay in your browser. We have no accounts and no database. The home page may show Google ads, and Google may use cookies for those.</p>
<h2>What is kept on your device</h2><p>EasyFlipping uses your browser&rsquo;s local storage to remember your board, tally, proof set, saved decisions, games and settings. It also keeps a copy of its own pages so that it works offline. None of this is sent to us. A small session note stops the opening animation from playing twice.</p><p>To delete it, open <strong>More, Settings, Erase everything</strong>, or clear this site&rsquo;s data in your browser.</p>
<h2>What we never ask for</h2><p>Your name, email address, location, camera and microphone. If you switch on shake to toss, your phone&rsquo;s motion sensor is read on the device and not recorded. If you allow notifications, they are created on the device.</p>
<h2>Links you share</h2><p>When you send a decision as a link, both options are in the link itself, after the # sign. Browsers don&rsquo;t send that part to websites. Anyone who has the link can read it.</p>
<h2>Advertising</h2><p>The home page loads Google AdSense. When it does:</p><ul><li>Google and its partners may use cookies to show ads based on your visits to this and other websites.</li><li>You can turn off personalised ads in <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google&rsquo;s Ads Settings</a>, and opt out of some other vendors at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>.</li><li>Google explains <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how it uses data from sites like this one</a>.</li></ul>
<h2>Hosting</h2><p>The site is hosted by ${SITE.host.name}. Like any web host, it handles your IP address and browser type in order to send you pages, and may keep them in its logs. See <a href="${SITE.host.privacy}" target="_blank" rel="noopener">${SITE.host.name}&rsquo;s privacy notice</a>.</p>
<h2>Children</h2><p>EasyFlipping is for a general audience and isn&rsquo;t directed at children under 13. We don&rsquo;t knowingly collect personal information from anyone.</p>
<h2>Changes and questions</h2><p>If this changes, this page changes with it, along with the date at the top. Questions go to <a href="mailto:${DEV.email}">${DEV.email}</a>.</p></div>${etch}</div>`,
};
const terms = {
  path: "/terms", og: "home", crumbs: [["Terms", "/terms"]],
  title: "Terms of Use | EasyFlipping", desc: "The terms for using EasyFlipping: free to use on this site, no guarantees about what the coin decides, and the source code is all rights reserved.",
  body: `${legalTop("Terms", "/terms")}<div class="wrap read legal-read"><div class="prose legal"><p class="short"><strong>In short.</strong> Use the site for free. The coin is fair, but your decisions are yours. The code and artwork belong to Arun Neupane.</p>
<h2>Using the site</h2><p>You may use EasyFlipping at ${SITE.domain} for free, for yourself, in a classroom or in a group. Please don&rsquo;t try to break it, overload it, or pass it off as your own.</p>
<h2>What the coin decides</h2><p>Results are random and meant for everyday choices, games and learning. Don&rsquo;t rely on them for medical, legal, financial or safety decisions. EasyFlipping is not a gambling service and doesn&rsquo;t take or pay out money. If you use it in a bet, a raffle or a competition, the rules and the consequences are between you and the others involved.</p>
<h2>Who owns it</h2><p>The name, the design, Sikka, the articles and the source code are copyright Arun Neupane, all rights reserved. The code can be read on GitHub, but copying, reusing or hosting it needs written permission. The <a href="${SITE.repo}/blob/main/LICENSE" target="_blank" rel="noopener">licence</a> has the details. You are welcome to link to any page and to share the result pictures you make.</p><p>The Khand and Figtree typefaces belong to their makers and are used under the SIL Open Font License.</p>
<h2>No guarantees</h2><p>The site is provided as it is. It may change, pause or have faults. As far as the law allows, Arun Neupane isn&rsquo;t liable for losses that come from using it, including the loss of your board if your browser clears it.</p>
<h2>Law</h2><p>These terms follow the laws of Nepal.</p><h2>Contact</h2><p><a href="mailto:${DEV.email}">${DEV.email}</a></p></div>${etch}</div>`,
};
const changelog = {
  path: "/changelog", og: "home", crumbs: [["What changed", "/changelog"]],
  title: "What Changed in EasyFlipping", desc: "Release notes for EasyFlipping, the online coin toss: what is new in the second edition, and what the first one had.",
  body: `${top([["What changed", "/changelog"]], "What changed")}<div class="wrap prose"><h2>Second edition</h2><p class="note">2.0, ${nice(SITE.updated)}</p><ul><li>A new coin, struck in relief, in five metals. Sikka the red panda moves in.</li><li>Four ways to throw: tap, flick, spin and wind up.</li><li>Your own words on both sides.</li><li>Decide, with gut check, best of three or five, links to share and reminders.</li><li>Three games, a lab that tosses a million coins, and a board that remembers.</li><li>Light and dark sides, sounds made live, vibration, keyboard control.</li><li>Twelve articles and a full guide.</li><li>Works offline properly, and installs with its own icon.</li></ul>
<h3>Mended</h3><ul><li>Pressing a coin twice counted it twice and scrambled the flight.</li><li>Adding a very large number of coins froze the page.</li><li>The offline copy never refreshed, so returning visitors could be stuck on an old version.</li><li>The page said betting on the starting side wins about 8 more tosses in 1,000 than it loses. It&rsquo;s 16.</li><li>On phones, the settings button covered the status line.</li></ul>
<h2>First edition</h2><p class="note">1.0, January 2025</p><p>Gold and silver coins, a toss and a spin, a running count, full screen, and an app you could install.</p></div>`,
};

const lost = {
  path: "/404", file: "404.html", noindex: true, og: "home", stage: true, bodyClass: "p-lost",
  title: "Page Not Found | EasyFlipping", desc: "This page rolled away.",
  body: `<div class="wrap lost"><div class="lost-art">${sikkaLeaving()}</div><div><h1>It rolled under something.</h1><p class="sub">That page isn&rsquo;t here. Maybe it moved, or the address has a typo. Sikka is looking.</p><p>You could let the coin choose where to go next.</p></div></div>
<div class="wrap lost-coin"><div class="stage table" data-stage="lost"></div><div><p class="big-line" id="lost-out" aria-live="polite">Heads, home. Tails, the blog.</p><div class="chips"><button type="button" class="btn" data-flip>Toss for it</button><a class="btn plain" id="lost-go" href="/">Go</a></div></div></div>`,
};
const offline = {
  path: "/offline", noindex: true, og: "home", bodyClass: "p-lost",
  title: "No Connection | EasyFlipping", desc: "You are offline. The coin still works.",
  body: `<div class="wrap lost" data-offline><div class="lost-art">${sikkaAsleep()}</div><div><h1>No signal up here.</h1><p class="sub">This page isn&rsquo;t saved on your device yet. The coin is, and so are the games, the lab and your board.</p><div class="chips"><a class="btn" href="/">Toss a coin</a><a class="btn plain" href="/decide">Decide something</a></div><p class="note">This page reloads by itself when you&rsquo;re back online.</p></div></div>`,
};
export default [blog, ...posts, help, faq, about, developer, contact, privacy, terms, changelog, lost, offline];
void small; void face;
