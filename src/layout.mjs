import { SITE, DEV, TABS, MORE, LEGAL } from "./site.mjs";
import { mark, faceSvg, tailSvg } from "./art.mjs";

export const icon = (id, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="%A%/sprite.svg#${id}"/></svg>`;
export const mini = (side, cls = "") => `<svg class="mini ${cls}" aria-hidden="true"><use href="%A%/sprite.svg#${side.toLowerCase()}"/></svg>`;
export const esc = (s) => String(s).replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/&rsquo;/g, "'").replace(/&[lr]dquo;/g, '"').replace(/&ndash;/g, "-").replace(/&times;/g, "x").replace(/&frac12;/g, "1/2").replace(/&scaron;/g, "s").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&middot;/g, "-").replace(/\s+/g, " ").trim();
export { plain };

export const personLd = {
  "@type": "Person", "@id": `${DEV.site}/#person`, name: DEV.name, alternateName: DEV.alias, url: DEV.site,
  jobTitle: "Frontend Developer and UI/UX Designer", address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
  sameAs: DEV.links.map(([, u]) => u),
};
const siteLd = { "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, alternateName: ["Easy Flipping", "EasyFlipping coin toss"], url: `${SITE.url}/`, inLanguage: "en", publisher: { "@id": personLd["@id"] } };

const BOOT = `(function(){var d=document.documentElement;d.classList.add("js");var s="auto";try{var v=JSON.parse(localStorage.getItem("easyflipping.v2")||"{}");s=v.settings&&v.settings.side||"auto";if(v.settings&&v.settings.cursor===false)d.classList.add("plain-cursor")}catch(e){}
if(s==="auto")s=matchMedia("(prefers-color-scheme: dark)").matches?"tails":"heads";d.dataset.side=s;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=s==="tails"?"#0c211d":"#bfe0d4";
try{if(d.dataset.home&&!sessionStorage.getItem("ef.in")){d.classList.add("splash");sessionStorage.setItem("ef.in","1")}}catch(e){}
addEventListener("pagereveal",function(e){try{var a=window.navigation&&navigation.activation,f=a&&a.from&&a.from.url&&new URL(a.from.url).pathname;if(!e.viewTransition||!f)return;var o=["/","/decide","/play","/lab","/board"],i=o.indexOf(f),j=o.indexOf(location.pathname);if(i>-1&&j>-1&&i!==j)d.dataset.go=j>i?"next":"prev";var w=location.pathname==="/blog/"&&document.querySelector('a.flip[href="'+f+'"] .well');if(w)w.style.viewTransitionName="postart";e.viewTransition.finished.finally(function(){delete d.dataset.go;if(w)w.style.viewTransitionName=""})}catch(x){}})})()`;

function header(path) {
  const here = (p) => (p === path || (p !== "/" && path.startsWith(p.replace(/\/$/, "") + "/")) ? ' aria-current="page"' : "");
  return `<header class="top">
<a class="brand" href="/" aria-label="EasyFlipping home">${mark()}<span>EasyFlipping</span></a>
<nav class="tabs" aria-label="Main">${TABS.map(([p, n]) => `<a href="${p}"${here(p)}>${n}</a>`).join("")}<a href="/blog/"${here("/blog/")}>Blog</a><a href="/help"${here("/help")}>Help</a></nav>
<div class="tools">
<button type="button" class="tool" data-do="sound" aria-label="Sound">${icon("sound")}</button>
<button type="button" class="tool" data-do="side" aria-label="Turn the site over to its other side">${icon("side")}</button>
<button type="button" class="tool" data-do="more" aria-label="More pages and settings" aria-haspopup="dialog">${icon("more")}</button>
</div><i class="roller" aria-hidden="true"></i></header>`;
}

const bottom = (path) => `<nav class="dockbar" aria-label="App">${TABS.map(([p, n, i]) => `<a href="${p}"${p === path ? ' aria-current="page"' : ""}><span>${icon(i)}</span>${n}<b class="dot" data-badge="${i}" hidden></b></a>`).join("")}</nav>`;

const footer = () => `<footer class="foot">
<div class="foot-tail" aria-hidden="true">${tailSvg()}</div>
<div class="foot-in">
<div class="foot-lead"><p class="foot-word">You&rsquo;ve reached<br>the tail end.</p><p>A free coin with a red panda on it. No account, and your tosses stay on this device.</p></div>
<nav aria-label="Coin tools"><h2>The coin</h2>${TABS.map(([p, n]) => `<a href="${p}">${{ Toss: "Toss a coin", Decide: "Decide between two", Play: "Games", Lab: "Probability lab", Board: "Your board" }[n]}</a>`).join("")}</nav>
<nav aria-label="Reading and help"><h2>The flip side</h2>${MORE.map(([p, n]) => `<a href="${p}">${n}</a>`).join("")}</nav>
<nav aria-label="Legal and source"><h2>Small print</h2>${LEGAL.map(([p, n]) => `<a href="${p}">${n}</a>`).join("")}<a href="${SITE.repo}" target="_blank" rel="noopener">Source on GitHub</a><a href="/feed.xml">RSS feed</a></nav>
</div>
<div class="moneyer"><a class="moneyer-mark" href="/developer" aria-label="About the developer, Arun Neupane"><b>AN</b></a>
<p><strong>Struck by <a href="/developer">Arun Neupane</a></strong><br>Frontend developer and UI/UX designer in Kathmandu, Nepal. <a href="${DEV.site}" target="_blank" rel="noopener me">arundada9000.vercel.app</a></p>
<p class="moneyer-links">${DEV.links.slice(0, 5).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener me">${n}</a>`).join("")}<a href="mailto:${DEV.email}">Email</a></p>
<p class="copy">&copy; 2026 Arun Neupane. All rights reserved.</p></div></footer>`;

export function layout(page) {
  const { path, title, desc, body, schema = [], script, bodyClass = "", crumbs, noindex, type = "website", published, modified, stage } = page;
  const canonical = SITE.url + path;
  const og = `${SITE.url}/og/${page.og || "home"}.jpg`;
  const graph = [
    siteLd, personLd,
    ...(crumbs ? [{ "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...crumbs].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + p })) }] : []),
    ...schema,
  ];
  return `<!doctype html>
<html lang="en"${path === "/" ? ' data-home="1"' : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#bfe0d4">
<script>${BOOT}</script>
<link rel="preload" href="%A%/fonts/khand-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="%A%/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="%A%/style.css">
${script ? `<link rel="modulepreload" href="%A%/js/${script}.js"><link rel="modulepreload" href="%A%/js/shell.js"><link rel="modulepreload" href="%A%/js/store.js">${stage ? '<link rel="modulepreload" href="%A%/js/stage.js"><link rel="modulepreload" href="%A%/js/coin3d.js"><link rel="modulepreload" href="%A%/js/faces.js">' : ""}` : ""}
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">`}
<meta name="author" content="${DEV.name}">
<meta name="google-site-verification" content="${SITE.verify}">
<meta name="google-adsense-account" content="${SITE.adsense}">
${path === "/" ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsense}" crossorigin="anonymous"></script>` : ""}
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(page.ogTitle || title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(page.ogAlt || "A struck coin on an engraved green table")}">
${published ? `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified || published}"><meta property="article:author" content="${DEV.site}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@arundada9000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/icon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<link rel="alternate" type="application/rss+xml" title="The Flip Side" href="/feed.xml">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="EasyFlipping">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*.xml"}}]},"eagerness":"moderate"}]}</script>
</head>
<body class="${bodyClass}">
${path === "/" ? `<div class="splash-card" aria-hidden="true"><div class="die"></div><div class="splash-coin">${mark()}</div><i></i></div>` : ""}
<a class="skip" href="#main">Skip to the content</a>
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${bottom(path)}
<button type="button" class="roll-up" data-do="top" aria-label="Back to the top" hidden><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="roll-rail" cx="32" cy="32" r="29"/><circle class="roll-fill" cx="32" cy="32" r="29" pathLength="100"/></svg>${mini("H")}${mini("T")}</button>
<div class="live" role="status" aria-live="polite" id="live"></div>
<noscript><p class="noscript">The coin needs JavaScript to flip. Everything written on this page works without it.</p></noscript>
<script type="module" src="%A%/js/${script || "page"}.js"></script>
<script type="module" src="%A%/js/motion.js"></script>
</body>
</html>`;
}

export const crumbsHtml = (list) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${list.map(([n, p], i) => (i === list.length - 1 ? `<span aria-current="page">${n}</span>` : `<a href="${p}">${n}</a>`)).join("")}</nav>`;

export const faqLd = (list) => ({ "@type": "FAQPage", mainEntity: list.map(([q, a]) => ({ "@type": "Question", name: plain(q), acceptedAnswer: { "@type": "Answer", text: plain(a) } })) });
export const faqHtml = (list) => `<div class="qa">${list.map(([q, a]) => `<details><summary>${q}${mini("H")}</summary><div>${a.startsWith("<") ? a : `<p>${a}</p>`}</div></details>`).join("")}</div>`;
export { faceSvg };
