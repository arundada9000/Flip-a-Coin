# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-31

The second edition. Rebuilt from the ground up under one name, EasyFlipping.

### Added
- A coin struck in relief and lit in WebGL, in five metals and five designs, with your own words on it. A flat version stands in where there is no WebGL.
- Four throws: tap, flick, spin, and hold to wind up.
- Decide, with gut check, best of 3 or 5, links to share, and saved questions with reminders and calendar files.
- Three games, a lab for up to 1,000,000 tosses, a board of every result with CSV export, and a proof set.
- Sikka the red panda, a light and a dark side, and sounds made live in the browser.
- Motion throughout: a scrolled flight on the front page, headings stamped in, lines that draw themselves, and page changes that carry the coin across. All of it respects reduced motion.
- Twelve articles, a guide, questions, about, developer, terms and changelog pages, plus 404 and offline pages.
- Keyboard shortcuts, touch gestures, a context menu, and installable app shortcuts.
- Structured data, share images, sitemap, RSS, `llms.txt` and `llms-full.txt`.
- Tests for the maths, the built pages, and real use in Chrome.

### Changed
- The site is now built from `src/` into `dist/` by one script with no dependencies.
- Canonical addresses follow the production domain.

### Fixed
- Pressing a coin twice in mid-air counted two results and scrambled the flight.
- Adding a very large number of coins froze the page.
- The service worker served its first copy for ever, so returning visitors never saw updates.
- Results were lost on reload.
- The page said betting on the starting side wins about 8 more tosses than it loses in 1,000. It is 16.

### Removed
- The phone number that was in the README and the page data.

## [1.0.0] - 2025-01-01

- Gold and silver coins, a toss and a spin, several coins at once, a running count, sound, full screen and offline support.
