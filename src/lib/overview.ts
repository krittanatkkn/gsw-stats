import { countsAsGame, linesFor, perGame, record } from './stats.ts';
import type { Game, Phase, Player, PlayerGame, StatLine } from './types.ts';

export type FinalGame = Game & { score: number; opponentScore: number };

export const PHASE_ORDER: Phase[] = ['regular', 'play-in', 'playoffs'];

/** Phases that have games this season, so the filter never offers an empty choice. */
export const phasesIn = (games: Game[]): Phase[] =>
  PHASE_ORDER.filter((p) => games.some((g) => g.phase === p && countsAsGame(g)));

/** Finished games of one phase, oldest first. */
export const finalGames = (games: Game[], phase: Phase): FinalGame[] =>
  games.filter((g): g is FinalGame => g.phase === phase && g.status === 'final' && g.score !== null && g.opponentScore !== null);

export const won = (g: FinalGame): boolean => g.score > g.opponentScore;

export const recordOf = (games: Game[], phase: Phase): string | null => {
  const { wins, losses } = record(games, phase);
  return wins + losses ? `${wins}–${losses}` : null;
};

/** The first game that has not started yet, in any phase. */
export const nextGame = (games: Game[], now: Date): Game | null =>
  games.find((g) => g.status === 'scheduled' && Date.parse(g.tipoff) > now.getTime()) ?? null;

/** Games that have started but whose result has not reached us. */
export const awaitingResult = (games: Game[], now: Date): Game[] =>
  games.filter((g) => (g.status === 'scheduled' || g.status === 'live') && Date.parse(g.tipoff) <= now.getTime());

/** Average points for and against. Null before the first game. */
export function averagePoints(games: FinalGame[]): { own: number; opponent: number } | null {
  if (!games.length) return null;
  const sum = (key: 'score' | 'opponentScore') => games.reduce((s, g) => s + g[key], 0);
  return { own: sum('score') / games.length, opponent: sum('opponentScore') / games.length };
}

export const LEADER_STATS = [
  { key: 'pts', label: 'Points' },
  { key: 'reb', label: 'Rebounds' },
  { key: 'ast', label: 'Assists' },
  { key: 'stl', label: 'Steals' },
  { key: 'blk', label: 'Blocks' },
  { key: 'tpm', label: 'Three-pointers made' },
] as const satisfies { key: keyof StatLine; label: string }[];

export interface Leader { label: string; average: number | null; players: { player: Player; games: number }[] }

/**
 * The best per-game average in each category, among players in at least half of the team's games.
 * Ties list everyone. If any candidate has a missing value we cannot name a leader, so it stays null.
 */
export function teamLeaders(games: Game[], players: Player[], lines: PlayerGame[], phase: Phase): Leader[] {
  const teamGames = new Set(linesInPhase(games, lines, phase).map((l) => l.gameId)).size;
  const candidates = players
    .map((player) => ({ player, lines: linesFor(games, lines, player.id, phase) }))
    .filter((c) => c.lines.length > 0 && c.lines.length * 2 >= teamGames);
  return LEADER_STATS.map(({ key, label }) => {
    const averages = candidates.map((c) => perGame(c.lines, key));
    if (!averages.length || averages.includes(null)) return { label, average: null, players: [] };
    const average = Math.max(...(averages as number[]));
    return {
      label,
      average,
      players: candidates.filter((_, i) => averages[i] === average).map((c) => ({ player: c.player, games: c.lines.length })),
    };
  });
}

function linesInPhase(games: Game[], lines: PlayerGame[], phase: Phase): PlayerGame[] {
  const ids = new Set(games.filter((g) => g.phase === phase).map((g) => g.id));
  return lines.filter((l) => ids.has(l.gameId));
}
