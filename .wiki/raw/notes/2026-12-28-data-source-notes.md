---
title: "Data source checks"
source: "https://github.com/sportsdataverse/sportsdataverse-data"
type: notes
ingested: 2026-12-28
tags: [data-source, espn, shots]
summary: "Results of testing the SportsDataverse files for 2015-16, 2025-26 and 2026-27 before building the data script."
---

# Data source checks

All checks were made on 2026-12-28.

## Availability

Base address: https://github.com/sportsdataverse/sportsdataverse-data/releases/download

| Data | Path | Size of the three files checked |
|---|---|---|
| Player box | /espn_nba_player_boxscores/player_box_{Y}.csv | 6-19 MB |
| Team box | /espn_nba_team_boxscores/team_box_{Y}.csv | 0.5-1.5 MB |
| Schedule | /espn_nba_schedules/nba_schedule_{Y}.csv | 1-9 MB |
| Shots | /nba_stats_shots/shots_{Y}.csv | 13-36 MB |

All four responded for every season from 2015-16 to 2026-27, and for 2003, 2010 and 2015. The repository license is CC BY 4.0. The unofficial host site.web.api.espn.com returned 200 from a home connection; it was not tested from GitHub.

## Update times

On 2026-12-27 the 2026-27 player box file was updated at 12:28 UTC and the shots file at 14:24 UTC. The scheduled runs of the hoopR-nba-data repository on 20-27 December ended between 13:17 and 16:51 UTC.

## Columns

- Player box and shots columns were the same in all three seasons.
- Team box: 2015-16 lacks lead_changes and lead_percentage.
- Schedule: 2015-16 lacks broadcast, linescores, records and other columns. Dark logo columns appear only in 2026-27.

## Values

- season_type 5 is the play-in (two Warriors games in 2025-26). The files had no Warriors preseason games.
- 2025-26 has 83 regular-season schedule rows: 82 played and one postponed.
- In 2025-26, two rows have blank minutes while did_not_play is false.
- date is UTC. game_date is the US Eastern date.
- Leandro Barbosa has no jersey number in 2015-16.
- Player points equal the team score in all 221 Warriors games in the three seasons.

## Linking shots to games

Matching opponent, season type and the team's made and attempted field goals and threes gave exactly one ESPN game for each of the 221 shots-file games. Within linked games, last name plus shooting totals matched every player to an ESPN athlete_id. Two Currys, two Thompsons and several Williamses appear, so last name alone is not enough.
