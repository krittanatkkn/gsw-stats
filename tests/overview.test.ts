import { describe, expect, test } from 'vitest';
import { buildSeason } from '../scripts/data/transform.ts';
import { formatAverage, formatDay, formatMoment, opponentLabel, PACIFIC } from '../src/lib/format.ts';
import { averagePoints, awaitingResult, finalGames, nextGame, phasesIn, recordOf, teamLeaders } from '../src/lib/overview.ts';
import { csv, game, player, rawFor, team } from './helpers.ts';

const scheduled = { status_type_name: 'STATUS_SCHEDULED', status_type_completed: 'false' };
const NOW = new Date('2026-11-10T12:00Z');

/** Two finished games, then one that has started without a result, one postponed and one upcoming. */
const season = buildSeason({
  schedule: csv([
    game(1), game(2, { date: '2026-11-04T03:30Z' }),
    game(3, { ...scheduled, date: '2026-11-10T03:30Z' }),
    game(4, { status_type_name: 'STATUS_POSTPONED', status_type_completed: 'false', date: '2026-11-11T03:30Z' }),
    game(5, { ...scheduled, date: '2026-11-12T03:30Z' }),
  ]),
  teamBox: rawFor([1, 2]).teamBox,
  playerBox: csv([
    player(1, { athlete_id: 1, points: 20 }), player(2, { athlete_id: 1, points: 10 }),
    player(1, { athlete_id: 2, points: 30 }), player(2, { athlete_id: 2, minutes: '', points: 0 }),
  ]),
}, 2027);

test('next game skips postponed games and games that have started', () => {
  expect(nextGame(season.games, NOW)?.id).toBe('5');
  expect(awaitingResult(season.games, NOW).map((g) => g.id)).toEqual(['3']);
  expect(nextGame(season.games, new Date('2027-08-01T00:00Z'))).toBeNull();
});

test('record and averages are missing, not zero, before the first game', () => {
  expect(recordOf(season.games, 'regular')).toBe('2–0');
  expect(averagePoints(finalGames(season.games, 'regular'))).toEqual({ own: 110, opponent: 100 });
  expect(recordOf([], 'regular')).toBeNull();
  expect(averagePoints([])).toBeNull();
});

describe('team leaders', () => {
  const points = (data = season) => teamLeaders(data.games, data.players, data.playerGames, 'regular')[0]!;

  test('average counts only games played, and half of the games is enough', () => {
    expect(points()).toMatchObject({ average: 30, players: [{ player: { id: '2' }, games: 1 }] });
  });

  test('a player in fewer than half of the games is left out', () => {
    const data = buildSeason({
      ...rawFor([1, 2, 3]),
      playerBox: csv([1, 2, 3].map((id) => player(id, { points: 10 })).concat(player(1, { athlete_id: 2, points: 50 }))),
    }, 2027);
    expect(points(data)).toMatchObject({ average: 10, players: [{ player: { id: '1' } }] });
  });

  test('a tie names both players', () => {
    const data = buildSeason({ ...rawFor([1]), playerBox: csv([player(1), player(1, { athlete_id: 2 })]) }, 2027);
    expect(points(data).players).toHaveLength(2);
  });

  test('a missing value gives no leader instead of a wrong one', () => {
    const data = buildSeason({ ...rawFor([1]), playerBox: csv([player(1), player(1, { athlete_id: 2, points: '' })]) }, 2027);
    expect(points(data)).toMatchObject({ average: null, players: [] });
  });

  test('playoff games never change the regular-season average', () => {
    const data = buildSeason({
      schedule: csv([game(1), game(2, { season_type: 3 })]),
      teamBox: csv([1, 2].flatMap((id) => [team(id), team(id, 2, 100)])),
      playerBox: csv([player(1, { points: 10 }), player(2, { points: 50 })]),
    }, 2027);
    expect(points(data).average).toBe(10);
    expect(phasesIn(data.games)).toEqual(['regular', 'playoffs']);
  });
});

test('dates, times and missing values are written the same way everywhere', () => {
  const [g] = season.games;
  expect(formatDay(g!.date)).toBe('Nov 1');
  expect(formatMoment(g!.tipoff, PACIFIC)).toMatch(/^Sun, Nov 1, 7:30\sPM PST$/);
  expect(formatAverage(null)).toBe('No data');
  expect(opponentLabel(g!)).toBe('vs Boston Celtics');
  expect(opponentLabel({ ...g!, home: false }, 'abbr')).toBe('at BOS');
});
