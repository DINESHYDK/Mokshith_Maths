import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { WORLDS, countWall, wallLight } from '../../engine/index.js';
import './Home.css';

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);

/** The 12 by 12 wall of times tables. It lights up as he gets facts right in his levels. */
export function TableWall({ profile, onBack }) {
  const [table, setTable] = useState(2);
  const wall = profile.tableWall;
  const theme = WORLDS[1];
  return (
    <div className="home home-page home-page--full" style={{ '--w': theme.color, '--w-ink': theme.ink }}>
      <header className="home-page__head">
        <button type="button" className="home-icon-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <h1>Table Wall</h1>
        <b className="wall-count">{countWall(wall)} of 144</b>
      </header>

      <div className="wall" role="img" aria-label={`Table Wall. ${countWall(wall)} of 144 lights are on.`}>
        {NUMBERS.flatMap((a) =>
          NUMBERS.map((b) => (
            <i key={`${a}-${b}`} className={`wall__light wall__light--${wallLight(wall, a, b)} ${a === table || b === table ? 'is-picked' : ''}`}>
              {a === 1 || b === 1 || wallLight(wall, a, b) ? a * b : ''}
            </i>
          ))
        )}
      </div>
      <p className="wall-key"><i className="wall__light wall__light--1" /> right once <i className="wall__light wall__light--2" /> right twice</p>

      <h2>See a table</h2>
      <div className="wall-tables">
        {NUMBERS.slice(1).map((n) => (
          <button key={n} type="button" aria-pressed={n === table} onClick={() => setTable(n)}>{n}</button>
        ))}
      </div>
      <ol className="wall-facts" aria-label={`Times ${table}`}>
        {NUMBERS.map((n) => <li key={n}>{n} × {table} = <b>{n * table}</b></li>)}
      </ol>
    </div>
  );
}
