import type { Game, Phase } from './types.ts';

/** Shown wherever the source has no value. */
export const NO_DATA = 'No data';

export const PHASE_LABELS: Record<Phase, string> = {
  regular: 'Regular season',
  'play-in': 'Play-in',
  playoffs: 'Playoffs',
};

const DAY_STYLES = {
  short: { month: 'short', day: 'numeric' },
  weekday: { weekday: 'short', month: 'short', day: 'numeric' },
  long: { dateStyle: 'long' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** Format a saved calendar day such as "2026-12-25" without shifting it between time zones. */
export const formatDay = (date: string, style: keyof typeof DAY_STYLES = 'short'): string =>
  new Intl.DateTimeFormat('en-US', { ...DAY_STYLES[style], timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`));

/** Format a moment in Pacific time, or in the visitor's own time zone when none is given. */
export const formatMoment = (iso: string, timeZone?: string): string =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone,
  }).format(new Date(iso));

export const PACIFIC = 'America/Los_Angeles';

/** One decimal, or "No data" when the value is missing. */
export const formatAverage = (value: number | null): string => (value === null ? NO_DATA : value.toFixed(1));

/** "vs" for home and neutral-site games, "at" for away games. */
export const opponentLabel = (g: Game, name: 'abbr' | 'name' = 'name'): string =>
  `${g.home || g.neutral ? 'vs' : 'at'} ${g.opponent[name]}`;
