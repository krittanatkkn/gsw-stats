import { useEffect, useState } from 'react';
import type { Phase } from './types.ts';

const PARAM = 'games';
const read = () => new URLSearchParams(location.search).get(PARAM);

/** The chosen part of the season, kept in the address (?games=playoffs) so a view can be shared. */
export function usePhase(available: Phase[]): [Phase, (phase: Phase) => void] {
  const [value, setValue] = useState(read);
  useEffect(() => {
    const sync = () => setValue(read());
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, []);

  const choose = (phase: Phase) => {
    const url = new URL(location.href);
    if (phase === 'regular') url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, phase);
    history.pushState(null, '', url);
    setValue(read());
  };
  return [available.find((p) => p === value) ?? 'regular', choose];
}
