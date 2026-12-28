# GSW Stats

An unofficial fan website with interactive Golden State Warriors statistics. It is free, static and has no ads or tracking.

**Status:** Phase 1 (foundation) is built. The first real page, Overview, comes in Phase 2.

## Run it on your computer

You need [Node.js](https://nodejs.org) 24 or newer.

| Type this | What it does |
|---|---|
| `npm install` | Installs the tools (first time only) |
| `npm run dev` | Opens a local copy that updates as you edit |
| `npm run data` | Downloads new results into `public/data` |
| `npm test` | Checks the data and the code |
| `npm run build` | Builds the finished site into `dist` |

## Data

Results come from [SportsDataverse](https://github.com/sportsdataverse/sportsdataverse-data), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We keep only the Warriors' games and the columns we use. A missing value is shown as "No data", never as zero.

## Not official

This is a fan project. It is not affiliated with the NBA or the Golden State Warriors, and it uses no team logos or player photos.
