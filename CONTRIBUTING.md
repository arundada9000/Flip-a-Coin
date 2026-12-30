# Contributing

## Ask first

EasyFlipping is proprietary. Copying, changing or reusing the code needs written permission from **Arun Neupane**: [arunneupane0000@gmail.com](mailto:arunneupane0000@gmail.com). Say what you would like to do and wait for a yes.

Sending a change gives you no rights to the project, and accepted changes belong to the copyright holder.

Bug reports and ideas need no permission. [Open an issue](https://github.com/arundada9000/Flip-a-Coin/issues).

## Once you have permission

1. Branch from `main`.
2. Run `npm run dev` and make your change in `src/`. Never edit `dist/`.
3. Run `npm test` and `npm run test:browser`.
4. If you changed the art, the coin or a title, run `node scripts/pictures.mjs` to redraw the icons and share images.
5. Open a pull request against `main`.

## House rules

- **No dependencies.** The build, the dev server and the tests use only Node and Chrome.
- **ASCII in source files.** Use HTML entities or `\u` escapes. No emoji.
- **Nothing browser-default.** Dialogs, menus, switches and toasts come from `src/js/ui.js`.
- **Model it on the coin.** Before adding a new kind of element, read [docs/design.md](docs/design.md).
- **Motion is optional.** It goes in `motion.css` under `prefers-reduced-motion: no-preference`, and the page must be complete without it.
- **Fairness is not.** Results come from `src/js/chance.js`, before any animation starts.
- **Write plainly.** Short sentences, no sales talk. Factual claims in articles need a source.

## Commits

`feat:`, `fix:`, `docs:`, `test:`, `ci:` or `chore:`, then what changed.
