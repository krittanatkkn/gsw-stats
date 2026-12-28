# GSW Stats

Unofficial, static Golden State Warriors statistics site. The owner is learning: explain in plain language and say exactly what to click or type. Start by reading HANDOFF.md.

## Commands

- `npm run dev` / `npm run build` / `npm run preview`
- `npm test` (Vitest) and `npm run typecheck`
- `npm run data` refreshes `public/data`

On the owner's laptop Node is not on PATH. In Git Bash, first run `export PATH="$LOCALAPPDATA/Programs/nodejs:$PATH"`. There is no `gh` or Python.

## Folder map

- `scripts/data/`: `config` (URLs, seasons), `download`, `transform` (CSV to our shapes, validation), `store` (files), `pipeline` (safety rules), `refresh` (entry point)
- `public/data/`: `meta.json` and `{season}/games|team-games|players|player-games.json`. Written by the script. Never edit by hand
- `src/lib/`: types and calculations shared by the site, script and tests
- `src/pages/`, `src/components/`: what visitors see. `src/lib/format.ts` has the date and number helpers
- `.github/workflows/daily.yml`: daily refresh, and publish on every push to `main`. Explained in `docs/daily-refresh.md`
- `tests/`: `acceptance` checks real saved data; the others use made-up data
- `.wiki/`: decisions, data notes and lessons. `docs/prompts/`: the original request

## Data traps

- Seasons are named by the year they end: 2027 is 2026-27
- Warriors are team 9 in ESPN files, 1610612744 in the shots file
- `season_type`: 2 regular, 3 playoffs, 5 play-in. Never mix them in one average
- Blank `minutes` means did not play. Do not rely on `did_not_play`
- `date` is UTC and `game_date` is US Eastern. We show Pacific
- Postponed games stay in the schedule. Use `countsAsGame`
- ESPN `athlete_id` is not the shots file's `person_id`. See the wiki before linking them
- Percentages are total made / total attempted, never an average of game percentages
- Missing is `null` and shows as "No data". Never turn it into 0 and never invent a number
- Do not use stats.nba.com, cdn.nba.com, site.api.espn.com or balldontlie for the refresh

## Rules

- Zero cost, no server, no iframes, no API keys, no logos or player photos
- Never commit secrets, raw CSV or spreadsheets, personal data, or the owner's Google Sheet link
- Every chart: title, units, tooltip, table view, not color alone. Filters live in the URL. Load the `dataviz` skill before chart work
- Show dates and numbers through shared helpers in `src/lib`

## Git

- Small (typo, color, text): `main`. Medium: `update/vX.Y.0-name`. Major: `major/vX.0.0-name`. The end of a phase is at least Medium
- Medium and Major need a pull request and a CHANGELOG.md entry a fan could understand
- Show the owner a summary before any push. Never merge or force-push without their approval
- After an approved merge: tag the version and publish a GitHub Release with the same notes
- Commit with the GitHub no-reply email already set in this repository

## Definition of done

1. `npm test` and `npm run build` pass
2. Checked in the browser at desktop and 375 px, light and dark, and by keyboard
3. Loading, empty and error states work
4. CHANGELOG.md, HANDOFF.md and the wiki are up to date
5. The owner has seen it and approved
