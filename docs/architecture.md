# How it is built

`node build.mjs` writes the whole site to `dist/`. No framework and no packages.

## The build

1. Joins and trims the CSS, trims the JS, and puts both with the fonts, cursors and icon sprite in `/assets/<hash>/`. The hash covers all of them, so they can be cached for ever.
2. Renders each page through `src/layout.mjs`, which adds the header, footer, meta tags and structured data. `%A%` in a template becomes the assets folder.
3. Writes `sitemap.xml`, `robots.txt`, `feed.xml`, `llms.txt`, `llms-full.txt`, `manifest.json`, `sw.js`, `security.txt` and the host's header rules.

The site's address comes from `src/site.mjs`: `SITE_URL` if set, then Vercel's production domain, then the Netlify address. A Netlify build that is told about another domain redirects everything there.

## The browser side

| File | Job |
|---|---|
| `chance.js` | All randomness and probability. No DOM, fully tested. |
| `faces.js`, `relief.js` | Draws a design, then presses it into a height map. The second half runs in a worker. |
| `coin3d.js` | The WebGL2 renderer: table, shadows, coins. |
| `stage.js` | A table with coins on it: flights, camera, gestures. Falls back to 2D. |
| `sound.js` | Synthesised sound and vibration patterns. |
| `ui.js` | Sheets, alerts, menus, toasts, switches. |
| `shell.js` | What every page shares: theme, shortcuts, settings, reminders, install. |
| `motion.js` | Arrivals, scroll-driven parts, press rings, flecks. Decoration only. |
| `store.js` | Everything saved, under `easyflipping.v2` in local storage. |
| `toss.js`, `decide.js`, `play.js`, `lab.js`, `board.js`, `page.js` | One per page. |

### A toss

`toss.js` asks the stage, the stage asks `chance.js`, and only then is a flight planned. A plan is a function of time that ends flat on the chosen side. A second press in mid-air is ignored.

### Offline

Pages are network first, with a 3.5 second limit before the saved copy is used. Assets are cache first, which is safe because their folder name changes. Articles you have opened stay readable offline after an update.

## Tests

- `test/chance.test.mjs`: fairness, runs, Penney's odds against known values.
- `test/site.test.mjs`: links, titles, structured data, sitemap, icons, ASCII, size limits.
- `test/browser.mjs`: gestures, games, decisions, offline, small screens, reduced motion, no WebGL, broken storage.
