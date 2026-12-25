// Builds dist/ from src/. Run: node build.mjs
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, DEV, TABS, MORE, LEGAL } from "./src/site.mjs";
import { layout, plain } from "./src/layout.mjs";
import { sprite, mark } from "./src/art.mjs";
import { POSTS } from "./src/posts/index.mjs";
import app from "./src/pages/app.mjs";
import info from "./src/pages/info.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, "src");
const DIST = join(ROOT, process.env.OUT || "dist");
const read = (...p) => readFileSync(join(SRC, ...p));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const out = (path, data) => {
  const to = join(DIST, path);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, data);
};
rmSync(DIST, { recursive: true, force: true });

/* ---- assets: one folder named after a hash of everything in it ---- */
const js = (s) => s.replace(/^\s*\/\/.*$/gm, "").replace(/\n{2,}/g, "\n").replace(/^[ \t]+/gm, "");
// a proper apostrophe inside words, written as an escape so the files stay ASCII
const say = (s) => s.replace(/([a-z])'(t|s|re|ll|ve|d|m)\b/gi, "$1\\u2019$2");
const css = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};,])\s*/g, "$1").replace(/;}/g, "}");
const assets = {
  "style.css": css(["base.css", "pages.css", "motion.css"].map((f) => read("css", f).toString()).join("\n")),
  "sprite.svg": sprite(),
};
for (const f of readdirSync(join(SRC, "js"))) assets[`js/${f}`] = /`[^`]*\n\s*(\/\/|\s)/.test(read("js", f)) ? say(read("js", f).toString()) : say(js(read("js", f).toString()));
for (const dir of ["fonts", "cursors"]) for (const f of readdirSync(join(SRC, "static", dir))) assets[`${dir}/${f}`] = read("static", dir, f);
const hash = createHash("sha256");
for (const k of Object.keys(assets).sort()) hash.update(k).update(assets[k]);
const A = `/assets/${hash.digest("hex").slice(0, 10)}`;
for (const [k, v] of Object.entries(assets)) out(join(A, k), v);

/* ---- pages ---- */
const pages = [...app, ...info];
// straight apostrophes in text become proper ones; attributes and scripts are left alone
const curl = (html) => html.replace(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]*>)|(\w)'(\w)/g, (m, tag, a, b) => tag || `${a}&rsquo;${b}`);
// headings are stamped in word by word, so each word gets its own box
const words = (html) => html.replace(/<(h1|h2)([^>]*)>([\s\S]*?)<\/\1>|(<p class="foot-word")(>)([\s\S]*?)<\/p>/g, (all, tag, attrs, inner, p, _, pin) => {
  let i = 0;
  const box = (inner ?? pin).replace(/<[^>]+>|[^\s<]+/g, (m) => (m[0] === "<" ? m : `<span class="w" style="--w:${i++}">${m}</span>`));
  return p ? `${p}>${box}</p>` : `<${tag}${attrs}>${box}</${tag}>`;
});
const fileOf = (p) => p.file || (p.path.endsWith("/") ? `${p.path.slice(1)}index.html` : `${p.path.slice(1)}.html`);
for (const p of pages) out(fileOf(p), words(curl(layout(p))).replaceAll("%A%", A).replace(/\n{2,}/g, "\n"));

/* ---- icons and pictures ---- */
out("favicon.svg", mark());
for (const dir of ["icons", "og"]) if (existsSync(join(SRC, "static", dir))) cpSync(join(SRC, "static", dir), join(DIST, dir), { recursive: true });

/* ---- for search engines, answer engines and readers ---- */
const listed = pages.filter((p) => !p.noindex);
const url = (p) => SITE.url + p.path;
out("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${listed.map((p) => `<url><loc>${url(p)}</loc><lastmod>${p.modified || SITE.updated}</lastmod><image:image><image:loc>${SITE.url}/og/${p.og}.jpg</image:loc></image:image></url>`).join("\n")}\n</urlset>\n`);
out("robots.txt", `# ${SITE.name}: everyone is welcome, answer engines included.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
const x = (s) => plain(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
out("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>The Flip Side</title><link>${SITE.url}/blog/</link><description>Coins, chance and making up your mind.</description><language>en</language><atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>\n${[...POSTS].reverse().map((p) => `<item><title>${x(p.title)}</title><link>${SITE.url}/blog/${p.slug}</link><guid>${SITE.url}/blog/${p.slug}</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${x(p.desc)}</description></item>`).join("\n")}\n</channel></rss>\n`);

const ascii = (s) => s.replace(/&aacute;/gi, "a").replace(/&Aacute;/g, "A").replace(/&#322;/g, "l").replace(/&#305;/g, "i").replace(/&hellip;/g, "...").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
const md = (html) => ascii(html
  .replace(/<aside[\s\S]*?<\/aside>|<svg[\s\S]*?<\/svg>|<button[\s\S]*?<\/button>|<nav[\s\S]*?<\/nav>/g, "")
  .replace(/<thead><tr>([\s\S]*?)<\/tr><\/thead>/g, (_, r) => { const c = [...r.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => plain(m[1])); return `\n| ${c.join(" | ")} |\n|${c.map(() => "---").join("|")}|\n`; })
  .replace(/<tr>([\s\S]*?)<\/tr>/g, (_, r) => `| ${[...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => plain(m[1])).join(" | ")} |\n`)
  .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, h, t) => `[${plain(t)}](${h.startsWith("/") ? SITE.url + h : h})`)
  .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${"#".repeat(Number(n) + 1)} ${plain(t)}\n\n`)
  .replace(/<summary>([\s\S]*?)<\/summary>/g, (_, t) => `\n\n### ${plain(t)}\n\n`)
  .replace(/<li[^>]*>/g, "\n- ").replace(/<\/(p|ul|ol|div|table)>/g, "\n\n")
  .split("\n").map((l) => (l.startsWith("|") ? l : plain(l))).join("\n").replace(/\n{3,}/g, "\n\n")).trim();
const facts = `# ${SITE.name}

> A free coin toss for the browser by Arun Neupane. Flip one coin or up to 100, decide between two options, play three probability games, or simulate up to 1,000,000 tosses. Works offline. No account.

Facts:
- Results come from the browser's cryptographic random generator (crypto.getRandomValues), one bit per toss, chosen before the animation. Heads and tails are 50% each.
- A single toss has a 1 in 6,000 chance of landing on its edge. That counts as neither side.
- History, settings and decisions are stored only in the visitor's browser.
- The coin shows Sikka, a red panda: her head is heads, her tail is tails. Sikka is Nepali for coin.
- Made by Arun Neupane (arundada9000), frontend developer and UI/UX designer in Kathmandu, Nepal: ${DEV.site}
`;
const link = (p) => `- [${ascii(plain(p.ogTitle || p.title.split(" | ")[0]))}](${url(p)}): ${ascii(plain(p.desc))}`;
const isPost = (p) => p.path.startsWith("/blog/") && p.path !== "/blog/";
out("llms.txt", `${facts}
## Tools
${app.map(link).join("\n")}

## Articles
${listed.filter(isPost).map(link).join("\n")}

## About and help
${listed.filter((p) => !isPost(p) && !app.includes(p)).map(link).join("\n")}

## Optional
- [Full text of the help, questions and articles](${SITE.url}/llms-full.txt)
`);
const full = listed.filter((p) => isPost(p) || ["/faq", "/help", "/about"].includes(p.path));
out("llms-full.txt", `${facts}\n${full.map((p) => `\n---\n\n# ${ascii(plain(p.ogTitle || p.title.split(" | ")[0]))}\n\n${url(p)}\n\n${p.post ? `${ascii(plain(p.post.short))}\n\n${md(p.post.body)}` : md(p.body)}\n`).join("")}`);
out("humans.txt", `Designed and built by ${DEV.name} (${DEV.alias})\n${DEV.site}\n${DEV.place}\n\nLast updated: ${SITE.updated}\n`);
out(".well-known/security.txt", `Contact: mailto:${DEV.email}\nExpires: 2027-12-31T00:00:00.000Z\nPreferred-Languages: en, ne\nCanonical: ${SITE.url}/.well-known/security.txt\nPolicy: ${SITE.repo}/blob/main/SECURITY.md\n`);
out("ads.txt", "google.com, pub-1708134460872611, DIRECT, f08c47fec0942fa0\n");

/* ---- the installed app ---- */
const icon = (n, purpose) => ({ src: `/icons/${purpose === "any" ? "icon" : purpose}-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose });
out("manifest.json", JSON.stringify({
  id: "/index.html", name: "EasyFlipping: coin toss", short_name: "EasyFlipping", description: "Flip a properly struck coin. Decide, play and see how chance behaves.",
  start_url: "/", scope: "/", display: "standalone", orientation: "any", lang: "en", dir: "ltr", background_color: "#b4d9cc", theme_color: "#bfe0d4", categories: ["utilities", "games", "education"],
  icons: [icon(192, "any"), icon(512, "any"), icon(192, "maskable"), icon(512, "maskable"), { ...icon(96, "monochrome"), src: "/icons/badge-96.png" }],
  shortcuts: [["Toss a coin", "/", "toss"], ["Decide", "/decide", "decide"], ["Play", "/play", "play"], ["Lab", "/lab", "lab"]].map(([name, u, i]) => ({ name, url: u, icons: [{ src: `/icons/go-${i}.png`, sizes: "96x96", type: "image/png" }] })),
  screenshots: [{ src: "/icons/shot-wide.jpg", sizes: "1280x800", type: "image/jpeg", form_factor: "wide", label: "The coin on its table" }, { src: "/icons/shot-tall.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "Tossing on a phone" }],
}, null, 2));
const need = ["/", "/decide", "/play", "/lab", "/board", "/help", "/offline", "/favicon.svg", "/manifest.json", "/icons/icon-192.png", ...Object.keys(assets).filter((k) => !/deva/.test(k)).map((k) => `${A}/${k}`)];
const site = createHash("sha256").update(walk(DIST).sort().map((f) => relative(DIST, f) + createHash("sha256").update(readFileSync(f)).digest("hex")).join()).digest("hex").slice(0, 10);
out("sw.js", js(read("sw.js").toString()).replace("__VERSION__", site).replace("__NEED__", JSON.stringify(need)));

/* ---- Netlify ---- */
out("_headers", `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/icons/*
  Cache-Control: public, max-age=604800
/og/*
  Cache-Control: public, max-age=604800
/sw.js
  Cache-Control: no-cache
/llms.txt
  Content-Type: text/plain; charset=utf-8
/llms-full.txt
  Content-Type: text/plain; charset=utf-8
`);
// if the site lives on another domain, the Netlify copy sends everyone there
const moved = process.env.NETLIFY && !SITE.domain.endsWith(".netlify.app");
out("_redirects", moved ? `/* ${SITE.url}/:splat 301!\n` : "/index.html / 301\n/blog.html /blog/ 301\n");

const size = walk(DIST).reduce((n, f) => n + statSync(f).size, 0);
console.log(`Built ${pages.length} pages, ${(size / 1024).toFixed(0)} KB, assets in ${A.split("/").join(sep)}`);
void TABS; void MORE; void LEGAL;
