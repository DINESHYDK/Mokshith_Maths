import { useState } from 'react';
import { MathText } from '../ui/MathText.jsx';
import { Angle, Clock } from './TopicVisuals.jsx';
import { useDone } from './useDone.js';

/** Hands-on lesson activities for Worlds 3 to 10. */

/** Deal balls one round at a time, until there are not enough for everyone. */
function DealPlay({ total, groups, onDone, onTap }) {
  const [each, setEach] = useState(0);
  const left = total - each * groups;
  const finished = left < groups;
  useDone(finished, onDone);
  return (
    <>
      <div className="tv-groups tv-groups--deal">
        {Array.from({ length: groups }, (_, g) => <span key={g}>{Array.from({ length: each }, (_, i) => <i key={i} />)}</span>)}
      </div>
      <p className="play-count" aria-live="polite">{left} {left === 1 ? 'ball' : 'balls'} left. Each group has {each}.</p>
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setEach((n) => n + 1); }}>
        {finished ? 'All shared!' : 'Give 1 to each'}
      </button>
    </>
  );
}

/** Shows the working one line at a time, so he can think before each one. */
function RevealPlay({ items, onDone, onTap }) {
  const [n, setN] = useState(1);
  const finished = n >= items.length;
  useDone(finished, onDone);
  return (
    <>
      <ol className="mv-steps mv-steps--reveal">
        {items.map((item, i) => <li key={item} className={i < n ? '' : 'is-hidden'} aria-hidden={i >= n}><span><MathText>{item}</MathText></span></li>)}
      </ol>
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setN((v) => Math.min(items.length, v + 1)); }}>
        {finished ? 'Got it!' : 'What next?'}
      </button>
    </>
  );
}

const chips = (list) => `play-chips ${Math.max(...list.map((o) => String(o).length)) > 14 ? 'play-chips--long' : ''}`;

/** Tap everything that fits. A wrong tap just shakes, so he can keep looking. */
function PickPlay({ options, right, onDone, onTap }) {
  const [found, setFound] = useState([]);
  const [miss, setMiss] = useState(null);
  const finished = found.length === right.length;
  useDone(finished, onDone);
  return (
    <>
      <div className={chips(options)}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`play-chip ${found.includes(o) ? 'is-on' : ''} ${miss === o ? 'is-miss' : ''}`}
            aria-pressed={found.includes(o)}
            disabled={finished}
            onAnimationEnd={() => setMiss(null)}
            onClick={() => {
              onTap?.();
              if (!right.includes(o)) setMiss(o);
              else {
                setMiss(null);
                setFound((f) => (f.includes(o) ? f : [...f, o]));
              }
            }}
          >
            <MathText>{o}</MathText>
          </button>
        ))}
      </div>
      <p className="play-count" aria-live="polite">{miss ? 'Not that one. Keep looking!' : `Found ${found.length} of ${right.length}`}</p>
    </>
  );
}

function OrderPlay({ items, onDone, onTap }) {
  // Always the same mix, and never already in order.
  const [mixed] = useState(() => [...items.filter((_, i) => i % 2), ...items.filter((_, i) => i % 2 === 0)]);
  const [n, setN] = useState(0);
  const [miss, setMiss] = useState(null);
  useDone(n === items.length, onDone);
  return (
    <>
      <div className={chips(items)}>
        {mixed.map((o) => {
          const place = items.indexOf(o);
          return (
            <button
              key={o}
              type="button"
              className={`play-chip ${place < n ? 'is-on' : ''} ${miss === o ? 'is-miss' : ''}`}
              disabled={place < n}
              onAnimationEnd={() => setMiss(null)}
              onClick={() => {
                onTap?.();
                if (place === n) {
                  setMiss(null);
                  setN((v) => (v === place ? v + 1 : v));
                } else setMiss(o);
              }}
            >
              {place < n ? <small>{place + 1}</small> : null}<MathText>{o}</MathText>
            </button>
          );
        })}
      </div>
      <p className="play-count" aria-live="polite">{miss ? 'Not yet. Try another one.' : `${n} of ${items.length} in order`}</p>
    </>
  );
}

function SlicePlay({ parts, goal, onDone, onTap }) {
  const [on, setOn] = useState([]);
  const finished = on.length === goal;
  useDone(finished, onDone);
  return (
    <>
      <div className="play-slices" style={{ gridTemplateColumns: `repeat(${parts > 5 ? Math.ceil(parts / 2) : parts}, 1fr)` }}>
        {Array.from({ length: parts }, (_, i) => (
          <button
            key={i}
            type="button"
            className={on.includes(i) ? 'is-on' : ''}
            aria-label={`Part ${i + 1}`}
            aria-pressed={on.includes(i)}
            disabled={finished}
            onClick={() => { onTap?.(); setOn((v) => (v.includes(i) ? v.filter((x) => x !== i) : v.length < goal ? [...v, i] : v)); }}
          />
        ))}
      </div>
      <p className="play-count" aria-live="polite">{on.length} of {parts} parts coloured</p>
    </>
  );
}

function ClockPlay({ h, m, onDone, onTap }) {
  const [time, setTime] = useState([12, 0]);
  const finished = time[0] === h && time[1] === m;
  useDone(finished, onDone);
  const move = (dh, dm) => {
    onTap?.();
    setTime(([a, b]) => (a === h && b === m ? [a, b] : [((a - 1 + dh) % 12) + 1, (b + dm) % 60]));
  };
  return (
    <>
      <Clock h={time[0]} m={time[1]} />
      <p className="play-count" aria-live="polite">Your clock says {time[0]}:{String(time[1]).padStart(2, '0')}</p>
      <div className="play-row">
        <button type="button" className="play-btn" disabled={finished} onClick={() => move(1, 0)}>+1 hour</button>
        <button type="button" className="play-btn" disabled={finished} onClick={() => move(0, 5)}>+5 min</button>
      </div>
    </>
  );
}

function OpenPlay({ from, to, onDone, onTap }) {
  const [deg, setDeg] = useState(from);
  const finished = deg === to;
  useDone(finished, onDone);
  return (
    <>
      <Angle deg={deg} />
      <p className="play-count" aria-live="polite">{deg}°</p>
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setDeg((d) => Math.min(to, d + 15)); }}>
        {finished ? 'A square corner!' : 'Open it wider'}
      </button>
    </>
  );
}

function WalkPlay({ w, h, onDone, onTap }) {
  const [n, setN] = useState(0);
  useDone(n === 4, onDone);
  const sides = [w, h, w, h];
  const k = Math.min(200 / w, 96 / h);
  const [rw, rh] = [w * k, h * k];
  const x = (270 - rw) / 2;
  const corners = [[x, 24], [x + rw, 24], [x + rw, 24 + rh], [x, 24 + rh], [x, 24]];
  const spots = [[135, 17], [x + rw + 14, 30 + rh / 2], [135, rh + 46], [x - 14, 30 + rh / 2]];
  const total = sides.slice(0, n).reduce((a, b) => a + b, 0);
  return (
    <>
      <svg className="tv" viewBox={`0 0 270 ${rh + 52}`} style={{ '--tv-w': '270px', aspectRatio: `270 / ${rh + 52}` }} role="img" aria-label={`A ${w} by ${h} rectangle`}>
        <rect x={x} y="24" width={rw} height={rh} className="tv-off" />
        <polyline points={corners.slice(0, n + 1).map((c) => c.join(',')).join(' ')} className="tv-walk" />
        <circle cx={corners[n][0]} cy={corners[n][1]} r="8" className="tv-ball" />
        {spots.map(([sx, sy], i) => <text key={i} x={sx} y={sy} className="tv-num">{sides[i]}</text>)}
      </svg>
      <p className="play-count" aria-live="polite">{n ? `${sides.slice(0, n).join(' + ')} = ${total}` : 'Start at the ball'}</p>
      <button type="button" className="play-btn" disabled={n === 4} onClick={() => { onTap?.(); setN((v) => Math.min(4, v + 1)); }}>
        {n === 4 ? 'All the way round!' : `Walk ${sides[n]}`}
      </button>
    </>
  );
}

export const TOPIC_PLAYS = {
  deal: DealPlay, reveal: RevealPlay, pick: PickPlay, order: OrderPlay, slice: SlicePlay, clockset: ClockPlay, open: OpenPlay, walk: WalkPlay,
};
