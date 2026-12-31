<p align="center"><img src="src/static/icons/icon-192.png" width="96" alt="EasyFlipping: a red panda struck on a copper coin"></p>

<h1 align="center">EasyFlipping</h1>

<p align="center">A coin toss with a red panda on it. Her head is heads. Her tail is tails.</p>

<p align="center"><img src="screenshots/desktop-toss.jpg" width="820" alt="The front page after a toss: a copper coin on an engraved green table"></p>

## What it does

- **Toss.** Tap, flick, swipe or hold the coin, or press Space. Up to 100 coins at once, in five metals, with your own words on them.
- **Decide.** Type two options and they get struck onto the coin. Sikka the red panda covers the result and asks which one you were hoping for.
- **Play.** Call it in the air, race Sikka in Penney's game, or spot the list of tosses that somebody made up.
- **Lab.** Toss up to a million coins and see what chance does with them.
- **Board.** Every toss drops into a collector's folder. Fifteen proof coins to earn.
- **Read.** Twelve short articles about coins, probability and deciding, with sources.

It installs as an app, works offline, needs no account, and keeps your tosses in your own browser.

| | | |
|---|---|---|
| ![Six coins on a phone](screenshots/phone-toss.jpg) | ![Choosing a metal and a design](screenshots/phone-pocket.jpg) | ![The games page, dark side](screenshots/phone-play.jpg) |

![Sikka covers the result on the Decide page](screenshots/desktop-decide.jpg)
![The lab after 1,000 tosses](screenshots/desktop-lab.jpg)

## How the toss works

One bit comes from `crypto.getRandomValues`. That is the result. The coin then flies along a path that is worked out to end on it, so the way you throw it can't change the odds. See [`src/js/chance.js`](src/js/chance.js), which is short, and [its tests](test/chance.test.mjs).

## Running it

You need Node 22 or newer. There are no packages to install.

```
npm run dev            # http://localhost:4180, rebuilds as you edit
npm test               # builds, then checks the maths and every page
npm run test:browser   # uses the site in a headless Chrome
```

## Where things are

```
build.mjs         turns src/ into dist/
src/pages/        the pages
src/posts/        the articles
src/js/           the coin, the sounds, the games, the motion
src/css/          base, pages, motion
src/art.mjs       Sikka, the icons and the logo, all as SVG
src/site.mjs      name, address and developer details, in one place
scripts/          dev server, headless Chrome driver, picture maker
test/             maths, built pages, real browser
docs/             how it is built and why it looks like this
```

More in [docs/architecture.md](docs/architecture.md) and [docs/design.md](docs/design.md).

## Deploying

Vercel reads [`vercel.json`](vercel.json) and Netlify reads [`netlify.toml`](netlify.toml). Both run the build and publish `dist/`. On Vercel, canonical links, the sitemap and share images use the project's production domain by themselves. Set `SITE_URL` to override it.

## The developer

**Arun Neupane** is a frontend developer and UI/UX designer in Kathmandu, Nepal, and co-founder of [Grooma](https://groomabooking.online) and [YourSarathi](https://yoursarathi.app).

[Portfolio](https://arundada9000.vercel.app) | [GitHub](https://github.com/arundada9000) | [LinkedIn](https://www.linkedin.com/in/arundada9000) | [YouTube](https://www.youtube.com/@arundada9000) | [X](https://x.com/arundada9000) | [Instagram](https://www.instagram.com/arundada9000) | [Email](mailto:arunneupane0000@gmail.com)

> I like to code till I don't like to code. (It never happens.)

## Licence

All rights reserved. The site is free to use. The code is here to read, and any other use of it needs written permission: see [LICENSE](LICENSE) and [CONTRIBUTING.md](CONTRIBUTING.md). The fonts are under the SIL Open Font License: see [docs/fonts](docs/fonts.md).
