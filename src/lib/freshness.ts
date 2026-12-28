import type { Game } from './types.ts';

const DAY = 24 * 60 * 60 * 1000;

/**
 * Games that should have finished more than `days` ago but still have no result.
 * This looks at tip-off times, because when the source stops updating, its
 * schedule stops marking games as final too.
 */
export function overdueGames(games: Game[], now: Date, days = 3): Game[] {
  return games.filter(
    (g) => (g.status === 'scheduled' || g.status === 'live') && now.getTime() - Date.parse(g.tipoff) > days * DAY,
  );
}
