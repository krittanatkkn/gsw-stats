---
title: "Refresh safety"
category: concept
sources: [raw/notes/2026-12-28-data-source-notes.md]
created: 2026-12-28
updated: 2026-12-28
tags: [pipeline, reliability]
confidence: high
volatility: warm
verified: 2026-12-28
compiled-from: mixed
summary: "How the data script avoids replacing good results with bad ones."
---

# Refresh safety

> How the data script avoids replacing good results with bad ones.

1. Download all files for a season. Three tries each.
2. Build and validate everything in memory: columns, season, numbers, unique games, and scores that agree between files.
3. Compare with the saved data. Fewer final games, team box scores or games with player stats is refused.
4. Write only if every season passed. Files are written beside the old ones, then swapped in.

The update time changes only when the data does, so a day without news makes no commit.

In October a missing file for the new season is normal. From November it is a failure.

The stale-data warning compares tip-off times with the visitor's clock. It cannot rely on the source saying a game is final, because a stopped source stops saying that too.

## See Also

- [[data-traps|Data traps]] ([Data traps](data-traps.md)) — what validation looks for

## Sources

- [Data source checks](../../raw/notes/2026-12-28-data-source-notes.md) — update times and file behavior
