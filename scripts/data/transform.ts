import { parse } from 'csv-parse/sync';
import type { Game, GameStatus, Phase, Player, PlayerGame, SeasonData, StatLine, TeamGame } from '../../src/lib/types.ts';
import { TEAM_ID } from './config.ts';

type Row = Record<string, string>;
export interface RawFiles { schedule: string; teamBox: string; playerBox: string }

const COLUMNS = {
  schedule: [
    'game_id', 'season', 'season_type', 'date', 'game_date', 'time_valid', 'neutral_site', 'status_type_name',
    'status_type_completed', 'notes_headline', 'venue_full_name', 'home_id', 'home_abbreviation', 'home_display_name',
    'home_score', 'away_id', 'away_abbreviation', 'away_display_name', 'away_score',
  ],
  teamBox: [
    'game_id', 'season', 'team_id', 'team_score', 'field_goals_made', 'field_goals_attempted',
    'three_point_field_goals_made', 'three_point_field_goals_attempted', 'free_throws_made', 'free_throws_attempted',
    'offensive_rebounds', 'defensive_rebounds', 'total_rebounds', 'assists', 'steals', 'blocks', 'total_turnovers', 'fouls',
  ],
  playerBox: [
    'game_id', 'season', 'team_id', 'athlete_id', 'athlete_display_name', 'athlete_jersey', 'athlete_position_abbreviation',
    'starter', 'minutes', 'plus_minus', 'points', 'field_goals_made', 'field_goals_attempted',
    'three_point_field_goals_made', 'three_point_field_goals_attempted', 'free_throws_made', 'free_throws_attempted',
    'offensive_rebounds', 'defensive_rebounds', 'rebounds', 'assists', 'steals', 'blocks', 'turnovers', 'fouls',
  ],
};

function readRows(csv: string, kind: keyof typeof COLUMNS, season: number): Row[] {
  let header: string[] = [];
  const rows: Row[] = parse(csv, {
    bom: true,
    skip_empty_lines: true,
    columns: (names: string[]) => (header = names),
  });
  const missing = COLUMNS[kind].filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`${kind} ${season}: missing columns ${missing.join(', ')}`);
  if (!rows.length) throw new Error(`${kind} ${season}: file has no rows`);
  const wrong = rows.find((r) => r.season !== String(season));
  if (wrong) throw new Error(`${kind} ${season}: contains season ${wrong.season}`);
  return rows;
}

const text = (v: string | undefined): string | null => (v ? v : null);

/** Blank becomes null, never 0. Anything else that is not a number is an error. */
function num(row: Row, key: string): number | null {
  const v = row[key];
  if (v === undefined || v === '' || v === 'NA') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`game ${row.game_id}: ${key} is "${v}", not a number`);
  return n;
}

const PHASES: Record<string, Phase> = { '2': 'regular', '3': 'playoffs', '5': 'play-in' };
const IGNORED_TYPES = new Set(['1', '4']); // preseason and off-season

const pacific = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
});

function status(row: Row): GameStatus {
  const name = row.status_type_name ?? '';
  if (/POSTPONED/.test(name)) return 'postponed';
  if (/CANCEL|FORFEIT/.test(name)) return 'canceled';
  if (row.status_type_completed === 'true') return 'final';
  return name === 'STATUS_SCHEDULED' ? 'scheduled' : 'live';
}

function toGame(row: Row): Game | null {
  const phase = PHASES[row.season_type ?? ''];
  if (!phase) {
    if (IGNORED_TYPES.has(row.season_type ?? '')) return null;
    throw new Error(`game ${row.game_id}: unknown season_type "${row.season_type}"`);
  }
  const tip = new Date(row.date ?? '');
  if (Number.isNaN(tip.getTime())) throw new Error(`game ${row.game_id}: bad date "${row.date}"`);
  const home = row.home_id === TEAM_ID;
  const [us, them] = home ? ['home', 'away'] : ['away', 'home'];
  const state = status(row);
  const final = state === 'final';
  const game: Game = {
    id: row.game_id!,
    phase,
    status: state,
    tipoff: tip.toISOString(),
    timeKnown: row.time_valid === 'true',
    // Without a real start time the UTC value is a placeholder, so trust the source's own date.
    date: row.time_valid === 'true' ? pacific.format(tip) : row.game_date!,
    home,
    neutral: row.neutral_site === 'true',
    opponent: { id: row[`${them}_id`]!, abbr: row[`${them}_abbreviation`]!, name: row[`${them}_display_name`]! },
    score: final ? num(row, `${us}_score`) : null,
    opponentScore: final ? num(row, `${them}_score`) : null,
    venue: text(row.venue_full_name),
    note: text(row.notes_headline),
  };
  if (final && (!game.score || !game.opponentScore || game.score === game.opponentScore)) {
    throw new Error(`game ${game.id}: final score ${game.score}-${game.opponentScore} is not possible`);
  }
  return game;
}

const statLine = (row: Row, names: { pts: string; reb: string; tov: string }): StatLine => ({
  pts: num(row, names.pts),
  fgm: num(row, 'field_goals_made'),
  fga: num(row, 'field_goals_attempted'),
  tpm: num(row, 'three_point_field_goals_made'),
  tpa: num(row, 'three_point_field_goals_attempted'),
  ftm: num(row, 'free_throws_made'),
  fta: num(row, 'free_throws_attempted'),
  oreb: num(row, 'offensive_rebounds'),
  dreb: num(row, 'defensive_rebounds'),
  reb: num(row, names.reb),
  ast: num(row, 'assists'),
  stl: num(row, 'steals'),
  blk: num(row, 'blocks'),
  tov: num(row, names.tov),
  pf: num(row, 'fouls'),
});

const teamLine = (row: Row): StatLine =>
  statLine(row, { pts: 'team_score', reb: 'total_rebounds', tov: 'total_turnovers' });

function assertUnique(keys: string[], what: string): void {
  const seen = new Set<string>();
  for (const k of keys) {
    if (seen.has(k)) throw new Error(`duplicate ${what}: ${k}`);
    seen.add(k);
  }
}

/** Turn three league-wide CSV files into the Warriors' data for one season. */
export function buildSeason(raw: RawFiles, season: number): SeasonData {
  const games = readRows(raw.schedule, 'schedule', season)
    .filter((r) => r.home_id === TEAM_ID || r.away_id === TEAM_ID)
    .map(toGame)
    .filter((g) => g !== null)
    .sort((a, b) => a.tipoff.localeCompare(b.tipoff) || a.id.localeCompare(b.id));
  if (!games.length) throw new Error(`schedule ${season}: no Warriors games found`);
  assertUnique(games.map((g) => g.id), 'game');
  const finals = new Map(games.filter((g) => g.status === 'final').map((g) => [g.id, g]));

  const teamRows = Map.groupBy(
    readRows(raw.teamBox, 'teamBox', season).filter((r) => finals.has(r.game_id!)),
    (r) => r.game_id!,
  );
  const teamGames: TeamGame[] = [];
  for (const g of finals.values()) {
    const rows = teamRows.get(g.id);
    if (!rows) continue; // reported as a missing box score
    const us = rows.filter((r) => r.team_id === TEAM_ID);
    const them = rows.filter((r) => r.team_id === g.opponent.id);
    if (us.length !== 1 || them.length !== 1) throw new Error(`game ${g.id}: expected one box score row per team`);
    const entry = { gameId: g.id, team: teamLine(us[0]!), opponent: teamLine(them[0]!) };
    if (entry.team.pts !== g.score || entry.opponent.pts !== g.opponentScore) {
      throw new Error(`game ${g.id}: box score ${entry.team.pts}-${entry.opponent.pts}, schedule ${g.score}-${g.opponentScore}`);
    }
    teamGames.push(entry);
  }

  const order = new Map([...finals.keys()].map((id, i) => [id, i]));
  const playerRows = readRows(raw.playerBox, 'playerBox', season)
    .filter((r) => r.team_id === TEAM_ID && order.has(r.game_id!))
    .sort((a, b) => order.get(a.game_id!)! - order.get(b.game_id!)!);
  const players = new Map<string, Player>();
  const playerGames: PlayerGame[] = [];
  for (const row of playerRows) {
    const id = row.athlete_id!;
    const before = players.get(id);
    players.set(id, { // rows are oldest first, so the newest known value wins
      id,
      name: row.athlete_display_name!,
      jersey: text(row.athlete_jersey) ?? before?.jersey ?? null,
      position: text(row.athlete_position_abbreviation) ?? before?.position ?? null,
    });
    const min = num(row, 'minutes');
    if (min === null) { // did not play
      if (num(row, 'points')) throw new Error(`game ${row.game_id}: ${row.athlete_display_name} has points but no minutes`);
      continue;
    }
    playerGames.push({
      gameId: row.game_id!,
      playerId: id,
      starter: row.starter === 'true',
      min,
      plusMinus: num(row, 'plus_minus'),
      ...statLine(row, { pts: 'points', reb: 'rebounds', tov: 'turnovers' }),
    });
  }
  assertUnique(playerGames.map((l) => `${l.playerId} in game ${l.gameId}`), 'player line');

  return {
    games,
    teamGames,
    players: [...players.values()].sort((a, b) => a.name.localeCompare(b.name, 'en')),
    playerGames,
  };
}
