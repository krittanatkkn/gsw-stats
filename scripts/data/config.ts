export const TEAM_ID = '9'; // Warriors in the ESPN files (the shots file uses 1610612744)

export const SOURCE = {
  name: 'SportsDataverse',
  url: 'https://github.com/sportsdataverse/sportsdataverse-data',
  license: 'CC BY 4.0',
};

const BASE = `${SOURCE.url}/releases/download`;

export type FileKind = 'schedule' | 'teamBox' | 'playerBox';

export const fileUrl = (kind: FileKind, season: number): string =>
  ({
    schedule: `${BASE}/espn_nba_schedules/nba_schedule_${season}.csv`,
    teamBox: `${BASE}/espn_nba_team_boxscores/team_box_${season}.csv`,
    playerBox: `${BASE}/espn_nba_player_boxscores/player_box_${season}.csv`,
  })[kind];

/** Finished seasons to keep. Each is downloaded once. Named by the year the season ends. */
export const PAST_SEASONS = [2016];

/** A new season starts in October, so from 1 October we use next year's number. */
export const currentSeason = (now: Date): number => now.getUTCFullYear() + (now.getUTCMonth() >= 9 ? 1 : 0);

export const seasonLabel = (season: number): string => `${season - 1}-${String(season).slice(-2)}`;
