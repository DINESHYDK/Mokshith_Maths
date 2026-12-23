import { useEffect, useRef, useState } from 'react';
import { Ball, BlockSet, Dots, NumberLine, Shift } from './MathVisual.jsx';

/** Hands-on lesson activities. Each calls onDone once it is finished. */

function useDone(finished, onDone) {
  const told = useRef(false);
  useEffect(() => {
    if (finished && !told.current) {
      told.current = true;
      onDone();
    }
  }, [finished, onDone]);
}

function CountPlay({ groups, onDone, onTap }) {
  const total = groups.reduce((a, b) => a + b, 0);
  const [order, setOrder] = useState([]);
  useDone(order.length === total, onDone);
  let index = -1;
  return (
    <div className="mv-balls">
      {groups.map((n, g) => (
        <div key={g} className="mv-balls__group">
          {Array.from({ length: n }, () => {
            index += 1;
            const id = index;
            const seen = order.indexOf(id);
            return (
              <button
                key={id}
                type="button"
                className={`play-ball ${seen >= 0 ? 'play-ball--counted' : ''}`}
                aria-label={seen >= 0 ? `Ball ${seen + 1}` : 'Count this ball'}
                onClick={() => {
                  if (order.includes(id)) return;
                  onTap?.();
                  setOrder((o) => (o.includes(id) ? o : [...o, id]));
                }}
              >
                <Ball tone={g ? 'b' : 'a'} />
                {seen >= 0 ? <b>{seen + 1}</b> : null}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function FillPlay({ filled, loose, onDone, onTap }) {
  const need = 10 - filled;
  const [moved, setMoved] = useState(0);
  const [drag, setDrag] = useState(null); // { id, x, y, startX, startY }
  const trayRef = useRef(null);
  const full = moved >= need;
  useDone(full, onDone);

  const moveIn = () => {
    onTap?.();
    setMoved((m) => Math.min(need, m + 1));
  };

  const drop = (e) => {
    if (!drag) return;
    const box = trayRef.current.getBoundingClientRect();
    const travelled = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    const inTray =
      e.clientX > box.left - 20 && e.clientX < box.right + 20 && e.clientY > box.top - 20 && e.clientY < box.bottom + 20;
    setDrag(null);
    if (inTray || travelled < 10) moveIn();
  };

  return (
    <div className="mv-tray-wrap">
      <div className={`mv-tray ${full ? 'mv-tray--full' : ''}`} ref={trayRef}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="mv-spot">
            {i < filled ? <Ball /> : i < filled + moved ? <Ball tone="b" /> : null}
          </span>
        ))}
      </div>
      <div className="mv-loose">
        {Array.from({ length: loose - moved }, (_, i) => (
          <button
            key={i}
            type="button"
            className="play-ball play-ball--drag"
            disabled={full}
            aria-label="Move this ball into the tray"
            style={drag?.id === i ? { transform: `translate(${drag.x - drag.startX}px, ${drag.y - drag.startY}px) scale(1.15)`, zIndex: 5 } : undefined}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag({ id: i, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY });
            }}
            onPointerMove={(e) => drag?.id === i && setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY })}
            onPointerUp={drop}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                moveIn();
              }
            }}
          >
            <Ball tone="b" />
          </button>
        ))}
      </div>
    </div>
  );
}

function TakePlay({ total, remove, onDone, onTap }) {
  const [gone, setGone] = useState([]);
  const finished = gone.length === remove;
  useDone(finished, onDone);
  return (
    <>
      <div className="mv-balls mv-balls--take mv-balls--fives">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`play-ball ${gone.includes(i) ? 'play-ball--gone' : ''}`}
            disabled={finished || gone.includes(i)}
            aria-label={gone.includes(i) ? 'Ball taken' : 'Take this ball away'}
            onClick={() => {
              onTap?.();
              setGone((g) => (g.includes(i) || g.length >= remove ? g : [...g, i]));
            }}
          >
            <Ball />
          </button>
        ))}
      </div>
      <p className="play-count" aria-live="polite">Taken: {gone.length} of {remove}</p>
    </>
  );
}

function HopPlay({ stops, jumps, onDone, onTap }) {
  const [at, setAt] = useState(0);
  const finished = at === jumps.length;
  useDone(finished, onDone);
  return (
    <>
      <NumberLine stops={stops} jumps={jumps} at={at} />
      <button
        type="button"
        className="play-btn"
        disabled={finished}
        onClick={() => {
          onTap?.();
          setAt((n) => Math.min(jumps.length, n + 1));
        }}
      >
        {finished ? 'You made it!' : `Hop ${jumps[at]}`}
      </button>
    </>
  );
}

function BuildPlay({ target, onDone, onTap }) {
  const [n, setN] = useState(0);
  const finished = n === target;
  useDone(finished, onDone);
  const digitAt = (v, p) => Math.floor(v / p) % 10;
  return (
    <>
      <div className="play-build">
        {n ? <BlockSet n={n} /> : <span>Your blocks will show here</span>}
      </div>
      <p className="play-count" aria-live="polite">You have {n}. Make {target}.</p>
      <div className="play-row">
        {[100, 10, 1].map((p) => (
          <button
            key={p}
            type="button"
            className="play-btn"
            disabled={finished || digitAt(n, p) >= digitAt(target, p)}
            onClick={() => {
              onTap?.();
              setN((v) => (digitAt(v, p) < digitAt(target, p) ? v + p : v));
            }}
          >
            +{p}
          </button>
        ))}
      </div>
    </>
  );
}

function TradePlay({ tens, ones, onDone, onTap }) {
  const [picked, setPicked] = useState([]);
  const finished = picked.length === 10;
  useDone(finished, onDone);
  return (
    <>
      <div className="mv-blocks">
        <div className="mv-blocks__col">
          <div className="mv-blocks__pile mv-blocks__pile--t">
            {Array.from({ length: tens + (finished ? 1 : 0) }, (_, i) => (
              <i key={i} className={`mv-block mv-block--t ${i >= tens ? 'mv-block--new' : ''}`} />
            ))}
          </div>
          <span>{tens + (finished ? 1 : 0)} tens</span>
        </div>
      </div>
      <div className="mv-balls mv-balls--take">
        {Array.from({ length: ones }, (_, i) =>
          finished && picked.includes(i) ? null : (
            <button
              key={i}
              type="button"
              className={`play-ball ${picked.includes(i) ? 'play-ball--picked' : ''}`}
              disabled={finished || picked.includes(i)}
              aria-label="Pick this one"
              onClick={() => {
                onTap?.();
                setPicked((p) => (p.includes(i) || p.length >= 10 ? p : [...p, i]));
              }}
            >
              <i className="mv-block mv-block--o" />
            </button>
          )
        )}
      </div>
      <p className="play-count" aria-live="polite">{finished ? `${ones - 10} ones left` : `Picked: ${picked.length} of 10`}</p>
    </>
  );
}

/** One tap brings out one more equal group. */
function RowsPlay({ each, groups, onDone, onTap }) {
  const [n, setN] = useState(0);
  const finished = n === groups;
  useDone(finished, onDone);
  return (
    <>
      <div className="play-build play-build--tall">{n ? <Dots rows={n} cols={each} /> : <span>Tap the button to start</span>}</div>
      <p className="play-count" aria-live="polite">{n} × {each} = {n * each}</p>
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setN((v) => Math.min(groups, v + 1)); }}>
        {finished ? 'All out!' : `Add ${each} more`}
      </button>
    </>
  );
}

/** Starts with one row and doubles it. */
function DoublePlay({ cols, times, onDone, onTap }) {
  const [done, setDone] = useState(0);
  const finished = done === times;
  useDone(finished, onDone);
  const rows = 2 ** done;
  return (
    <>
      <div className="play-build play-build--tall"><Dots rows={rows} cols={cols} /></div>
      <p className="play-count" aria-live="polite">{cols} × {rows} = {cols * rows}</p>
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setDone((v) => Math.min(times, v + 1)); }}>
        {finished ? 'Done!' : 'Double it'}
      </button>
    </>
  );
}

/** The same tray of balls, turned on its side. */
function TurnPlay({ rows, cols, onDone, onTap }) {
  const [turned, setTurned] = useState(false);
  const [seen, setSeen] = useState(false);
  useDone(seen, onDone);
  return (
    <>
      <div className="play-build play-build--tall">
        <div key={String(turned)} className={seen ? 'play-turn' : ''}><Dots rows={turned ? cols : rows} cols={turned ? rows : cols} /></div>
      </div>
      <p className="play-count" aria-live="polite">{turned ? `${cols} rows of ${rows}` : `${rows} rows of ${cols}`}</p>
      <button type="button" className="play-btn" onClick={() => { onTap?.(); setTurned((v) => !v); setSeen(true); }}>Turn the tray</button>
    </>
  );
}

function ShiftPlay({ n, by, onDone, onTap }) {
  const [value, setValue] = useState(1);
  const finished = value === by;
  useDone(finished, onDone);
  return (
    <>
      <Shift n={n} by={value} />
      <button type="button" className="play-btn" disabled={finished} onClick={() => { onTap?.(); setValue((v) => Math.min(by, v * 10)); }}>
        {finished ? `${n} × ${by}` : value === 1 ? 'Times 10' : 'Times 10 again'}
      </button>
    </>
  );
}

const PLAYS = {
  count: CountPlay, fill: FillPlay, take: TakePlay, hop: HopPlay, build: BuildPlay, trade: TradePlay,
  rows: RowsPlay, double: DoublePlay, turn: TurnPlay, shift: ShiftPlay,
};

export function ConceptPlay({ play, onDone, onTap }) {
  const Play = PLAYS[play.type];
  return <Play {...play} onDone={onDone} onTap={onTap} />;
}
