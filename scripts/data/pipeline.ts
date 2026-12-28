import type { Meta, SeasonData, SeasonSummary } from '../../src/lib/types.ts';
import { currentSeason, fileUrl, PAST_SEASONS, seasonLabel, SOURCE } from './config.ts';
import { type Download, NotFoundError } from './download.ts';
import { readMeta, readSeason, readText, seasonFiles, writeAll } from './store.ts';
import { buildSeason } from './transform.ts';

export interface RefreshOptions {
  dataDir: string;
  now: Date;
  download: Download;
  pastSeasons?: number[];
  log?: (message: string) => void;
}

function summarize(season: number, data: SeasonData): SeasonSummary {
  const finals = data.games.filter((g) => g.status === 'final');
  const team = new Set(data.teamGames.map((t) => t.gameId));
  const players = new Set(data.playerGames.map((p) => p.gameId));
  return {
    season,
    label: seasonLabel(season),
    finalGames: finals.length,
    latestGameDate: finals.at(-1)?.date ?? null,
    missingBoxScores: finals.filter((g) => !team.has(g.id) || !players.has(g.id)).map((g) => g.id),
  };
}

/** Refuse new data that has less in it than what we already saved. */
function assertNotSmaller(season: number, saved: SeasonData, fresh: SeasonData): void {
  const sizes = (d: SeasonData) => ({
    'final games': d.games.filter((g) => g.status === 'final').length,
    'team box scores': d.teamGames.length,
    'games with player stats': new Set(d.playerGames.map((p) => p.gameId)).size,
  });
  const before = sizes(saved);
  const after = sizes(fresh);
  for (const key of Object.keys(before) as (keyof typeof before)[]) {
    if (after[key] < before[key]) {
      throw new Error(`${seasonLabel(season)}: new data has ${after[key]} ${key}, saved data has ${before[key]}. Kept the saved files.`);
    }
  }
}

async function fetchSeason(season: number, download: Download): Promise<SeasonData> {
  const [schedule, teamBox, playerBox] = await Promise.all([
    download(fileUrl('schedule', season)),
    download(fileUrl('teamBox', season)),
    download(fileUrl('playerBox', season)),
  ]);
  return buildSeason({ schedule, teamBox, playerBox }, season);
}

/** Returns true when files changed. Throws, without writing anything, if any season is bad. */
export async function refresh(options: RefreshOptions): Promise<boolean> {
  const { dataDir, now, download, pastSeasons = PAST_SEASONS, log = () => {} } = options;
  const current = currentSeason(now);
  const oldMeta = await readMeta(dataDir);
  // Seasons already saved stay on the site after a new one begins.
  const all = [...new Set([...pastSeasons, ...(oldMeta?.seasons.map((s) => s.season) ?? []), current])].sort((a, b) => a - b);

  const files = new Map<string, string>();
  const seasons: SeasonSummary[] = [];
  for (const season of all) {
    const saved = await readSeason(dataDir, season);
    let data = saved;
    if (!saved || season === current) {
      try {
        data = await fetchSeason(season, download);
      } catch (error) {
        // In October the new season's files may not exist yet. That is normal, not a failure.
        if (error instanceof NotFoundError && !saved && season === current && now.getUTCMonth() === 9) {
          log(`${seasonLabel(season)}: not published yet`);
          continue;
        }
        throw error;
      }
      if (saved) assertNotSmaller(season, saved, data);
      for (const [file, body] of seasonFiles(season, data)) files.set(file, body);
    }
    const summary = summarize(season, data!);
    seasons.push(summary);
    log(`${summary.label}: ${summary.finalGames} final games, latest ${summary.latestGameDate ?? 'none'}`);
    if (summary.missingBoxScores.length) log(`  WARNING: no box score yet for ${summary.missingBoxScores.join(', ')}`);
  }
  if (!seasons.length) throw new Error('No season data is available.');

  const meta: Meta = {
    updatedAt: now.toISOString(),
    currentSeason: seasons.at(-1)!.season,
    latestGameDate: seasons.findLast((s) => s.latestGameDate)?.latestGameDate ?? null,
    source: SOURCE,
    seasons,
  };

  let changed = false;
  for (const [file, body] of files) {
    if ((await readText(dataDir, file)) === body) files.delete(file);
    else changed = true;
  }
  // Ignore the time stamp when comparing, so a day without news makes no commit.
  if (!changed && oldMeta && JSON.stringify({ ...oldMeta, updatedAt: '' }) === JSON.stringify({ ...meta, updatedAt: '' })) {
    return false;
  }
  files.set('meta.json', `${JSON.stringify(meta, null, 2)}\n`);
  await writeAll(dataDir, files);
  return true;
}
