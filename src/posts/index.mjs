// The Flip Side. Oldest first here; the blog page shows newest first.
import { face, tail, small } from "../art.mjs";

const coinTry = `<aside class="widget try" data-widget="coin"><button type="button" class="tryc" aria-label="Flip this coin"><svg aria-hidden="true"><use href="%A%/sprite.svg#h"/></svg><svg aria-hidden="true"><use href="%A%/sprite.svg#t"/></svg></button><output>Press the coin. It's a real toss.</output></aside>`;
const streak = `<aside class="widget" data-widget="streak"><h3>Try your own numbers</h3><label class="field"><span>Tosses</span><input class="range" type="range" min="5" max="500" step="5" value="100" aria-label="Tosses"></label><label class="field"><span>Length of run</span><input class="range" type="range" min="2" max="15" value="6" aria-label="Length of run"></label><output></output></aside>`;
const penney = `<aside class="widget" data-widget="penney"><h3>Pick any three. Watch it lose.</h3><div class="three"><button type="button"></button><button type="button"></button><button type="button"></button></div><output></output></aside>`;
const src = (list) => `<h2>Sources</h2><ul>${list.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ul>`;
const txt = (t, size = 70, y = 124) => `<text x="100" y="${y}" text-anchor="middle" font-family="Khand,sans-serif" font-weight="700" font-size="${size}" fill="#4a1b0d">${t}</text>`;
const line = (d, w = 9) => `<path d="${d}" fill="none" stroke="#4a1b0d" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const BARTOS = ["Barto&scaron; and others, Fair coins tend to land on the same side they started: evidence from 350,757 flips", "https://arxiv.org/abs/2310.04153"];

export const POSTS = [
  {
    slug: "is-a-coin-flip-really-50-50", tag: "Science", date: "2026-12-31", art: txt("50.8", 74),
    title: "Is a coin flip really 50/50?",
    desc: "Almost. In 350,757 recorded tosses, coins landed on the side they started from 50.8% of the time. Here is why, and what it means for a bet.",
    short: "Not quite. A real coin lands on the side it started from about 50.8% of the time. If nobody knows which side was up at the start, heads and tails are still equally likely.",
    body: `<h2>The wobble</h2>
<p>A flipped coin doesn't turn over cleanly. It also wobbles, like a plate dropped on a kitchen floor. Because of that wobble, it spends slightly more of the flight with its first side facing up. In 2007 the mathematicians Persi Diaconis, Susan Holmes and Richard Montgomery worked out what that should do to the result: a caught coin ought to land the way it started about 51% of the time.</p>
<h2>Then somebody checked</h2>
<p>Checking a one percent effect takes a silly number of tosses. A group led by Franti&scaron;ek Barto&scaron; did it anyway. Forty-eight people flipped coins from 46 currencies and wrote down 350,757 results. The coin came down on its starting side 50.8% of the time, which is right where the 2007 paper said it would be.</p>
<p>Two details are worth knowing. The effect wasn't the same for everyone: some people's flips showed a clear bias and others almost none. And when you ignore the starting side and only count heads against tails, the result is an even 50/50.</p>
${coinTry}
<h2>Does it matter?</h2>
<p>If you always bet on the side facing up, you would expect to win about 508 tosses in every 1,000 and lose 492. That is 16 more wins than losses, far too few to feel at the table. To deciding who does the dishes, it means nothing.</p>
<p>If it does matter, the fix is free: <strong>don't let the person calling see which side is up.</strong> Without that, the edge is no use to anyone. Our guide on <a href="/blog/how-to-flip-a-coin">how to flip a coin fairly</a> has the rest.</p>
<h2>What about a coin on a screen?</h2>
<p>It has no wobble, because the result isn't decided by the flight at all. On EasyFlipping your browser's cryptographic random generator picks heads or tails before the coin leaves the table. The animation then flies to that answer. There is no starting side to exploit, and flicking harder won't help.</p>
${src([BARTOS, ["Diaconis, Holmes and Montgomery, Dynamical bias in the coin toss (SIAM Review, 2007)", "https://doi.org/10.1137/S0036144504446436"]])}`,
  },
  {
    slug: "how-to-decide-with-a-coin-flip", tag: "Deciding", date: "2026-12-31", art: line("M100 160 V112 C100 82 58 86 58 48 M100 112 C100 82 142 86 142 48 M44 62 L58 46 L74 60 M126 60 L142 46 L156 62", 11),
    title: "How to make a decision with a coin flip",
    desc: "A coin is best at telling you what you already want. How to use the gut check, when best of three makes sense, and what happened when thousands let a coin decide.",
    short: "Give each option a side, toss, and before you look, notice which side you are hoping for. If you feel a tug, follow it. If you feel nothing, do what the coin says.",
    body: `<h2>The moment before you look</h2>
<p>People have been passing this trick around for generations because it works. While the coin is in the air, some part of you starts cheering. You could spend an hour on a list of pros and cons and not find that out.</p>
<p>The trouble is that it's over in a second, and then you see the answer and start explaining it to yourself. So slow it down:</p>
<ol><li>Say out loud which option is heads and which is tails.</li><li>Toss, and cover the coin.</li><li>Ask yourself which one you want to find under your hand.</li><li>Now look.</li></ol>
<p>The <a href="/decide">Decide</a> page does this for you. Sikka, the red panda, rests a paw on the result until you've answered.</p>
<h2>An economist tried it on thousands of people</h2>
<p>Steven Levitt, one of the authors of <em>Freakonomics</em>, built a website where people stuck on a decision could toss a digital coin. The questions weren't small. People asked whether to quit a job or end a relationship.</p>
<p>Those whose coin said &ldquo;make the change&rdquo; were more likely to make it, and six months later they reported being happier than those told to stay put. Levitt's reading is that people may be too cautious about big changes. The people in the study volunteered, and they rated their own happiness, so treat it as a nudge and not a law.</p>
<h2>Best of three isn't cheating</h2>
<p>With a fair coin, best of three is exactly as fair as one toss. Each side still wins half the time. What changes is the feeling. A single toss can seem abrupt, and a short series gives everyone time to accept it.</p>
<p>What does spoil it is deciding on best of three <em>after</em> you've lost the first toss. If you catch yourself doing that, you have your answer. You wanted the other one.</p>
<h2>When to leave the coin in your pocket</h2>
<ul><li>One option could hurt someone.</li><li>One option can't be undone and the other can.</li><li>You are missing a fact that you could find out by asking.</li><li>You are exhausted. Sleep first.</li></ul>
${src([["Levitt, Heads or tails: the impact of a coin toss on major life decisions and subsequent happiness (NBER)", "https://www.nber.org/papers/w22487"]])}`,
  },
  {
    slug: "coin-streaks-and-the-gamblers-fallacy", tag: "Probability", date: "2026-12-31", art: [38, 69, 100, 131, 162].map((x) => `<circle cx="${x}" cy="100" r="22" fill="#4a1b0d"/><circle cx="${x}" cy="100" r="13" fill="#f0ac83"/>`).join(""),
    title: "Seven heads in a row: streaks and the gambler's fallacy",
    desc: "In 100 coin tosses there's an 81% chance of six or more in a row on one side. Why streaks are normal, and why tails is never due.",
    short: "After five heads, the next toss is still 50/50. A coin has no memory. Long runs are normal: in 100 tosses, you will see six or more in a row about 81% of the time.",
    body: `<h2>Tails is not due</h2>
<p>You toss heads five times running. The next one feels as if it must be tails. That feeling has a name, the gambler's fallacy, and it has been emptying wallets for as long as there have been games of chance.</p>
<p>A run of six heads has a 1 in 64 chance <em>before you start</em>. Once five of them have happened, they are history. All that is left is one toss, and one toss is a half.</p>
<h2>Runs are longer than they feel</h2>
<p>Ask people for the longest run in 100 tosses and many will say three or four. Here is what chance actually gives you, counting runs of either side:</p>
<table><thead><tr><th>Run of at least</th><th>Chance in 100 tosses</th></tr></thead><tbody><tr><td>5</td><td>97.2%</td></tr><tr><td>6</td><td>80.7%</td></tr><tr><td>7</td><td>54.2%</td></tr></tbody></table>
<p>So seven in a row somewhere in a hundred tosses is more likely than not.</p>
${streak}
<h2>But doesn't it even out?</h2>
<p>Yes, though not by paying anything back. If you begin with ten heads and then toss a thousand more, those thousand will bring roughly 500 of each. The ten extra heads are still there. They have just been buried under so many tosses that the percentage barely notices them. We go into that in <a href="/blog/law-of-large-numbers-coin-toss">the law of large numbers</a>.</p>
<h2>Use it to catch a cheat</h2>
<p>Teachers do this as a trick. Half the class tosses a real coin 100 times and the other half makes up the results. The teacher walks in and picks out the fakes by finding the lists with no long runs. You can play the same game against us in <a href="/play#fake">Spot the fake</a>.</p>`,
  },
  {
    slug: "penneys-game", tag: "Games", date: "2026-12-31", art: `<circle cx="62" cy="118" r="34" fill="#4a1b0d"/><circle cx="138" cy="118" r="34" fill="#4a1b0d"/><circle cx="100" cy="72" r="34" fill="#4a1b0d"/><circle cx="62" cy="118" r="22" fill="#f0ac83"/><circle cx="138" cy="118" r="22" fill="#f0ac83"/><circle cx="100" cy="72" r="22" fill="#2b7565"/>`,
    title: "Penney's game: the coin bet you can't win by going first",
    desc: "Pick any three coin results. Your opponent picks after you and wins at least two times in three. How Penney's game works, the full odds table, and the rule for winning.",
    short: "In Penney's game, whoever picks second can always choose a pattern that wins at least two thirds of the time. The rule: take the opposite of their middle toss, then their first two.",
    body: `<h2>The bet</h2>
<p>You choose a pattern of three tosses, say heads, heads, heads. I choose a different one. We toss one coin again and again until one of the patterns shows up. Any three tosses in a row are equally likely to be yours or mine, so it must be fair.</p>
<p>It isn't. Walter Penney published the puzzle in 1969, and it has been surprising people since.</p>
${penney}
<h2>The rule for the second player</h2>
<p>Take your opponent's three. Your first toss is the <strong>opposite of their middle one</strong>. Your second and third are <strong>their first and second</strong>. If they say H-T-H, you say H-H-T.</p>
<table><thead><tr><th>They pick</th><th>You answer</th><th>You win</th></tr></thead><tbody>
<tr><td>HHH</td><td>THH</td><td>87.5%</td></tr><tr><td>HHT</td><td>THH</td><td>75%</td></tr><tr><td>HTH</td><td>HHT</td><td>66.7%</td></tr><tr><td>HTT</td><td>HHT</td><td>66.7%</td></tr><tr><td>THH</td><td>TTH</td><td>66.7%</td></tr><tr><td>THT</td><td>TTH</td><td>66.7%</td></tr><tr><td>TTH</td><td>HTT</td><td>75%</td></tr><tr><td>TTT</td><td>HTT</td><td>87.5%</td></tr></tbody></table>
<h2>Why it works</h2>
<p>Look at HHH against THH. If the first three tosses are all heads, HHH wins on the spot. That happens one time in eight. In every other case a tail has turned up, and from then on you can't get three heads without first passing through tail, heads, heads. The second player is standing in the doorway.</p>
<p>The other patterns work the same way, only less brutally. The answer always ends with the start of your pattern, so whenever you are close to finishing, there is a good chance it has already finished.</p>
<h2>There is no best pattern</h2>
<p>Every pattern has another that beats it, round in a circle, as in rock, paper, scissors. That is why going second is the whole advantage. If a friend insists that you choose first, smile and offer to pay for lunch instead.</p>
<p>To feel it for yourself, <a href="/play#race">race Sikka</a>. She always goes second, and she's not sorry.</p>
${src([["Penney's game on Wikipedia, with proofs", "https://en.wikipedia.org/wiki/Penney%27s_game"]])}`,
  },
  {
    slug: "law-of-large-numbers-coin-toss", tag: "Probability", date: "2026-12-31", art: line("M34 108 L46 52 L58 142 L72 80 L86 120 L102 92 L120 106 L140 98 L168 100") + `<path d="M30 100 h140" stroke="#4a1b0d" stroke-width="3" stroke-dasharray="5 7"/>`,
    title: "The law of large numbers, shown with a coin",
    desc: "Toss a coin ten times and you might get 70% heads. Toss it a million times and you'll get 50.0%. What settles, what doesn't, and one man who tossed 10,000 by hand.",
    short: "The more you toss, the closer the share of heads gets to 50%. The gap between the number of heads and tails does not shrink. It usually grows, only much more slowly than the total.",
    body: `<h2>Ten thousand tosses, by hand</h2>
<p>John Kerrich, a South African mathematician, was visiting Denmark in 1940 when the country was occupied. He spent the war interned there. To pass the time he tossed a coin 10,000 times and wrote down every result. He got 5,067 heads, which is 50.67%.</p>
<p>The lab here will do ten thousand before you have let go of the button.</p>
<h2>What settles down</h2>
<p>A handy rule: in <em>n</em> tosses, the share of heads will nearly always (19 times in 20) be within 1 divided by the square root of <em>n</em> of a half.</p>
<table><thead><tr><th>Tosses</th><th>Usual share of heads</th></tr></thead><tbody><tr><td>100</td><td>40% to 60%</td></tr><tr><td>10,000</td><td>49% to 51%</td></tr><tr><td>1,000,000</td><td>49.9% to 50.1%</td></tr></tbody></table>
<p>To make the range ten times narrower you need a hundred times as many tosses. That is why opinion polls stop at a thousand people or so. Accuracy gets expensive quickly.</p>
<h2>What doesn't</h2>
<p>People often think the counts themselves should level up. They don't. After a million tosses, being 600 heads ahead is quite ordinary. After a hundred tosses it's impossible. The gap wanders further and further from zero while the percentage closes in on 50.</p>
<p>Nothing is pulling the coin back to the middle. New tosses simply outnumber the old ones.</p>
<h2>See it happen</h2>
<p>Open <a href="/lab">the lab</a> and press 100 a few times. The line ends up somewhere different every time. Then press 1 million. The start still jumps about, and the end is always flat.</p>
${src([["John Edmund Kerrich on Wikipedia", "https://en.wikipedia.org/wiki/John_Edmund_Kerrich"]])}`,
  },
  {
    slug: "how-to-flip-a-coin", tag: "How to", date: "2026-12-31", art: `<ellipse cx="100" cy="54" rx="46" ry="17" fill="#4a1b0d" transform="rotate(-14 100 54)"/>` + line("M100 92 v26 M74 96 l5 20 M126 96 l-5 20", 8) + `<path d="M52 166 C52 136 72 128 100 128 C128 128 148 136 148 166 Z" fill="#4a1b0d"/>`,
    title: "How to flip a coin properly, and fairly",
    desc: "The thumb technique step by step, how to catch it, when to call it, and three habits that make a coin toss fair for both people.",
    short: "Rest the coin on the side of your index finger, over your tucked thumb. Flick the thumb straight up. Have the other person call it in the air, and don't let them see which side started on top.",
    body: `<h2>The flick</h2>
<ol><li>Make a loose fist, palm facing sideways, thumb tucked under your index finger.</li><li>Lay the coin flat across the thumbnail and the side of that finger, a little nearer the edge than the centre.</li><li>Snap the thumb straight up. The off-centre push is what makes the coin turn.</li><li>Keep your hand still. If the arm swings, the coin flies away from you.</li></ol>
<p>You want height at about eye level and a coin that looks like a blurred ball. If you can still see both faces, it's barely turning. Flick harder and closer to the edge.</p>
<h2>Catch it or let it drop?</h2>
<p>Catching gives a quick, clear result. Letting it land on a hard floor adds bounces, and nobody can control those, but it can roll under the sofa. Either is fine if you agree beforehand. If you catch it, decide in advance whether you'll show it in the palm or turn it over onto the back of the other hand. That last turn swaps the answer, and changing your mind about it halfway is the oldest cheat there is.</p>
<h2>Three habits that keep it fair</h2>
<ul><li><strong>Call it in the air.</strong> The thrower has let go, so neither person can adjust.</li><li><strong>Hide the starting side.</strong> A real coin lands the way it started about <a href="/blog/is-a-coin-flip-really-50-50">50.8% of the time</a>. The caller shouldn't know which way that is.</li><li><strong>Never spin it on a table for money.</strong> Spinning lets small differences in a coin's edge and weight decide the result. Tossing hides them.</li></ul>
<h2>What if it lands on its edge, or rolls away?</h2>
<p>Toss again. Say so before you start and there'll be nothing to argue about.</p>
<h2>No coin on you?</h2>
<p>Use <a href="/">this one</a>. Hold it down to wind it up, then let go. It makes the right noise.</p>
${src([BARTOS])}`,
  },
  {
    slug: "heads-or-tails-around-the-world", tag: "History", date: "2026-12-31", art: `<circle cx="100" cy="100" r="54" fill="none" stroke="#4a1b0d" stroke-width="9"/><ellipse cx="100" cy="100" rx="22" ry="54" fill="none" stroke="#4a1b0d" stroke-width="7"/><path d="M48 82 h104 M48 118 h104" stroke="#4a1b0d" stroke-width="7"/>`,
    title: "Eagles, crosses and crowns: heads or tails around the world",
    desc: "Germans call head or number. Mexicans call eagle or sun. Romans called heads or ships. What people shout when a coin goes up, and where the words come from.",
    short: "Most languages name whatever is on their coins. Germans say head or number, Mexicans eagle or sun, Turks writing or tughra. Romans said heads or ships.",
    body: `<h2>You call what you can see</h2>
<p>English is a little odd. &ldquo;Heads&rdquo; makes sense, since there is usually a head. &ldquo;Tails&rdquo; doesn't describe anything on the coin. It is only the opposite end of a head. Most languages stay with the picture.</p>
<table><thead><tr><th>Where</th><th>They say</th><th>Which means</th></tr></thead><tbody>
<tr><td>Germany</td><td>Kopf oder Zahl</td><td>Head or number</td></tr>
<tr><td>France</td><td>Pile ou face</td><td>Pile or face</td></tr>
<tr><td>Spain</td><td>Cara o cruz</td><td>Face or cross</td></tr>
<tr><td>Mexico</td><td>&Aacute;guila o sol</td><td>Eagle or sun</td></tr>
<tr><td>Italy</td><td>Testa o croce</td><td>Head or cross</td></tr>
<tr><td>Brazil</td><td>Cara ou coroa</td><td>Face or crown</td></tr>
<tr><td>Poland</td><td>Orze&#322; czy reszka</td><td>Eagle or tails</td></tr>
<tr><td>Turkey</td><td>Yaz&#305; m&#305; tura m&#305;</td><td>Writing or tughra, the sultan's monogram</td></tr>
<tr><td>Netherlands</td><td>Kop of munt</td><td>Head or coin</td></tr>
<tr><td>India, in Hindi</td><td>Chit ya pat</td><td>Face up or face down</td></tr></tbody></table>
<h2>Heads or ships</h2>
<p>Roman children called <em>capita aut navia</em>, heads or ships, after bronze coins with the two-faced god Janus on one side and the front of a ship on the other. The writer Macrobius mentions them still doing it in his day, long after ships had gone from the coins.</p>
<h2>Cross and pile</h2>
<p>In England the game used to be cross and pile. The cross was on one side of the coin. The pile was the back, and it's the same word the French still shout. &ldquo;Tails&rdquo; for the reverse shows up in English in the late 1600s.</p>
<h2>What we did with it</h2>
<p>We took the English literally. The coin on this site has a red panda's head on one side and her tail on the other. She's called Sikka, which is Nepali for coin. If you'd like to call eagle or sun instead, open the coin picker, choose <em>Your words</em>, and strike your own.</p>
${src([["Coin flipping on Wikipedia", "https://en.wikipedia.org/wiki/Coin_flipping"], ["Brewer's Dictionary of Phrase and Fable: Heads or Tails", "https://www.fromoldbooks.org/Brewer-DictionaryOfPhraseAndFable/h/heads-or-tails.html"]])}`,
  },
  {
    slug: "famous-coin-tosses", tag: "History", date: "2026-12-31", art: `<circle cx="100" cy="100" r="52" fill="none" stroke="#4a1b0d" stroke-width="9"/><path d="M100 76 L122 92 L114 118 H86 L78 92 Z" fill="#4a1b0d"/>` + line("M100 76 V50 M122 92 L148 84 M114 118 L130 141 M86 118 L70 141 M78 92 L52 84", 7),
    title: "Six coin tosses that changed something",
    desc: "A city's name, the first flight attempt, a European Championship semi-final and a seat on a plane: six times a coin made the call.",
    short: "A coin toss named Portland, Oregon, chose which Wright brother would try to fly first, and sent Italy to the 1968 European Championship final.",
    body: `<h2>1. Portland nearly was Boston (1845)</h2>
<p>Two settlers owned the land where Portland, Oregon now stands. Francis Pettygrove came from Portland, Maine. Asa Lovejoy came from Massachusetts and wanted to call it Boston. They tossed a penny, best two out of three, and Pettygrove won. The coin still exists. It's known as the Portland Penny.</p>
<h2>2. Wilbur wins, Orville flies (1903)</h2>
<p>On 14 December 1903 the Wright brothers tossed a coin to see who would try their Flyer first. Wilbur won, climbed too steeply and stalled. The damage took three days to mend. On 17 December it was Orville's turn, and his is the name on the first flight.</p>
<h2>3. The last seat on the plane (1959)</h2>
<p>After a show in Clear Lake, Iowa, Ritchie Valens and the guitarist Tommy Allsup tossed a coin for a seat on a small plane chartered by Buddy Holly. Valens won it. The plane crashed soon after take-off and everyone on board was killed.</p>
<h2>4. Italy go through on tails (1968)</h2>
<p>The European Championship semi-final between Italy and the Soviet Union in Naples was still 0-0 after extra time. There were no penalty shoot-outs yet. The captains went off with the referee, the Italian captain Giacinto Facchetti called tails, and tails it was. Italy went on to win the tournament.</p>
<h2>5. Losing the toss, winning Secretariat (1969)</h2>
<p>Penny Chenery's family stable and the breeder Ogden Phipps settled who got first pick of their shared foals with a coin. Chenery's side lost. The foal they were left with, born the next year, was Secretariat, who won the Triple Crown in 1973.</p>
<h2>6. A quarterback for a coin (1970)</h2>
<p>The Pittsburgh Steelers and Chicago Bears finished the 1969 season with the same poor record. A coin gave Pittsburgh the first pick in the draft. They took Terry Bradshaw and won four Super Bowls with him.</p>
${coinTry}
<h2>What they have in common</h2>
<p>In nearly all of these, nobody could give a good reason to prefer one side. That's the right moment for a coin. It's quick, it can't be argued with, and nobody has to have been wrong. If you have one of those moments, <a href="/decide">put both options on a coin</a>.</p>
${src([["UEFA: the 1968 semi-final decided by a coin", "https://www.uefa.com/uefaeuro/history/news/0253-0d7b2f5adb06-fa5820ecb86b-1000--coin-toss-takes-italy-to-euro-1968-final-after-ussr-stalemate/"], ["Portland Penny on Wikipedia", "https://en.wikipedia.org/wiki/Portland_Penny"], ["Wright Flyer on Wikipedia", "https://en.wikipedia.org/wiki/Wright_Flyer"]])}`,
  },
  {
    slug: "can-a-coin-land-on-its-edge", tag: "Science", date: "2026-12-31", art: `<ellipse cx="100" cy="94" rx="17" ry="56" fill="#4a1b0d"/><ellipse cx="93" cy="94" rx="12" ry="50" fill="#f0ac83"/>` + line("M52 158 h96", 9),
    title: "Can a coin land on its edge?",
    desc: "Yes. Physicists put it at about 1 in 6,000 for a US nickel. Why thickness matters, what a three-sided coin would look like, and what happens when ours does it.",
    short: "Yes. One study estimated that an American nickel lands on its edge about once in 6,000 tosses. Thicker coins do it more often.",
    body: `<h2>About 1 in 6,000</h2>
<p>In 1993 Daniel Murray and Scott Teare modelled a tossed coin bouncing on a hard surface. For an American nickel, which is a fairly chunky coin, they estimated it would stop on its edge around once in 6,000 tosses.</p>
<p>That is rare, but not mythical. If a thousand people each toss a nickel six times, you'd expect somebody to see it.</p>
<h2>Thick coins, thin coins</h2>
<p>A coin stays on its edge only if it's upright enough when it runs out of energy. The wider the edge, the more room it has to be slightly off and still not fall. Bouncing works against it, because each bounce is another chance to tip over. A soft or sticky surface helps for the same reason. Mud is excellent.</p>
<p>Make the coin thick enough and the edge becomes a proper third side. People have worked out how thick a fair three-sided coin should be, and the answer depends on how you assume it lands and bounces. It looks more like a cork than a coin.</p>
<h2>Ours does it too</h2>
<p>When you toss a single coin on EasyFlipping, there is a 1 in 6,000 chance that it will stop on its edge. It counts as neither side, so you toss again and the odds stay even. There's a place for it in the <a href="/board#proof">proof set</a>, and most people will never fill it.</p>
${coinTry}
<h2>What to do when it happens to you</h2>
<p>Take a photograph, because nobody will believe you. Then toss again.</p>
${src([["Murray and Teare, Probability of a tossed coin landing on edge (Physical Review E, 1993)", "https://doi.org/10.1103/PhysRevE.48.2547"], ["Probability, geometry and dynamics in the toss of a thick coin", "https://arxiv.org/abs/1008.4559"]])}`,
  },
  {
    slug: "fair-result-from-a-biased-coin", tag: "Probability", date: "2026-12-31", art: txt("H T", 58, 92) + txt("T H", 58, 150),
    title: "How to get a fair result from a bent coin",
    desc: "John von Neumann's trick: toss twice, keep only heads-tails or tails-heads. It turns any biased coin into a fair one, even if you don't know the bias.",
    short: "Toss the coin twice. Heads then tails means heads. Tails then heads means tails. If both match, ignore them and start again. The result is exactly 50/50, whatever the bias.",
    body: `<h2>Two tosses instead of one</h2>
<p>Suppose the only coin in the room is bent, or belongs to someone you don't trust. You can still get a fair answer. John von Neumann described the method in 1951:</p>
<ol><li>Toss the coin twice.</li><li>Heads then tails: call it <strong>heads</strong>.</li><li>Tails then heads: call it <strong>tails</strong>.</li><li>Two the same: throw both away and go back to step one.</li></ol>
<h2>Why it's fair</h2>
<p>Say the coin gives heads 60% of the time. Heads then tails has a chance of 0.6 &times; 0.4, which is 0.24. Tails then heads has a chance of 0.4 &times; 0.6, which is also 0.24. The order changes and the product doesn't. You never had to know that it was 60%.</p>
<h2>What it costs</h2>
<p>Patience. Matching pairs are wasted, and the more lopsided the coin, the more of them you get.</p>
<table><thead><tr><th>Chance of heads</th><th>Average tosses per fair answer</th></tr></thead><tbody><tr><td>50%</td><td>4</td></tr><tr><td>60%</td><td>4.2</td></tr><tr><td>75%</td><td>5.3</td></tr><tr><td>90%</td><td>11.1</td></tr></tbody></table>
<h2>The catch</h2>
<p>Each toss has to be independent, with the same bias every time. If a person can control individual throws, or each toss starts from wherever the last one landed, the trick can fail. A real coin does lean slightly towards <a href="/blog/is-a-coin-flip-really-50-50">the side it started on</a>, so shake it in your hands between tosses.</p>
<h2>Does this site need it?</h2>
<p>No. The coin here uses one bit from your browser's cryptographic generator, the one used for making encryption keys, and heads and tails are equally likely to begin with. The idea lives on, though: hardware random generators use descendants of this trick to clean up noisy physical signals.</p>
${src([["Fair coin on Wikipedia: fair results from a biased coin", "https://en.wikipedia.org/wiki/Fair_coin#Fair_results_from_a_biased_coin"]])}`,
  },
  {
    slug: "coin-flip-classroom-activities", tag: "How to", date: "2026-12-31", art: line("M52 62 v76 M76 62 v76 M100 62 v76 M124 62 v76 M38 124 L142 76", 11),
    title: "Six coin toss activities for teaching probability",
    desc: "Classroom activities for ages 9 and up using coins: spot the fake list, race to three, class-wide averages and more. Free, no sign-up, works offline.",
    short: "Start with Spot the fake: half the class tosses a real coin 40 times, half invents the results, and you find the inventors by looking for lists with no long runs.",
    body: `<p>Each of these takes between five and twenty minutes. Real coins work. So does this site on a shared screen, and nobody has to make an account.</p>
<h2>1. Spot the fake (age 10 and up)</h2>
<p>Split the class. One half tosses a coin 40 times and writes H or T. The other half makes up 40 results without tossing. Shuffle the papers and guess which are real. Invented lists swap sides too often and rarely have a run of five. Forty real tosses usually do.</p>
<h2>2. Everyone's ten (age 9 and up)</h2>
<p>Each pupil tosses ten coins and marks the number of heads on a chart on the board. A hump grows in the middle. Ask who got exactly five. It will be about a quarter of the class, which most of them won't expect.</p>
<h2>3. Zoom out (age 11 and up)</h2>
<p>Put the <a href="/lab">lab</a> on the big screen. Run 100 tosses several times and ask the class to guess the share of heads before each one. Then run a million. Why did guessing get easier?</p>
<h2>4. The unbeatable second player (age 12 and up)</h2>
<p>Play <a href="/play#race">Race of threes</a> against the class and always let them pick first. After ten rounds, ask what you are doing. The explanation is in our article on <a href="/blog/penneys-game">Penney's game</a>.</p>
<h2>5. Human coin (age 9 and up)</h2>
<p>Everyone stands. Each person tosses a coin, and tails sits down. Repeat until one is left. With 32 pupils it takes about five rounds. The survivor tossed five heads running, and isn't magic. Someone in a big enough group nearly always will.</p>
<h2>6. Mend a bent coin (age 14 and up)</h2>
<p>Tape a small weight to a cardboard disc so that it favours one side. Estimate the bias from 50 tosses. Then use <a href="/blog/fair-result-from-a-biased-coin">von Neumann's method</a> to get fair results from it, and check them.</p>
${streak}
<h2>For your lesson plan</h2>
<ul><li>The lab saves each run as a CSV file that opens in any spreadsheet.</li><li>After one visit the site works with no internet connection.</li><li>The tossing pages need no names or logins, and results stay on the device. The home page can show Google ads, so for a classroom, link straight to the lab or the games.</li></ul>`,
  },
  {
    slug: "easyflipping-guide", tag: "How to", date: "2026-12-31", art: `<g transform="translate(100 102) scale(.72) translate(-100 -100)">${face("wink")}</g>`,
    title: "Everything the EasyFlipping coin can do",
    desc: "A tour of EasyFlipping: four ways to throw, five metals, your own words on the coin, gut checks, reminders, games, the lab, the board and the proof set.",
    short: "Tap to toss, flick up to throw high, swipe sideways to spin, hold to wind up. Add coins with +, choose metal and design in the pocket, and find every result on your board.",
    body: `<p>EasyFlipping started as a small gold disc with the word HEADS on it. This is the second edition, and there is a lot more in it. Here is the short tour.</p>
<h2>Four throws</h2>
<ul><li><strong>Tap</strong> for a normal toss.</li><li><strong>Flick up</strong> and the coin goes as high as you flicked it.</li><li><strong>Swipe sideways</strong> and it spins on its edge before it falls.</li><li><strong>Hold</strong> to wind it up, then let go.</li></ul>
<p>With a keyboard, Space tosses and S spins. None of them changes the odds.</p>
<h2>The pocket</h2>
<p>Next to the Toss button is your coin. Press it to choose copper, silver, gold, two-metal or old copper with the green still in it. Then pick a design, or strike your own words on both sides. The sound changes with the metal.</p>
<h2>A handful</h2>
<p>Press + or double-tap the table to add coins, up to 100. With several on the table, tapping one tosses only that coin. The big button tosses them all.</p>
<h2>Decide, with a paw on it</h2>
<p><a href="/decide">Decide</a> strikes your two options onto the coin. With gut check on, Sikka covers the result and asks what you were hoping for. You can play best of three or five, send the question to a friend as a link, or put it to sleep and have it come back tomorrow.</p>
<h2>Games and the lab</h2>
<p><a href="/play">Play</a> has three short games. <a href="/lab">The lab</a> tosses up to a million coins and draws what happened.</p>
<h2>The board</h2>
<p>Every toss drops into a hole in <a href="/board">your board</a>. Swipe to turn its pages, hold a coin for its menu, and filter by side. Below it is the proof set: fifteen coins to earn, from your first toss to one that lands on its edge.</p>
<h2>Take it with you</h2>
<p>Install it from the More menu and it opens like any other app, with or without a signal. The full list of keys and gestures is on the <a href="/help">help page</a>.</p>`,
  },
];

export const postArt = (p) => `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#f0ac83"/><circle cx="100" cy="100" r="88" fill="#d4703f"/><circle cx="100" cy="100" r="82" fill="none" stroke="#f0ac83" stroke-width="4" stroke-dasharray=".1 9.4" stroke-linecap="round"/>${p.art.replace(/<(path|circle|ellipse)(?=[^>]*stroke=)(?![^>]*stroke-dasharray)/g, '<$1 class="ink" pathLength="1"')}</svg>`;
void tail; void small;
