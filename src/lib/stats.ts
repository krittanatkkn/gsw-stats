import type { Game, Phase, PlayerGame, StatLine } from './types.ts';

export interface TeamRecord { wins: number; losses: number }

/** Postponed and canceled games stay in the source schedule, so leave them out of counts. */
export const countsAsGame = (g: Game): boolean => g.status !== 'postponed' && g.status !== 'canceled';

export function record(games: Game[], phase: Phase): TeamRecord {
  let wins = 0;
  let losses = 0;
  for (const g of games) {
    if (g.phase !== phase || g.status !== 'final' || g.score === null || g.opponentScore === null) continue;
    if (g.score > g.opponentScore) wins++;
    else losses++;
  }
  return { wins, losses };
}

/** Sum one stat. Returns null if any value is missing, so a gap never looks like a zero. */
export function total(lines: StatLine[], key: keyof StatLine): number | null {
  let sum = 0;
  for (const line of lines) {
    const value = line[key];
    if (value === null) return null;
    sum += value;
  }
  return sum;
}

/** One player's lines in one phase. Phases are never mixed. */
export function linesFor(games: Game[], lines: PlayerGame[], playerId: string, phase: Phase): PlayerGame[] {
  const ids = new Set(games.filter((g) => g.phase === phase).map((g) => g.id));
  return lines.filter((l) => l.playerId === playerId && ids.has(l.gameId));
}

export function perGame(lines: StatLine[], key: keyof StatLine): number | null {
  const sum = total(lines, key);
  return sum === null || lines.length === 0 ? null : sum / lines.length;
}

export interface PointsException { gameId: string; playerPoints: number | null; teamPoints: number | null }

/** Games where the players' points do not add up to the team score. */
export function pointsExceptions(games: Game[], lines: PlayerGame[]): PointsException[] {
  const byGame = Map.groupBy(lines, (l) => l.gameId);
  const out: PointsException[] = [];
  for (const g of games) {
    const own = byGame.get(g.id);
    if (g.status !== 'final' || !own) continue;
    const playerPoints = total(own, 'pts');
    if (playerPoints !== g.score) out.push({ gameId: g.id, playerPoints, teamPoints: g.score });
  }
  return out;
}
