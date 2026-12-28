import { describe, expect, test } from 'vitest';
import { buildSeason } from '../scripts/data/transform.ts';
import { overdueGames } from '../src/lib/freshness.ts';
import { countsAsGame, linesFor, pointsExceptions } from '../src/lib/stats.ts';
import { csv, game, player, rawFor, team } from './helpers.ts';

const build = (over: Partial<ReturnType<typeof rawFor>>) => buildSeason({ ...rawFor([1]), ...over }, 2027);

describe('data traps', () => {
  test('an evening home game keeps its Pacific date, not the UTC one', () => {
    const [g] = build({}).games;
    expect(g!.tipoff).toBe('2026-11-02T03:30:00.000Z');
    expect(g!.date).toBe('2026-11-01');
  });

  test('a game with no set start time uses the date from the source', () => {
    const schedule = csv([game(1), game(2, {
      status_type_name: 'STATUS_SCHEDULED', status_type_completed: 'false', time_valid: 'false',
      date: '2026-12-10T05:00Z', game_date: '2026-12-10',
    })]);
    expect(build({ schedule }).games[1]).toMatchObject({ date: '2026-12-10', timeKnown: false, score: null });
  });

  test('blank minutes means did not play, even when did_not_play says otherwise', () => {
    const playerBox = csv([player(1), player(1, { athlete_id: 2, minutes: '', points: 0 })]);
    const data = build({ playerBox });
    expect(data.playerGames.map((l) => l.playerId)).toEqual(['1']);
    expect(data.players).toHaveLength(2);
  });

  test('regular season, playoffs and play-in stay apart; preseason is ignored', () => {
    const data = buildSeason({
      schedule: csv([game(1), game(2, { season_type: 3 }), game(3, { season_type: 5 }), game(4, { season_type: 1 })]),
      teamBox: csv([1, 2, 3].flatMap((id) => [team(id), team(id, 2, 100)])),
      playerBox: csv([1, 2, 3].map((id) => player(id))),
    }, 2027);
    expect(data.games.map((g) => g.phase)).toEqual(['regular', 'playoffs', 'play-in']);
    expect(linesFor(data.games, data.playerGames, '1', 'regular')).toHaveLength(1);
  });

  test('postponed games are not counted', () => {
    const schedule = csv([game(1), game(2, { status_type_name: 'STATUS_POSTPONED', status_type_completed: 'false' })]);
    expect(build({ schedule }).games.filter(countsAsGame)).toHaveLength(1);
  });

  test('a blank stat is kept as missing, never zero', () => {
    const data = build({ playerBox: csv([player(1, { steals: '', athlete_jersey: '' })]) });
    expect(data.playerGames[0]!.stl).toBeNull();
    expect(data.players[0]!.jersey).toBeNull();
  });

  test('a points mismatch is reported', () => {
    const data = build({ playerBox: csv([player(1, { points: 108 })]) });
    expect(pointsExceptions(data.games, data.playerGames)).toEqual([{ gameId: '1', playerPoints: 108, teamPoints: 110 }]);
  });
});

describe('bad files are refused', () => {
  test.each([
    ['a missing column', { teamBox: 'game_id,season\n1,2027' }, /missing columns team_id/],
    ['the wrong season', { schedule: csv([game(1, { season: 2026 })]) }, /contains season 2026/],
    ['an unknown season type', { schedule: csv([game(1, { season_type: 8 })]) }, /unknown season_type/],
    ['text instead of a number', { playerBox: csv([player(1, { assists: 'many' })]) }, /assists is "many"/],
    ['a box score that disagrees with the schedule', { teamBox: csv([team(1, 9, 99), team(1, 2, 100)]) }, /box score 99-100/],
    ['the same game twice', { schedule: csv([game(1), game(1)]) }, /duplicate game/],
    ['no Warriors games', { schedule: csv([game(1, { home_id: 5 })]) }, /no Warriors games/],
  ])('%s', (_name, over, message) => {
    expect(() => build(over)).toThrow(message);
  });
});

test('a game with no result is overdue only after 3 days', () => {
  const games = build({ schedule: csv([game(1, { status_type_name: 'STATUS_SCHEDULED', status_type_completed: 'false' })]) }).games;
  expect(overdueGames(games, new Date('2026-11-05T03:00Z'))).toHaveLength(0);
  expect(overdueGames(games, new Date('2026-11-05T04:00Z'))).toHaveLength(1);
});
