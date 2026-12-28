import type { Game, Meta } from './types.ts';

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function loadCurrent(): Promise<{ meta: Meta; games: Game[] }> {
  const meta = await getJson<Meta>('meta.json');
  return { meta, games: await getJson<Game[]>(`${meta.currentSeason}/games.json`) };
}
