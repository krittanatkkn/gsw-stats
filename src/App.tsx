import { useEffect, useState } from 'react';
import { type CurrentSeason, loadCurrent } from './lib/load.ts';
import { Overview } from './pages/Overview.tsx';

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: CurrentSeason };

export function App() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  const load = () => {
    loadCurrent().then(
      (data) => setState({ kind: 'ready', data }),
      () => setState({ kind: 'error' }),
    );
  };
  useEffect(load, []);

  return (
    <>
      <header className="masthead">
        <h1>GSW Stats</h1>
        <p>Unofficial Golden State Warriors statistics</p>
      </header>
      <main>
        {state.kind === 'loading' && <p role="status" className="loading">Loading data…</p>}
        {state.kind === 'error' && (
          <div role="alert" className="notice">
            <p>The data could not be loaded. Check your connection, then try again.</p>
            <button type="button" onClick={() => { setState({ kind: 'loading' }); load(); }}>Try again</button>
          </div>
        )}
        {state.kind === 'ready' && <Overview {...state.data} />}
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
