// The address every canonical link, sitemap entry and share image points at.
// On Vercel it is the project's production domain, whichever that is. SITE_URL overrides it.
const env = globalThis.process?.env || {};
const home = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) || "https://easyflipping.netlify.app";
const url = home.replace(/\/+$/, "");

export const SITE = {
  name: "EasyFlipping",
  url,
  domain: new URL(url).host,
  host: env.NETLIFY || url.endsWith(".netlify.app") ? { name: "Netlify", privacy: "https://www.netlify.com/privacy/" } : { name: "Vercel", privacy: "https://vercel.com/legal/privacy-policy" },
  tagline: "Heads up. Tails down. You decide.",
  updated: "2026-12-31",
  repo: "https://github.com/arundada9000/Flip-a-Coin",
  adsense: "ca-pub-1708134460872611",
  verify: "u9MIvSvtdjNvbfiVKLGy8WuFdbVe-6XRKrV7KxNPRDs",
};

export const DEV = {
  name: "Arun Neupane",
  alias: "arundada9000",
  site: "https://arundada9000.vercel.app",
  email: "arunneupane0000@gmail.com",
  place: "Kirtipur, Kathmandu, Nepal",
  links: [
    ["GitHub", "https://github.com/arundada9000"],
    ["LinkedIn", "https://www.linkedin.com/in/arundada9000"],
    ["YouTube", "https://www.youtube.com/@arundada9000"],
    ["X", "https://x.com/arundada9000"],
    ["Instagram", "https://www.instagram.com/arundada9000"],
    ["Facebook", "https://www.facebook.com/arundada9000"],
    ["TikTok", "https://www.tiktok.com/@arundada9000"],
  ],
};

export const TABS = [
  ["/", "Toss", "toss"],
  ["/decide", "Decide", "decide"],
  ["/play", "Play", "play"],
  ["/lab", "Lab", "lab"],
  ["/board", "Board", "board"],
];

export const MORE = [
  ["/help", "How to use it", "help"],
  ["/blog/", "The Flip Side blog", "blog"],
  ["/faq", "Questions", "ask"],
  ["/about", "About", "paw"],
  ["/developer", "The developer", "stamp"],
  ["/contact", "Contact", "mail"],
];
export const LEGAL = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/changelog", "What changed"],
];
