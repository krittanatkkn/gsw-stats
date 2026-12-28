---
title: "Data traps"
category: concept
sources: [raw/notes/2026-12-28-data-source-notes.md, raw/data/2026-12-28-owner-sheet-columns.md]
created: 2026-12-28
updated: 2026-12-28
tags: [data-quality, espn, shots]
confidence: high
volatility: warm
verified: 2026-12-28
compiled-from: sources
summary: "Ways the source files can produce a wrong number, and what our code does about each."
---

# Data traps

> Ways the source files can produce a wrong number, and what our code does about each.

| Trap | What we do |
|---|---|
| season_type 2, 3 and 5 are regular season, playoffs and play-in | Every average takes one phase |
| Blank minutes with did_not_play false | Blank minutes alone means did not play |
| UTC tip-off, Eastern game_date | Convert the tip-off to Pacific. Use game_date only when the time is unknown |
| Postponed games stay in the schedule | `countsAsGame` leaves them out |
| Columns vary by season | Check only the columns we read |
| Blank values | Keep `null` and show "No data" |
| Averaging game percentages | Divide total made by total attempted |

## Linking shots to games

The shots file uses other game and player IDs. Opponent, season type and team shooting totals identified all 221 games we tried. Players can then be matched inside a game by last name plus shooting totals. Repeat this check for every season added, and stop if a game has no match or more than one.

## See Also

- [[data-sources|Data sources]] ([Data sources](../references/data-sources.md)) — where the files come from
- [[refresh-safety|Refresh safety]] ([Refresh safety](refresh-safety.md)) — what happens to bad files

## Sources

- [Data source checks](../../raw/notes/2026-12-28-data-source-notes.md) — tests behind each trap
- [Owner's sheet](../../raw/data/2026-12-28-owner-sheet-columns.md) — the percentage and preseason mix-ups
