---
title: "Lessons"
category: topic
sources: [raw/notes/2026-12-28-data-source-notes.md, raw/data/2026-12-28-owner-sheet-columns.md]
created: 2026-12-28
updated: 2026-12-28
tags: [lessons]
confidence: high
volatility: cold
verified: 2026-12-28
compiled-from: mixed
summary: "What each phase taught us, so we do not learn it twice."
---

# Lessons

> What each phase taught us, so we do not learn it twice.

## Phase 1, 2026-12-28

- **Test the notes, not only the code.** Checking the files first found the play-in type, postponed rows and Eastern dates before they became bugs.
- **Compare by content when IDs differ.** Shooting totals linked the two ID systems. They also showed that a sheet row had the wrong player's name.
- **A stale source hides its own staleness.** Compare against the clock, not against the source's status.
- **Check the prompt copy before publishing.** The original request contained a private sheet link.

## Phase 2, 2026-12-28

- **VS Code can open the folder as `c:` instead of `C:`.** Vitest then loads itself twice and every test file fails with "reading 'config'". `scripts/test.ts` starts it from the real folder name.
- **The next game is not the first one without a result.** A game that has started stays "scheduled" until the source updates, so compare tip-off with the clock.
- **Look at the screenshots, not only the checks.** The automatic checks missed a strip 5 px too wide and a stray line under the chart.

## See Also

- [[data-traps|Data traps]] ([Data traps](../concepts/data-traps.md)) — the full list
- [[project-decisions|Project decisions]] ([Project decisions](project-decisions.md)) — what we chose

## Sources

- [Data source checks](../../raw/notes/2026-12-28-data-source-notes.md) — first three lessons
- [Owner's sheet](../../raw/data/2026-12-28-owner-sheet-columns.md) — the mislabeled row
