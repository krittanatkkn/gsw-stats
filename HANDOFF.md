# Handoff

Updated 2026-12-28.

## Current phase

Phase 1 (foundation) is built on branch `update/v0.1.0-foundation`. It needs the owner's review and merge.

## What works

- `npm run data` saves 2015-16 and 2026-27 (regular season, play-in and playoffs)
- A failed, malformed or shrunken download leaves the saved files alone and exits with an error
- All owner acceptance tests pass. Players' points equal the team score in every saved game
- A placeholder page shows the record, latest result, update time and a stale-data warning

## Next: Phase 2 (v0.1.0)

1. Overview page: record, last 10, next game, points for and against, team leaders. Add ECharts
2. One GitHub Actions workflow, daily at 17:47 UTC and on manual start: refresh, test, commit if changed, build, deploy
3. Owner turns on Pages: repository Settings > Pages > Source: GitHub Actions
4. Write down how to re-enable the schedule each October

## Decided

- Refresh at 17:47 UTC instead of 14:17, because the source often finishes later
- Keep height, weight, experience and school from the owner's sheet in a separate file (Phase 3). No birth dates. No salaries without a source to credit
- No preseason or Summer League. Play-in games are their own category
- The old demo site stays online unchanged. The new site uses the free github.io address

## Open questions

- None blocking. The custom domain is a decision for after v1.0.0
