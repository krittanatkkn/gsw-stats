import { useEffect, useState } from 'react';
import { overdueGames } from './lib/freshness.ts';
import { loadCurrent } from './lib/load.ts';
import { record } from './lib/stats.ts';
import type { Game, Meta } from './lib/types.ts';

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; meta: Meta; games: Game[] };

// Game dates are plain calendar days, so format them without shifting time zones.
const day = (date: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`));

/** Phase 1 placeholder. It proves the data loads; the Overview page replaces it in Phase 2. */
export function App() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    loadCurrent().then(
      (data) => setState({ kind: 'ready', ...data }),
      () => setState({ kind: 'error' }),
    );
  }, []);

  return (
    <>
      <main>
        <h1>GSW Stats</h1>
        <p className="lead">An unofficial home for Golden State Warriors statistics. The first pages are being built.</p>
        {state.kind === 'loading' && <p role="status">Loading data…</p>}
        {state.kind === 'error' && (
          <p role="alert" className="notice">The data could not be loaded. Please refresh the page.</p>
        )}
        {state.kind === 'ready' && <Season meta={state.meta} games={state.games} />}
      </main>
      <footer>
        <p>Unofficial fan project. Not affiliated with the NBA or the Golden State Warriors.</p>
        <p>
          Data: <a href="https://github.com/sportsdataverse/sportsdataverse-data">SportsDataverse</a> (
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), filtered to the Warriors.
        </p>
      </footer>
    </>
  );
}

function Season({ meta, games }: { meta: Meta; games: Game[] }) {
  const { wins, losses } = record(games, 'regular');
  const last = games.findLast((g) => g.status === 'final');
  const overdue = overdueGames(games, new Date());
  return (
    <>
      {overdue.length > 0 && (
        <p role="alert" className="notice">
          Results may be out of date: {overdue.length} {overdue.length === 1 ? 'game has' : 'games have'} no result yet,
          starting with {day(overdue[0]!.date)}.
        </p>
      )}
      <dl>
        <div>
          <dt>{meta.seasons.at(-1)!.label} regular season</dt>
          <dd>{wins + losses ? `${wins}–${losses}` : 'No data'}</dd>
        </div>
        <div>
          <dt>Latest game</dt>
          <dd>
            {last
              ? `${last.score! > last.opponentScore! ? 'Won' : 'Lost'} ${last.score}–${last.opponentScore} ${last.home ? 'vs' : 'at'} ${last.opponent.name}`
              : 'No data'}
          </dd>
          {last && <dd className="detail">{day(last.date)}, Pacific time</dd>}
        </div>
      </dl>
      <p className="detail">
        Data updated:{' '}
        <time dateTime={meta.updatedAt}>
          {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(meta.updatedAt))}
        </time>{' '}
        (your local time)
      </p>
    </>
  );
}
