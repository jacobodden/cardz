# Architecture

A local-first scorekeeper: a static React app that keeps every session in the browser's IndexedDB. No server, no sync, no sign-in.

> [!NOTE]
> `CLAUDE.md` at the repo root holds the working rules for Claude Code: conventions, tests, baselines and the commands to use. This page is the overview.

## Stack

- **UI**: Vite, React 19, React Router, Tailwind CSS v4 (`@theme` tokens, no config file)
- **Storage**: Dexie.js over IndexedDB; components read with `useLiveQuery`
- **Offline**: PWA via `vite-plugin-pwa`, auto-updating service worker that precaches the build
- **Hosting**: GitHub Pages under the `/cardz/` base path
- **Tests**: Vitest + fake-indexeddb (unit), Playwright (e2e and visual)
- **Lint**: oxlint

## Source layout

- `src/`
  - `main.tsx, App.tsx` - app entry, router, 404 redirect restore
  - `index.css` - Tailwind setup and theme tokens
  - `themes.ts` - color theme registry
  - `changelog.ts` - What's new entries (drive the update toast)
  - `components/` - Layout, ThemePicker, the felt portals, CardTile, toasts
  - `celebration/` - winner burst particles (pure)
  - `pages/` - HomePage, NewSessionPage, SessionPage, ChangelogPage
  - `games/` - one pure module per game + registry
    - `types.ts` - the CardGame interface
    - `upanddown.ts, payme.ts, points.ts` - High/Low Score
    - `standings.ts` - totals and ranking
  - `db/`
    - `dexie-db.ts` - CardzDB schema, the shared db, dbReady (seeds on load)
    - `seed.ts` - upserts game definitions by slug
    - `sessions.ts, rounds.ts` - data access helpers
- `tests/`
  - `unit/` - games, db helpers, themes
  - `e2e/` - functional Playwright tests
  - `visual/` - screenshot baselines
  - `design-history/` - capture for the design history in the wiki

## Routes

| Path | Page | What it does |
|---|---|---|
| `/` | `HomePage` | Active and finished sessions |
| `/sessions/new` | `NewSessionPage` | Pick a game, add players, set options |
| `/sessions/:id` | `SessionPage` | Standings, current round entry, round history |
| `/changelog` | `ChangelogPage` | What's new: entries from `src/changelog.ts` |

Pages can fill a bar stuck to the bottom of the screen with `PageFooter` (Home uses it for What's new); the page scrolls behind it. The app shell is `min-h-dvh`, not `100vh`, which in mobile Safari is taller than the visible area.

The router uses `basename={import.meta.env.BASE_URL}`. GitHub Pages has no SPA fallback, so `public/404.html` stores the requested path in `sessionStorage` and redirects to `/cardz/`, where the app restores it.

## Data model

One Dexie database, `cardz`, with five tables:

```
games     ++id, &slug, name, description, min_players, max_players, config_schema
sessions  ++id, game_id, title, status, config_json, created_at
players   ++id, session_id, name, order_index
rounds    ++id, session_id, round_number, data_json
scores    ++id, round_id, player_id, score, data_json
```

A session belongs to a game and has players and rounds; each round has one score per player. `data_json` holds game-specific values, such as a round's trump or a player's bid. Game definitions live in code, and `seed.ts` upserts them into `games` on every load so updates reach installed copies.

## Games

Each game is a pure module implementing `CardGame` (`src/games/types.ts`) and registered by slug in `src/games/index.ts`. The main hooks:

- `getRounds(playerCount, config)`: the round plan. Fixed games (Up and Down, Pay Me) generate every round up front; open games (High and Low Score) add rounds as they are played.
- `getRoundSchema(round)`: the inputs to collect per player or per round.
- `computeScore(meta, inputs)`: turn inputs into scores.
- Optional `validateRound` (e.g. the hook rule), `getRoundInfo` (chips like trump or wilds), `getDefaultConfig` and `getConfigLimits` (a lower config maximum for the number of players, such as the Up and Down peak).

`usesDealer` games store each round's dealer as `data.dealer_player_id` (helpers in `src/games/dealer.ts`), starting from the New game **First dealer**. Fixed games set every round's dealer up front. Open games pass the deal to the next seat when a round is submitted, and `setDealer` (`src/db/rounds.ts`) moves it for the round in play. The Session page marks the dealer with a **D** chip on their player card in every `usesDealer` game; in open games the other cards get a faint **D** that calls `setDealer`. Undo restores the dealer with the round. The shared `getRoundInfo(game, ...)` in `src/games/types.ts` puts the dealer chip first in the round line, so games don't add it.

To add a game: write the module, register it, add unit tests in `tests/unit/` and a rules page in [`docs/games/`](games/index.md).

## Design

The UI is the **Card Table** design: a felt band across the top holds the page title and the current round, with the standings and score entry below it on the table. It is built for phones first and also works on desktop.

- **Light and dark mode**: follows the system by default; the moon/sun button in the header switches it.
- **Color themes**: Felt, Midnight, Ocean, Ember, Graphite, Bagel and Skol, picked from the palette button in the header. Mode and theme are independent and remembered on the device.
- **Design history**: dated screenshots of how the app has looked over time are in the [design history](https://devbox.dwelf-daggertooth.ts.net:9443/jodden/cardz/wiki/Design-History).

> [!NOTE]
> The app has its own color themes. They are not tied to the Worn Hoodie design system that the other projects use.

## Themes

Light/dark mode and the color theme are independent. Mode is the `.dark` class on `<html>`, stored in `localStorage('theme')`. The color theme is `data-palette` on `<html>`, stored in `localStorage('palette')`, with each theme's tokens in `src/index.css` and its entry in `src/themes.ts`. A startup script in `index.html` applies both before first paint, using the registry that `vite.config.ts` injects. `Layout.tsx` keeps `<meta name="theme-color">` in step with the felt color.

The header is always felt and pinned to the top. Installed on iOS, the app draws under a transparent status bar (`black-translucent`, `viewport-fit=cover`) and the header pads by `env(safe-area-inset-top)`, so the status bar shows the theme's felt with no seam. Page gutters use the `safe-x` utility to clear the notch in landscape.

### Winner celebration

When a game ends on screen (Finish, or the last Up & Down round), `SessionPage` pops a burst from the winner's trophy. The particles are pure functions in `src/celebration/particles.ts` (unit tested), drawn on a full-screen canvas by `components/Celebration.tsx`. A theme's `celebration` field picks the burst: confetti by default, seeds for Bagel, footballs for Skol. Opening a game that already finished does not pop; tapping the trophy pops again. The automatic pop is skipped under `prefers-reduced-motion`, which the visual tests turn on so snapshots stay still.

## PWA and icons

The manifest and service worker are configured in `vite.config.ts`. After the auto-updating service worker installs a new build and reloads, `UpdateToast` shows "Cardz updated" once, with a link to What's new, when `src/changelog.ts` has a newer top entry than the one saved in `localStorage('lastSeenUpdate')`. Fresh installs see no toast, and builds with no new entry update quietly. Install icons are generated from `public/pwa-icon.png` with `npm run generate-pwa-assets`. The header logo is a separate transparent image, `public/app-logo.png`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server at `localhost:5173` |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run oxlint |
| `npm run test:unit` | Unit tests (Vitest) |
| `npm run test:unit:watch` | Unit tests in watch mode |
| `npm run test:e2e` | Functional tests (Playwright, phone and desktop) |
| `npm run test:visual` | Screenshot tests, inside the Playwright container (needs podman or docker) |
| `npm run test:visual:update` | Accept intentional screenshot changes, also in the container |
| `npm test` | All Playwright tests on the host (visual ones may differ from the container baselines) |
| `npm run test:ui` | Playwright UI mode |
| `npm run design:capture` | Capture a dated design-history milestone into the wiki clone (`../wiki`) |
| `npm run design:index` | Write the wiki's design-history page again without capturing |
| `npm run generate-pwa-assets` | Regenerate install icons and favicons from `public/pwa-icon.png` |

## Tests and CI

| Suite | Command | Covers |
|---|---|---|
| Unit | `npm run test:unit` | Scoring, standings, db helpers, theme registry and contrast |
| E2E | `npm run test:e2e` | Flows on a phone and a desktop viewport |
| Visual | `npm run test:visual` | Screenshot baselines, run in the pinned Playwright container |

`.forgejo/workflows/test.yml` runs on Forgejo, on devbox's runner (`devbox-home`), for every pull request and push to `main`. It runs lint, unit, build and e2e, plus the visual suite inside the same container image used locally, so baselines match. `tests/unit/ci.test.ts` checks that image tag. GitHub runs no tests; Forgejo ignores `.github/workflows/`.

## Deployment

`.github/workflows/deploy.yml` builds on every push to `main` and publishes `dist/` to GitHub Pages (Settings -> Pages -> Source: GitHub Actions).
