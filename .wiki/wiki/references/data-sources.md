---
title: "Data sources"
category: reference
sources: [raw/notes/2026-12-28-data-source-notes.md, raw/data/2026-12-28-owner-sheet-columns.md]
created: 2026-12-28
updated: 2026-12-28
tags: [data-source]
confidence: high
volatility: hot
verified: 2026-12-28
compiled-from: mixed
summary: "Where the numbers come from, when they arrive, and which sources we avoid."
---

# Data sources

> Where the numbers come from, when they arrive, and which sources we avoid.

## Primary source

SportsDataverse publishes league-wide CSV files on GitHub, one per season and type. No key is needed and the license (CC BY 4.0) requires credit, which is in the site footer. We filter to the Warriors and never commit the raw files.

Files usually change once a day, but not at a fixed time. In late December 2026 the upstream job ended anywhere from 13:17 to 16:51 UTC, so we refresh at 17:47 UTC.

## The owner's sheet

A reference, not a live source. It matched the primary source except for one mislabeled row. We may take height, weight, experience and school from it.

## Not used for the refresh

- stats.nba.com and cdn.nba.com block GitHub's servers.
- site.api.espn.com began returning 403 in 2026.
- balldontlie's free tier has no player statistics.
- site.web.api.espn.com is an unofficial backup that still needs a test from GitHub.

## See Also

- [[data-traps|Data traps]] ([Data traps](../concepts/data-traps.md)) — how these files can mislead

## Sources

- [Data source checks](../../raw/notes/2026-12-28-data-source-notes.md) — availability, sizes and times
- [Owner's sheet](../../raw/data/2026-12-28-owner-sheet-columns.md) — columns and comparison
