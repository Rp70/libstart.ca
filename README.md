# LibStart

A static guide that helps newcomers and residents find a public library in Canada and get a card.
It is independent and not affiliated with any library or government. English (`/en/`) and French (`/fr/`).

Built with [Astro](https://astro.build) and Tailwind CSS. Needs Node 22.12 or newer.

```sh
npm ci
npm run dev        # local development
npm run build      # static site in dist/
npm run check      # type check
npm run test:unit  # import, search, map, quiz and bingo tests
npm run test:e2e   # Playwright journeys and axe accessibility (run `npx playwright install chromium` once)
```

Extras, linked from the home page and footer: a library map (no map service; open data placed by postal code area),
a quiz and bingo cards. Quiz text must match what the site already says; bingo ticks stay in `localStorage`.

## Data

- `data/sources/libraries-canada.csv`: open government data (see `data/sources/README.md` for licences).
- `npm run import` writes `src/data/libraries.json` and `public/data/index/`. Commit the results.
- `npm run import:postal -- CA.txt` rebuilds `public/data/fsa.json` from GeoNames.
- `src/data/cards.ts`: card rules read on official library pages, with link and date. Recheck before editing the date.
- Website links are kept only if they passed the status check; rejected addresses are listed in `scripts/lib.mjs`.

Libraries without an open data source (NB, NT, NU, PE, YT) show a link to the official page.
The French text is machine-written and needs review by a person.

## Hosting

`wrangler.toml` serves `dist/` as static assets (about 5,900 files). Search runs in the browser; the query is kept
in the URL fragment so it is never sent to the server.
