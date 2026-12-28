import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { Meta, SeasonData } from '../../src/lib/types.ts';

const FILES = { games: 'games', teamGames: 'team-games', players: 'players', playerGames: 'player-games' } as const;
const KEYS = Object.keys(FILES) as (keyof typeof FILES)[];

/** One record per line keeps files small and makes daily changes easy to read on GitHub. */
const lines = (rows: readonly unknown[]): string =>
  rows.length ? `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n` : '[]\n';

export function seasonFiles(season: number, data: SeasonData): Map<string, string> {
  return new Map(KEYS.map((k) => [`${season}/${FILES[k]}.json`, lines(data[k])]));
}

export async function readText(dir: string, file: string): Promise<string | null> {
  try {
    return await readFile(join(dir, file), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export async function readSeason(dir: string, season: number): Promise<SeasonData | null> {
  const texts = await Promise.all(KEYS.map((k) => readText(dir, `${season}/${FILES[k]}.json`)));
  if (texts.some((t) => t === null)) return null;
  return Object.fromEntries(KEYS.map((k, i) => [k, JSON.parse(texts[i]!)])) as unknown as SeasonData;
}

export async function readMeta(dir: string): Promise<Meta | null> {
  const t = await readText(dir, 'meta.json');
  return t === null ? null : (JSON.parse(t) as Meta);
}

/** Write every file next to its target first, then swap them in, so a crash cannot leave half a file. */
export async function writeAll(dir: string, files: Map<string, string>): Promise<void> {
  for (const [file, body] of files) {
    await mkdir(dirname(join(dir, file)), { recursive: true });
    await writeFile(join(dir, `${file}.tmp`), body);
  }
  for (const file of files.keys()) await rename(join(dir, `${file}.tmp`), join(dir, file));
}
