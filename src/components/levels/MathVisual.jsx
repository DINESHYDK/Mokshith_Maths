import { MathText } from '../ui/MathText.jsx';
import { Rival } from '../ui/Rival.jsx';
import { TOPIC_VISUALS } from './TopicVisuals.jsx';

/** Draws the picture data from src/engine/worlds. Never shows a hidden answer. */

export function Ball({ tone = 'a', crossed = false }) {
  return <span className={`mv-ball mv-ball--${tone} ${crossed ? 'mv-ball--crossed' : ''}`} aria-hidden="true" />;
}

export function Balls({ groups, crossed = 0, sign }) {
  const label = crossed ? `${groups[0]} balls, ${crossed} crossed out` : groups.map((g) => `${g} balls`).join(' and ');
  return (
    <div className="mv-balls" role="img" aria-label={label}>
      {groups.map((n, g) => (
        <div key={g} className="mv-joined">
          {g && sign ? <b className="mv-sign">{sign}</b> : null}
          <div className={`mv-balls__group ${n > 10 ? 'mv-balls__group--wide' : ''}`}>
            {Array.from({ length: n }, (_, i) => (
              <Ball key={i} tone={['a', 'b', 'c'][g]} crossed={i >= n - crossed} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Tray({ filled, loose, moved = 0 }) {
  return (
    <div className="mv-tray-wrap" role="img" aria-label={`Tray with ${filled} of 10 spots filled, ${loose} balls outside`}>
      <div className="mv-tray">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="mv-spot">
            {i < filled ? <Ball tone={i >= filled - moved ? 'b' : 'a'} /> : null}
          </span>
        ))}
      </div>
      {loose > 0 ? (
        <div className="mv-loose">
          {Array.from({ length: loose }, (_, i) => (
            <Ball key={i} tone="b" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Open number line. `at` is how many hops are done; leave it out to show them all. */
export function NumberLine({ stops, jumps, hideLast = false, at }) {
  const done = at ?? jumps.length;
  const down = typeof stops[0] === 'number' && stops[0] > stops[stops.length - 1];
  const width = 320;
  const pad = 30;
  const gap = (width - pad * 2) / (stops.length - 1);
  const x = (i) => (down ? width - pad - i * gap : pad + i * gap);
  const lift = Math.min(46, 22 + gap / 4);
  const label = hideLast ? stops.slice(0, -1).join(', ') : stops.join(', ');
  return (
    <svg className="mv-line" viewBox={`0 0 ${width} 116`} role="img" aria-label={`Number line: ${label}. Jumps: ${jumps.join(', ')}`}>
      <line x1="8" x2={width - 8} y1="78" y2="78" stroke="#9AA4C4" strokeWidth="3" strokeLinecap="round" />
      {jumps.map((j, i) =>
        i < done ? (
          <g key={i}>
            <path d={`M ${x(i)} 74 Q ${(x(i) + x(i + 1)) / 2} ${74 - lift * 1.7} ${x(i + 1)} 74`} fill="none" stroke="var(--w)" strokeWidth="3.5" strokeLinecap="round" />
            <text x={(x(i) + x(i + 1)) / 2} y={74 - lift - 6} className="mv-line__jump">{j}</text>
          </g>
        ) : null
      )}
      {stops.map((s, i) => {
        const hidden = (hideLast && i === stops.length - 1) || i > done;
        return (
          <g key={i} opacity={i > done ? 0.45 : 1}>
            <circle cx={x(i)} cy="78" r="6.5" fill={i === done && at !== undefined ? 'var(--w)' : '#F8F9FF'} />
            <text x={x(i)} y="106" className="mv-line__stop">{hidden ? '?' : s}</text>
          </g>
        );
      })}
    </svg>
  );
}

const PLACES = [
  { value: 100, name: 'hundreds', one: 'hundred', key: 'h' },
  { value: 10, name: 'tens', one: 'ten', key: 't' },
  { value: 1, name: 'ones', one: 'one', key: 'o' },
];

export function BlockSet({ n, counts = false }) {
  return (
    <div className="mv-blocks">
      {PLACES.map((p) => {
        const count = Math.floor(n / p.value) % 10;
        if (!count) return null;
        return (
          <div key={p.key} className="mv-blocks__col">
            <div className={`mv-blocks__pile mv-blocks__pile--${p.key}`}>
              {Array.from({ length: count }, (_, i) => (
                <i key={i} className={`mv-block mv-block--${p.key}`} />
              ))}
            </div>
            {counts ? <span>{count} {count === 1 ? p.one : p.name}</span> : null}
          </div>
        );
      })}
    </div>
  );
}

function Blocks({ numbers, counts, sign }) {
  // Without counts this can be the question itself, so describe the blocks, not the number.
  const describe = (n) =>
    PLACES.map((p) => [Math.floor(n / p.value) % 10, p]).filter(([c]) => c).map(([c, p]) => `${c} ${c === 1 ? p.one : p.name}`).join(', ');
  return (
    <div className="mv-blockrows" role="img" aria-label={`Blocks: ${numbers.map(describe).join(' and ')}`}>
      {numbers.map((n, i) => (
        <div key={i} className="mv-joined">
          {i && sign ? <b className="mv-sign">{sign}</b> : null}
          <BlockSet n={n} counts={counts} />
        </div>
      ))}
    </div>
  );
}

function Houses({ n }) {
  return (
    <div className="mv-houses" role="img" aria-label={`${n} in place value houses`}>
      {PLACES.map((p) => (
        <div key={p.key} className={`mv-house mv-house--${p.key}`}>
          <span className="mv-house__roof" />
          <strong>{Math.floor(n / p.value) % 10}</strong>
          <span>{p.name}</span>
        </div>
      ))}
    </div>
  );
}

/** Written addition. `show` is how many columns are worked out, from the ones. */
function Column({ a, b, show }) {
  const at = (n, i) => Math.floor(n / 10 ** (2 - i)) % 10;
  const total = a + b;
  const cells = [0, 1, 2];
  const isShown = (i) => 3 - i <= show;
  const carryInto = (i) => (i < 2 && 2 - i <= show && (a % 10 ** (2 - i)) + (b % 10 ** (2 - i)) >= 10 ** (2 - i) ? 1 : '');
  return (
    <div className="mv-column" role="img" aria-label={`${a} plus ${b}, written in columns`}>
      <span />{cells.map((i) => <small key={i}>{carryInto(i)}</small>)}
      <span />{cells.map((i) => <b key={i}>{at(a, i)}</b>)}
      <span>+</span>{cells.map((i) => <b key={i}>{at(b, i)}</b>)}
      <hr />
      <span />{cells.map((i) => <b key={i} className="mv-column__sum">{isShown(i) ? at(total, i) : '?'}</b>)}
    </div>
  );
}

/**
 * Rows of balls. `cut` leaves a gap after that many columns, `crossed` crosses out the
 * last columns and `dim` fades every column from that one on.
 */
export function Dots({ rows, cols, cut, crossed = 0, dim = cols }) {
  const size = Math.min(24, 262 / cols - 3);
  return (
    <div
      className="mv-dots"
      role="img"
      aria-label={`${rows} ${rows === 1 ? 'row' : 'rows'} of ${cols} balls${crossed ? `, ${crossed} crossed out in each row` : ''}`}
      style={{ '--max': `${size}px`, '--rows': rows, '--cols': cols }}
    >
      {Array.from({ length: rows * cols }, (_, i) => {
        const col = i % cols;
        const kind = `${cut && col >= cut ? 'is-b' : ''} ${col === cut ? 'is-cut' : ''} ${col >= cols - crossed ? 'is-out' : ''} ${col >= dim ? 'is-dim' : ''}`;
        return <i key={i} className={kind} />;
      })}
    </div>
  );
}

const HOUSES = ['Th', 'H', 'T', 'O'];

/** A number in its houses, and the same number after times 10 or 100. */
export function Shift({ n, by, hide = false }) {
  const row = (value) => String(value).padStart(4, ' ').split('');
  const cell = (d, i) => <b key={i} className={d === ' ' ? 'is-empty' : ''}>{d}</b>;
  return (
    <div className="mv-shift" role="img" aria-label={hide ? `${n} in place value houses` : `${n} becomes ${n * by}`}>
      <span />{HOUSES.map((h) => <small key={h}>{h}</small>)}
      <span />{row(n).map(cell)}
      <span>×{by}</span>{row(n * by).map((d, i) => cell(hide && d !== ' ' ? '?' : d, i))}
    </div>
  );
}

/** A big times sum cut into smaller boxes. `show` fills in the answers. */
function Box({ cols, rows, show }) {
  const parts = rows.flatMap((r) => cols.map((c) => [c, typeof r === 'string' ? r : `× ${r}`, r]));
  return (
    <div
      className="mv-box"
      role="img"
      aria-label={parts.map(([c, r, by]) => `${c} ${r}${show ? ` is ${c * by}` : ''}`).join(', ')}
      style={{ gridTemplateColumns: cols.length > 1 ? '1.5fr 1fr' : '1fr' }}
    >
      {parts.map(([c, r, by], i) => (
        <div key={i} className={`mv-box__part mv-box__part--${i % 4}`}>
          <span>{c} {r}</span>
          {show ? <b>{c * by}</b> : null}
        </div>
      ))}
    </div>
  );
}

/** Any picture can also carry `eq`, the sum it shows, and `note`, a few words that explain it. */
export function MathVisual({ visual }) {
  if (!visual) return null;
  const { eq, note, ...picture } = visual;
  if (!eq && !note) return <Picture visual={picture} />;
  return (
    <div className="mv-with">
      <Picture visual={picture} />
      {eq ? <p className="mv-eq"><MathText>{eq}</MathText></p> : null}
      {note ? <p className="mv-note"><MathText>{note}</MathText></p> : null}
    </div>
  );
}

function Picture({ visual }) {
  switch (visual.type) {
    case 'balls':
      return <Balls {...visual} />;
    case 'tray':
      return <Tray {...visual} />;
    case 'line':
      return <NumberLine {...visual} />;
    case 'blocks':
      return <Blocks {...visual} />;
    case 'houses':
      return <Houses {...visual} />;
    case 'column':
      return <Column {...visual} />;
    case 'steps':
      return (
        <ol className="mv-steps">
          {visual.items.map((item) => (
            <li key={item}><span><MathText>{item}</MathText></span></li>
          ))}
        </ol>
      );
    case 'array':
      return <Dots {...visual} />;
    case 'shift':
      return <Shift {...visual} />;
    case 'box':
      return <Box {...visual} />;
    case 'skip':
      return (
        <div className="mv-skip">
          {Array.from({ length: visual.to / visual.step }, (_, i) => <b key={i}>{(i + 1) * visual.step}</b>)}
        </div>
      );
    case 'rival':
      return (
        <div className="mv-rival">
          <p>“{visual.say}”</p>
          <Rival world={visual.world} size={180} />
        </div>
      );
    case 'big':
      return (
        <div className="mv-big">
          <strong>{visual.value}</strong>
          <span>{visual.label}</span>
        </div>
      );
    default: {
      const Visual = TOPIC_VISUALS[visual.type];
      return Visual ? <Visual {...visual} /> : null;
    }
  }
}
