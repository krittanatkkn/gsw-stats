import type { Game, Meta, Player, PlayerGame } from './types.ts';

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

export interface CurrentSeason { meta: Meta; games: Game[]; players: Player[]; playerGames: PlayerGame[] }

export async function loadCurrent(): Promise<CurrentSeason> {
  const meta = await getJson<Meta>('meta.json');
  const file = <T>(name: string) => getJson<T>(`${meta.currentSeason}/${name}.json`);
  const [games, players, playerGames] = await Promise.all([
    file<Game[]>('games'),
    file<Player[]>('players'),
    file<PlayerGame[]>('player-games'),
  ]);
  return { meta, games, players, playerGames };
}
