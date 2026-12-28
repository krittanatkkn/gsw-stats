import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { Download } from '../scripts/data/download.ts';
import { refresh } from '../scripts/data/pipeline.ts';
import { readMeta } from '../scripts/data/store.ts';
import { rawFor, serve } from './helpers.ts';

let dataDir: string;
beforeEach(async () => { dataDir = await mkdtemp(join(tmpdir(), 'gsw-')); });
afterEach(() => rm(dataDir, { recursive: true }));

const run = (download: Download, now = '2026-11-10T12:00Z') =>
  refresh({ dataDir, now: new Date(now), download, pastSeasons: [] });

async function snapshot() {
  const names = (await readdir(dataDir, { recursive: true })).filter((n) => /\.\w+$/.test(n)).sort();
  return Promise.all(names.map(async (n) => [n, await readFile(join(dataDir, n), 'utf8')]));
}

test('saves the season and its summary', async () => {
  expect(await run(serve(rawFor([1, 2])))).toBe(true);
  expect(await readMeta(dataDir)).toMatchObject({
    updatedAt: '2026-11-10T12:00:00.000Z', currentSeason: 2027, latestGameDate: '2026-11-01',
    seasons: [{ label: '2026-27', finalGames: 2, missingBoxScores: [] }],
  });
});

test('writes nothing when the data has not changed', async () => {
  await run(serve(rawFor([1])));
  const before = await snapshot();
  expect(await run(serve(rawFor([1])), '2026-11-11T12:00Z')).toBe(false);
  expect(await snapshot()).toEqual(before);
});

test('a failed download keeps the saved files', async () => {
  await run(serve(rawFor([1])));
  const before = await snapshot();
  await expect(run(async () => { throw new Error('HTTP 503'); })).rejects.toThrow('HTTP 503');
  expect(await snapshot()).toEqual(before);
});

test('data with fewer games is refused', async () => {
  await run(serve(rawFor([1, 2])));
  const before = await snapshot();
  await expect(run(serve(rawFor([1])))).rejects.toThrow('new data has 1 final games, saved data has 2');
  expect(await snapshot()).toEqual(before);
});

test('a missing box score is reported, not hidden', async () => {
  await run(serve({ ...rawFor([1, 2]), playerBox: rawFor([1]).playerBox }));
  expect((await readMeta(dataDir))!.seasons[0]!.missingBoxScores).toEqual(['2']);
});

test('a finished season is kept and never downloaded again', async () => {
  await run(serve(rawFor([1])));
  const asked: string[] = [];
  await run(async (url) => { asked.push(url); return serve({ schedule: '', teamBox: '', playerBox: '' })(url); }, '2027-10-02T12:00Z');
  expect(asked.every((u) => u.includes('_2028.csv'))).toBe(true);
  expect((await readMeta(dataDir))!.currentSeason).toBe(2027);
});

test('files still missing in November are a failure', async () => {
  await run(serve(rawFor([1])));
  await expect(run(serve(rawFor([1])), '2027-11-02T12:00Z')).rejects.toThrow(/_2028\.csv/);
});
