# Handoff

Updated 2026-12-28.

## Current phase

Phase 2 (v0.1.0) is built on branch `update/v0.1.0-overview`. It needs the owner's review, then a pull request and merge. Phase 1 is merged.

## What works

- Overview page: record, last 10, next game, points chart with table view, team leaders
- Loading, empty, error and out-of-date states. Checked at desktop and 375 px, light and dark, and by keyboard
- `npm test` works from the VS Code terminal too (it failed there before, see the wiki lessons)
- The workflow (daily, by hand, and after every push to `main`) is written but has never run on GitHub. It can only be tested there, after the merge

## Next: finish the v0.1.0 release

1. Owner approves. Push and open the pull request
2. Before merging, owner turns on Pages: Settings > Pages > Source: GitHub Actions
3. Owner merges, which publishes the site. Then start "Refresh and publish" by hand once to test the download too (`docs/daily-refresh.md`). Check both runs and the live site
4. Tag v0.1.0 and publish the GitHub Release with the CHANGELOG notes
5. Then Phase 3: Players and Games

## Decided

- Team leaders need at least half of the team's games, not the NBA's 70%, so Stephen Curry counts (owner, 2026-12-28)
- Every push to `main` publishes the site with the saved data. Only the daily and manual runs download new results (owner, 2026-12-28)
- Refresh at 17:47 UTC instead of 14:17, because the source often finishes later
- Keep height, weight, experience and school from the owner's sheet in a separate file (Phase 3). No birth dates. No salaries without a source to credit
- No preseason or Summer League. Play-in games are their own category
- The old demo site stays online unchanged. The new site uses the free github.io address

## Open questions

- None blocking. The custom domain is a decision for after v1.0.0
