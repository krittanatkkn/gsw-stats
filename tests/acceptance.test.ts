// Checks the saved files in public/data against numbers the owner verified by hand.
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { readMeta, readSeason } from '../scripts/data/store.ts';
import { countsAsGame, linesFor, perGame, pointsExceptions, record, total } from '../src/lib/stats.ts';

const dir = fileURLToPath(new URL('../public/data', import.meta.url));
const meta = (await readMeta(dir))!;
const seasons = await Promise.all(
  meta.seasons.map(async ({ season, label }) => ({ season, label, data: (await readSeason(dir, season))! })),
);
const get = (season: number) => seasons.find((s) => s.season === season)!.data;
const CURRY = '3975';

describe('2015-16 regular season', () => {
  test('Warriors won 73 and lost 9', () => {
    expect(record(get(2016).games, 'regular')).toEqual({ wins: 73, losses: 9 });
  });

  test('Stephen Curry: 79 games, 30.1 points per game, 402 threes', () => {
    const { games, playerGames, players } = get(2016);
    expect(players.find((p) => p.id === CURRY)?.name).toBe('Stephen Curry');
    const lines = linesFor(games, playerGames, CURRY, 'regular');
    expect(lines).toHaveLength(79);
    expect(perGame(lines, 'pts')!.toFixed(1)).toBe('30.1');
    expect(total(lines, 'tpm')).toBe(402);
  });
});

test('2026-27 regular season schedule has 82 games', () => {
  expect(get(2027).games.filter((g) => g.phase === 'regular' && countsAsGame(g))).toHaveLength(82);
});

describe.each(seasons)('$label saved files', ({ season, data }) => {
  test('player points add up to the team score in every game', () => {
    // A failure prints the exceptions. Tell the owner before allowing any.
    expect(pointsExceptions(data.games, data.playerGames)).toEqual([]);
  });

  test('every final game has a box score, or is listed in meta.json', () => {
    const team = new Set(data.teamGames.map((t) => t.gameId));
    const players = new Set(data.playerGames.map((p) => p.gameId));
    const missing = data.games.filter((g) => g.status === 'final' && !(team.has(g.id) && players.has(g.id))).map((g) => g.id);
    expect(meta.seasons.find((s) => s.season === season)!.missingBoxScores).toEqual(missing);
  });
});
