import { fileUrl, type FileKind } from '../scripts/data/config.ts';
import { type Download, NotFoundError } from '../scripts/data/download.ts';
import type { RawFiles } from '../scripts/data/transform.ts';

type Row = Record<string, string | number>;

export const csv = (rows: Row[]): string => {
  const head = Object.keys(rows[0]!);
  return [head.join(','), ...rows.map((r) => head.map((h) => r[h]).join(','))].join('\n');
};

/** A made-up game: Warriors at home to Boston, 7:30 pm Pacific on 1 November 2026. */
export const game = (id: number, over: Row = {}): Row => ({
  game_id: id, season: 2027, season_type: 2, date: '2026-11-02T03:30Z', game_date: '2026-11-01', time_valid: 'true',
  neutral_site: 'false', status_type_name: 'STATUS_FINAL', status_type_completed: 'true', notes_headline: '',
  venue_full_name: 'Chase Center', home_id: 9, home_abbreviation: 'GS', home_display_name: 'Golden State Warriors',
  home_score: 110, away_id: 2, away_abbreviation: 'BOS', away_display_name: 'Boston Celtics', away_score: 100, ...over,
});

const shots = {
  field_goals_made: 40, field_goals_attempted: 90, three_point_field_goals_made: 15, three_point_field_goals_attempted: 40,
  free_throws_made: 15, free_throws_attempted: 20, offensive_rebounds: 10, defensive_rebounds: 30, assists: 25, steals: 8,
  blocks: 5, fouls: 18,
};

export const team = (id: number, teamId = 9, score = 110): Row => ({
  game_id: id, season: 2027, team_id: teamId, team_score: score, total_rebounds: 40, total_turnovers: 12, ...shots,
});

export const player = (id: number, over: Row = {}): Row => ({
  game_id: id, season: 2027, team_id: 9, athlete_id: 1, athlete_display_name: 'Test Player', athlete_jersey: 7,
  athlete_position_abbreviation: 'G', starter: 'true', minutes: '30.0', plus_minus: '+4', points: 110, rebounds: 40,
  turnovers: 12, ...shots, ...over,
});

/** A complete set of files for some finished games. */
export const rawFor = (ids: number[]): RawFiles => ({
  schedule: csv(ids.map((id) => game(id))),
  teamBox: csv(ids.flatMap((id) => [team(id), team(id, 2, 100)])),
  playerBox: csv(ids.map((id) => player(id))),
});

/** A pretend internet that serves these files for one season and 404 for everything else. */
export const serve = (raw: RawFiles, season = 2027): Download => async (url) => {
  const kind = (Object.keys(raw) as FileKind[]).find((k) => fileUrl(k, season) === url);
  if (!kind) throw new NotFoundError(url);
  return raw[kind];
};
