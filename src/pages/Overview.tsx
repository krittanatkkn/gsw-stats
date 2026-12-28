import { lazy, Suspense, useMemo, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { formatAverage, formatDay, formatMoment, NO_DATA, opponentLabel, PACIFIC, PHASE_LABELS } from '../lib/format.ts';
import { overdueGames } from '../lib/freshness.ts';
import type { CurrentSeason } from '../lib/load.ts';
import {
  averagePoints, awaitingResult, type FinalGame, finalGames, type Leader, nextGame, phasesIn, recordOf, teamLeaders, won,
} from '../lib/overview.ts';
import type { Game, Phase } from '../lib/types.ts';
import { usePhase } from '../lib/usePhase.ts';

// The chart library is large, so it loads after the numbers are on screen.
const PointsChart = lazy(() => import('../components/PointsChart.tsx'));

export function Overview({ meta, games, players, playerGames }: CurrentSeason) {
  const [now] = useState(() => new Date());
  const phases = phasesIn(games);
  const [phase, setPhase] = usePhase(phases);
  const finals = useMemo(() => finalGames(games, phase), [games, phase]);
  const leaders = useMemo(() => teamLeaders(games, players, playerGames, phase), [games, players, playerGames, phase]);

  const season = meta.seasons.find((s) => s.season === meta.currentSeason)!;
  const overdue = overdueGames(games, now);
  const awaiting = awaitingResult(games, now).filter((g) => !overdue.includes(g));
  const missingBoxScores = finals.filter((g) => season.missingBoxScores.includes(g.id)).length;
  const recent = finals.slice(-10);

  return (
    <>
      {overdue.length > 0 && (
        <p role="alert" className="notice">
          Results may be out of date: {overdue.length} {overdue.length === 1 ? 'game has' : 'games have'} no result yet,
          starting with {formatDay(overdue[0]!.date, 'long')}.
        </p>
      )}

      {phases.length > 1 && (
        <p className="filter">
          <label htmlFor="phase">Show games from</label>
          <select id="phase" value={phase} onChange={(e) => setPhase(e.target.value as Phase)}>
            {phases.map((p) => <option key={p} value={p}>{PHASE_LABELS[p]}</option>)}
          </select>
        </p>
      )}

      <div className="lead-row">
        <section aria-labelledby="record">
          <h2 id="record">{season.label} {PHASE_LABELS[phase].toLowerCase()}</h2>
          <p className="record">{recordOf(games, phase) ?? NO_DATA}</p>
          <p className="muted">Wins–losses</p>
        </section>
        <NextGame game={nextGame(games, now)} awaiting={awaiting} />
      </div>

      <LastTen games={recent} record={recordOf(recent, phase)} />
      <Points games={finals} />
      <Leaders leaders={leaders} missingBoxScores={missingBoxScores} />

      <p className="muted updated">
        Data updated: <time dateTime={meta.updatedAt}>{formatMoment(meta.updatedAt)}</time> (your local time)
      </p>
    </>
  );
}

function NextGame({ game, awaiting }: { game: Game | null; awaiting: Game[] }) {
  return (
    <section aria-labelledby="next">
      <h2 id="next">Next game</h2>
      {game ? (
        <>
          <p className="next-opponent">{opponentLabel(game)}</p>
          {game.timeKnown ? (
            <>
              <p>{formatMoment(game.tipoff, PACIFIC)}</p>
              <p className="muted">Your local time: {formatMoment(game.tipoff)}</p>
            </>
          ) : (
            <p>{formatDay(game.date, 'weekday')}, time to be decided</p>
          )}
          <p className="muted">{[game.venue, game.note].filter(Boolean).join(' · ')}</p>
        </>
      ) : (
        <p>No upcoming game in the schedule.</p>
      )}
      {awaiting.map((g) => (
        <p key={g.id} className="muted">Result not in yet: {opponentLabel(g)}, {formatDay(g.date)}</p>
      ))}
    </section>
  );
}

function LastTen({ games, record }: { games: FinalGame[]; record: string | null }) {
  return (
    <section aria-labelledby="last-ten">
      <h2 id="last-ten">
        {games.length === 10 || !games.length ? 'Last 10 games' : `Last ${games.length} ${games.length === 1 ? 'game' : 'games'}`}
        {record && <span className="aside">{record}</span>}
      </h2>
      {games.length ? (
        <>
          <ol className="run">
            {games.map((g) => (
              <li key={g.id} className={won(g) ? 'win' : 'loss'}>
                <strong><abbr title={won(g) ? 'Won' : 'Lost'}>{won(g) ? 'W' : 'L'}</abbr></strong>
                <span className="score">{g.score}–{g.opponentScore}</span>
                <span><abbr title={opponentLabel(g)}>{opponentLabel(g, 'abbr')}</abbr></span>
                <span>{formatDay(g.date)}</span>
              </li>
            ))}
          </ol>
          <p className="muted">Oldest first. Warriors score first. Dates are in Pacific time.</p>
        </>
      ) : <p>{NO_DATA}: no finished games yet.</p>}
    </section>
  );
}

function Points({ games }: { games: FinalGame[] }) {
  const average = averagePoints(games);
  return (
    <section aria-labelledby="points">
      <h2 id="points">Points scored and allowed in each game</h2>
      {average ? (
        <>
          <p>
            The Warriors average <strong>{formatAverage(average.own)}</strong> points and allow{' '}
            <strong>{formatAverage(average.opponent)}</strong>.
          </p>
          <ErrorBoundary fallback={<p role="alert" className="notice">The chart could not be drawn. The table below has the same numbers.</p>}>
            <Suspense fallback={<p role="status" className="chart loading">Loading chart…</p>}>
              <PointsChart games={games} />
            </Suspense>
          </ErrorBoundary>
          <details>
            <summary>Show these numbers as a table</summary>
            <div className="table-scroll" role="region" aria-label="Table of points in each game" tabIndex={0}>
              <table>
                <caption>Points in each game. Dates are in Pacific time.</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th><th scope="col">Game</th><th scope="col">Result</th>
                    <th scope="col" className="number">Warriors</th><th scope="col" className="number">Opponent</th>
                  </tr>
                </thead>
                <tbody>
                  {games.map((g) => (
                    <tr key={g.id}>
                      <th scope="row">{formatDay(g.date)}</th>
                      <td>{opponentLabel(g)}</td>
                      <td>{won(g) ? 'Won' : 'Lost'}</td>
                      <td className="number">{g.score}</td>
                      <td className="number">{g.opponentScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : <p>{NO_DATA}: no finished games yet.</p>}
    </section>
  );
}

function Leaders({ leaders, missingBoxScores }: { leaders: Leader[]; missingBoxScores: number }) {
  return (
    <section aria-labelledby="leaders">
      <h2 id="leaders">Team leaders, average per game</h2>
      <dl className="leaders">
        {leaders.map(({ label, average, players }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="value">{formatAverage(average)}</dd>
            {players.map(({ player, games }) => (
              <dd key={player.id}>
                {player.name}
                <span className="muted">
                  {player.jersey !== null && `#${player.jersey}, `}{games} {games === 1 ? 'game' : 'games'}
                </span>
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="muted">Only players who appeared in at least half of the Warriors' games are compared.</p>
      {missingBoxScores > 0 && (
        <p className="muted">
          Player statistics are not in yet for {missingBoxScores} {missingBoxScores === 1 ? 'game' : 'games'}, so these averages leave{' '}
          {missingBoxScores === 1 ? 'it' : 'them'} out.
        </p>
      )}
    </section>
  );
}
