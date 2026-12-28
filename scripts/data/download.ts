import { setTimeout as sleep } from 'node:timers/promises';

/** The file does not exist at the source (HTTP 404). */
export class NotFoundError extends Error {}

export type Download = (url: string) => Promise<string>;

export const download: Download = async (url) => {
  const attempts = 3;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (res.status === 404) throw new NotFoundError(`Not found: ${url}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      if (attempt === attempts) throw new Error(`Download failed after ${attempts} tries: ${url} (${String(error)})`);
      await sleep(2000 * attempt);
    }
  }
};
