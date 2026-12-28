/** Shapes of the JSON files in public/data. The data script writes them; the site reads them. */

export type Phase = 'regular' | 'playoffs' | 'play-in';
export type GameStatus = 'final' | 'scheduled' | 'live' | 'postponed' | 'canceled';

export interface Game {
  id: string;
  phase: Phase;
  status: GameStatus;
  /** Tip-off in UTC, ISO format. */
  tipoff: string;
  /** False when the start time is still to be decided. */
  timeKnown: boolean;
  /** Calendar date in Pacific time, YYYY-MM-DD. */
  date: string;
  home: boolean;
  neutral: boolean;
  opponent: { id: string; abbr: string; name: string };
  /** Null until the game is final. */
  score: number | null;
  opponentScore: number | null;
  venue: string | null;
  /** For example "NBA Cup - Group Play". */
  note: string | null;
}

/** Counting stats shared by teams and players. Null means the source has no value. */
export interface StatLine {
  pts: number | null;
  fgm: number | null;
  fga: number | null;
  tpm: number | null;
  tpa: number | null;
  ftm: number | null;
  fta: number | null;
  oreb: number | null;
  dreb: number | null;
  reb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  tov: number | null;
  pf: number | null;
}

export interface TeamGame {
  gameId: string;
  team: StatLine;
  opponent: StatLine;
}

/** One player in one game. Players who did not play have no line. */
export interface PlayerGame extends StatLine {
  gameId: string;
  playerId: string;
  starter: boolean;
  min: number;
  plusMinus: number | null;
}

export interface Player {
  id: string;
  name: string;
  jersey: string | null;
  position: string | null;
}

export interface SeasonData {
  games: Game[];
  teamGames: TeamGame[];
  players: Player[];
  playerGames: PlayerGame[];
}

export interface SeasonSummary {
  season: number;
  label: string;
  finalGames: number;
  /** Pacific date of the latest final game, or null before the first one. */
  latestGameDate: string | null;
  /** Final games whose box score the source has not published. */
  missingBoxScores: string[];
}

export interface Meta {
  /** When the saved data last changed. */
  updatedAt: string;
  currentSeason: number;
  latestGameDate: string | null;
  source: { name: string; url: string; license: string };
  seasons: SeasonSummary[];
}
