# Cardz

A local-first, installable PWA card game scorekeeper. Track sessions, players, rounds, and scores for your favorite card games.

[Hosted on GitHub Pages](https://jacobodden.github.io/cardz/). No server, no sync, no sign-in: all data stays in your browser (IndexedDB via Dexie.js).

## Games

- [**Up and Down the River**](docs/games/up-and-down.md): trick-taking; bid the exact number of tricks you will win. Highest total wins.
- [**Pay Me**](docs/games/pay-me.md): Contract Rummy over 11 rounds. Lowest total wins.
- [**High Score**](docs/games/high-score.md): open-ended points for any game where the highest total wins.
- [**Low Score**](docs/games/low-score.md): open-ended points for any game where the lowest total wins.

![A Cardz session in progress](docs/images/session-active-desktop-dark.jpg)

Built with Vite, React 19, Tailwind CSS v4 and Dexie.js. `npm install`, then `npm run dev` (localhost:5173); `npm run test:unit` and `npm run test:e2e` for the tests. Every script is listed in [Architecture](docs/architecture.md#scripts).

## Docs

Start at [docs/index.md](docs/index.md): game rules and architecture (with the design, scripts, tests and CI). The design history and earlier planning notes are in the [wiki](https://devbox.dwelf-daggertooth.ts.net:9443/jodden/cardz/wiki).
