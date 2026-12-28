---
title: "Project decisions"
category: topic
sources: [raw/notes/2026-12-28-data-source-notes.md, raw/data/2026-12-28-owner-sheet-columns.md, raw/repos/2026-12-28-demo-readme.md]
created: 2026-12-28
updated: 2026-12-28
tags: [decisions]
confidence: high
volatility: warm
verified: 2026-12-28
compiled-from: mixed
summary: "Choices made so far, with reasons. Newest phase last."
---

# Project decisions

> Choices made so far, with reasons. Newest phase last.

## Phase 0, 2026-12-28 (approved by the owner)

| Decision | Reason |
|---|---|
| Vite and React instead of the demo's Astro | Nearly every page has linked filters and charts |
| Drop Looker Studio, Highlightly and Cloudflare | No iframes, no keys, one free host |
| Refresh at 17:47 UTC, not 14:17 | The source often finishes after 14:17 |
| Keep height, weight, experience and school from the sheet | The primary source lacks them |
| No birth dates. No salaries without a source | Privacy, and nothing to credit |
| No preseason or Summer League | The source had no preseason games, so it would mean updating by hand |
| Play-in is its own category | It is neither regular season nor playoffs |
| Demo site stays online unchanged | The new site uses the github.io address until after v1.0.0 |

## Phase 1, 2026-12-28

| Decision | Reason |
|---|---|
| Node runs the TypeScript scripts directly | One less tool, and types are shared with the site |
| JSON with one record per line | Small files and readable daily changes |
| All seasons succeed or nothing is written | The site never shows a half-updated state |
| No ESLint yet | typescript-eslint did not support TypeScript 7. Strict type checks cover the basics |

## See Also

- [[refresh-safety|Refresh safety]] ([Refresh safety](../concepts/refresh-safety.md)) — the data rules in detail
- [[lessons|Lessons]] ([Lessons](lessons.md)) — what we learned

## Sources

- [Data source checks](../../raw/notes/2026-12-28-data-source-notes.md) — update times, play-in and preseason facts
- [Owner's sheet](../../raw/data/2026-12-28-owner-sheet-columns.md) — sheet-only columns
- [Demo README](../../raw/repos/2026-12-28-demo-readme.md) — what the demo was built with
