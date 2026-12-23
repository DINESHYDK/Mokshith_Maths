import { useState } from 'react';
import { WORLDS } from '../engine/index.js';
import { Rival } from '../components/ui/Rival.jsx';

const MOODS = ['idle', 'surprised', 'clap', 'proud'];

/** Playtest only: every boss in one row. A tap shows the next reaction, if that boss has one. */
export default function BossShelf() {
  const [taps, setTaps] = useState({});
  return (
    <>
      <h2>All bosses (test only)</h2>
      <ol className="gully-shelf" tabIndex={0} aria-label="All bosses">
        {WORLDS.map((w) => (
          <li key={w.id}>
            <button type="button" onClick={() => setTaps((t) => ({ ...t, [w.num]: (t[w.num] ?? 0) + 1 }))}>
              <Rival world={w.num} size={74} mood={MOODS[(taps[w.num] ?? 0) % MOODS.length]} />
              World {w.num}
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
