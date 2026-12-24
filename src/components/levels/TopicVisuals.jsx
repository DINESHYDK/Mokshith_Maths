import { Fragment } from 'react';
import { MathText } from '../ui/MathText.jsx';

/** Pictures for Worlds 3 to 10. Like MathVisual, they never show a hidden answer. */

const rad = (deg) => (deg * Math.PI) / 180;
const at = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))]; // 0 is up, clockwise

function Svg({ label, w = 220, h = 170, className = '', children }) {
  return (
    <svg className={`tv ${className}`} viewBox={`0 0 ${w} ${h}`} style={{ '--tv-w': `${w}px`, aspectRatio: `${w} / ${h}` }} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** `on` lights up only the first groups, for questions like 2/3 of 24. */
function Groups({ groups, each, on = groups }) {
  return (
    <div className="tv-groups" role="img" aria-label={`${groups} groups of ${each}`}>
      {Array.from({ length: groups }, (_, g) => (
        <span key={g} className={g < on ? '' : 'is-dim'}>{Array.from({ length: each }, (_, i) => <i key={i} />)}</span>
      ))}
    </div>
  );
}

const PLACES = [['ones', 'O'], ['tens', 'T'], ['hundreds', 'H'], ['thousands', 'Th'], ['ten thousands', 'TTh'], ['lakhs', 'L']];

function Places({ n, hide }) {
  const digits = String(n).split('');
  return (
    <div className="tv-places" role="img" aria-label={hide ? 'Empty place value houses' : `${n} in place value houses`}>
      {digits.map((d, i) => (
        <span key={i}><small>{PLACES[digits.length - 1 - i][1]}</small><b>{hide ? '?' : d}</b></span>
      ))}
    </div>
  );
}

function Strip({ rows }) {
  const short = rows.every((r) => r.items.length < 7 && r.items.every((x) => String(x).length < 6));
  return (
    <div className={`tv-strip ${short ? 'tv-strip--short' : ''}`}>
      {rows.map((row, r) => (
        <div key={r} className="tv-strip__row">
          {row.label !== undefined ? <strong>{row.label}</strong> : null}
          <div className={row.items.length > 8 ? 'is-many' : ''}>
            {row.items.map((item, i) => <span key={i} className={row.on?.includes(i) ? 'is-on' : ''}><MathText>{item}</MathText></span>)}
          </div>
        </div>
      ))}
    </div>
  );
}

function slicePath(cx, cy, r, i, parts) {
  const [x1, y1] = at(cx, cy, r, (360 / parts) * i);
  const [x2, y2] = at(cx, cy, r, (360 / parts) * (i + 1));
  return `M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 ${parts < 3 && parts > 1 ? 0 : parts === 1 ? 1 : 0} 1 ${x2} ${y2}Z`;
}

/** Slices from `split` on use the second colour, to show which part they came from. */
const tone = (i, shaded, split) => (i >= shaded ? 'off' : i >= split ? 'other' : 'on');

function PieShape({ cx, cy, r, parts, shaded, split }) {
  if (parts === 1) return <circle cx={cx} cy={cy} r={r} className="tv-on" />;
  return Array.from({ length: parts }, (_, i) => <path key={i} d={slicePath(cx, cy, r, i, parts)} className={`tv-${tone(i, shaded, split)}`} />);
}

/**
 * A fraction sum drawn with circles, each with its fraction below.
 * `items` mixes signs ('+', '−', '=', '?') with [coloured, parts, split].
 */
function PieSum({ items }) {
  return (
    <div className="tv-piesum" role="img" aria-label={items.map((x) => (Array.isArray(x) ? `${x[0]} of ${x[1]} parts` : x)).join(' ')}>
      {items.map((x, i) => {
        if (x === '?') return <span key={i}><i className="tv-piesum__ask">?</i></span>;
        if (!Array.isArray(x)) return <b key={i}>{x}</b>;
        const [shaded, parts, split] = x;
        return (
          <span key={i}>
            <svg viewBox="0 0 80 80" aria-hidden="true"><PieShape cx={40} cy={40} r={38} parts={parts} shaded={shaded} split={split} /></svg>
            <MathText>{`${shaded}/${parts}`}</MathText>
          </span>
        );
      })}
    </div>
  );
}

function Pies({ whole, shaded, parts }) {
  const n = whole + (shaded ? 1 : 0);
  const cols = Math.min(n, 3);
  const rows = Math.ceil(n / 3);
  return (
    <Svg label={`${whole} whole circles, and ${shaded} of ${parts} parts of another`} w={cols * 92} h={rows * 92}>
      {Array.from({ length: n }, (_, i) => (
        <PieShape key={i} cx={46 + (i % 3) * 92} cy={46 + Math.floor(i / 3) * 92} r={40} parts={parts} shaded={i < whole ? parts : shaded} />
      ))}
    </Svg>
  );
}

/**
 * Bars cut into parts, one per row: [coloured, parts, split]. Very thin parts are left out.
 *   labels  a name in front of each bar     signs  +, − or = in front of the name
 *   cell    what one part is worth, written inside every part
 * Leave labels out when naming the bar is the question.
 */
function Bars({ rows, plain, labels, signs, cell }) {
  return (
    <div className={`tv-bars ${labels ? 'tv-bars--named' : ''} ${signs ? 'tv-bars--signed' : ''}`} role="img" aria-label={rows.map(([a, b], r) => `${signs?.[r] ?? ''} ${labels?.[r] ?? ''} ${a} of ${b} parts coloured`.trim()).join('. ')}>
      {rows.map(([a, b, split], r) => (
        <Fragment key={r}>
          {signs ? <b className="tv-bars__sign">{signs[r]}</b> : null}
          {labels ? <b className="tv-bars__name"><MathText>{labels[r]}</MathText></b> : null}
          {b > 24 || (plain && b > 20) ? (
            <div className="tv-bar"><i className="is-on" style={{ flex: a }} />{a < b ? <i style={{ flex: b - a }} /> : null}</div>
          ) : (
            <div className="tv-bar">{Array.from({ length: b }, (_, i) => <i key={i} className={`is-${tone(i, a, split)}`}>{cell}</i>)}</div>
          )}
        </Fragment>
      ))}
    </div>
  );
}

/** Ten columns of ten, filled column by column. */
function Grid({ shaded }) {
  return (
    <div className="tv-grid" role="img" aria-label="A grid of 100 squares, partly coloured">
      {Array.from({ length: 100 }, (_, i) => <i key={i} className={i < shaded ? 'is-on' : ''} />)}
    </div>
  );
}

function Stack({ rows }) {
  const cut = (r) => String(r).split('.');
  return (
    <div className="tv-stack" role="img" aria-label={rows.join(', ')}>
      {rows.map((r, i) => <div key={r} className={i === 2 ? 'is-total' : ''}><b>{cut(r)[0]}</b><i>.</i><b>{cut(r)[1]}</b></div>)}
    </div>
  );
}

export function Clock({ h, m }) {
  const hand = (deg, len, cls) => {
    const [x, y] = at(100, 100, len, deg);
    return <line x1="100" y1="100" x2={x} y2={y} className={cls} />;
  };
  return (
    <Svg label="A clock face with two hands" w={200} h={200} className="tv--clock">
      <circle cx="100" cy="100" r="96" className="tv-face" />
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = at(100, 100, 93, i * 6);
        const [x2, y2] = at(100, 100, i % 5 ? 88 : 84, i * 6);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tv-tick" strokeWidth={i % 5 ? 1.5 : 3.5} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = at(100, 101, 70, (i + 1) * 30);
        return <text key={i} x={x} y={y + 6} className="tv-num">{i + 1}</text>;
      })}
      {hand((h % 12) * 30 + m / 2, 44, 'tv-hour')}
      {hand(m * 6, 74, 'tv-minute')}
      <circle cx="100" cy="100" r="6" className="tv-dot" />
    </Svg>
  );
}

function Thermo({ at: now, from }) {
  // The scale must hold both the start and the end
  const base = Math.floor(Math.min(now, from ?? now) / 10) * 10;
  const lo = Math.max(now, from ?? now) > base + 20 ? base : Math.max(0, base - 10);
  const hi = lo + 30;
  const x = (t) => 24 + ((t - lo) / 30) * 252;
  return (
    <Svg label="A thermometer lying on its side" w={300} h={92}>
      <rect x="10" y="20" width="280" height="22" rx="11" className="tv-off" />
      <circle cx="16" cy="31" r="15" className="tv-hot" />
      <rect x="14" y="24" width={x(now) - 14} height="14" rx="3" className="tv-hot" />
      {from !== undefined ? <line x1={x(from)} x2={x(from)} y1="12" y2="46" className="tv-mark" /> : null}
      {Array.from({ length: hi - lo + 1 }, (_, i) => (
        <line key={i} x1={x(lo + i)} x2={x(lo + i)} y1="46" y2={i % 10 === 0 ? 64 : i % 5 === 0 ? 58 : 53} className="tv-tick" strokeWidth={i % 10 ? 1.5 : 3} />
      ))}
      {[lo, lo + 10, lo + 20, hi].map((t) => <text key={t} x={x(t)} y="84" className="tv-num">{t}°</text>)}
    </Svg>
  );
}

function Poly({ sides, turn = 0 }) {
  const start = sides % 2 ? 0 : 180 / sides;
  const pts = Array.from({ length: sides }, (_, i) => at(85, 85, 72, start + turn + (360 / sides) * i).join(','));
  return <Svg label={`A shape with ${sides} sides`} w={170} h={170}><polygon points={pts.join(' ')} className="tv-shape" /></Svg>;
}

function Rect({ w, h, labels = [], grid, cut }) {
  // Room for the side's label, so a long one like 12 cm is never cut
  const left = labels[1] ? 18 + String(labels[1]).length * 10 : 35;
  const right = labels[1] ? 10 : 35;
  const scale = Math.min((260 - left - right) / w, 100 / h);
  const rw = Math.max(56, w * scale);
  const rh = Math.max(34, h * scale);
  const x = left + (260 - left - right - rw) / 2;
  const y = 8;
  return (
    <Svg label={`A rectangle${labels.filter(Boolean).length ? `, sides ${labels.filter(Boolean).join(' and ')}` : ''}`} w={260} h={rh + 42}>
      <rect x={x} y={y} width={rw} height={rh} className="tv-shape" />
      {grid ? Array.from({ length: w - 1 }, (_, i) => <line key={`c${i}`} x1={x + ((i + 1) * rw) / w} x2={x + ((i + 1) * rw) / w} y1={y} y2={y + rh} className="tv-inner" />) : null}
      {grid ? Array.from({ length: h - 1 }, (_, i) => <line key={`r${i}`} x1={x} x2={x + rw} y1={y + ((i + 1) * rh) / h} y2={y + ((i + 1) * rh) / h} className="tv-inner" />) : null}
      {cut ? <line x1={x} x2={x + rw} y1={y} y2={y + rh} className="tv-inner" strokeWidth="4" /> : null}
      {labels[0] ? <text x={x + rw / 2} y={y + rh + 25} className="tv-num">{labels[0]}</text> : null}
      {labels[1] ? <text x={x - 8} y={y + rh / 2 + 6} className="tv-num tv-num--end">{labels[1]}</text> : null}
    </Svg>
  );
}

export function Angle({ deg }) {
  const [cx, cy, r] = [110, 112, 92];
  const [x, y] = [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))];
  const arc = deg === 90 ? `M${cx + 20} ${cy}v-20h-20` : `M${cx + 28} ${cy}A28 28 0 0 0 ${cx + 28 * Math.cos(rad(deg))} ${cy - 28 * Math.sin(rad(deg))}`;
  return (
    <Svg label="An angle made by two lines" h={126}>
      <path d={arc} className="tv-arc" />
      <path d={`M${cx + r} ${cy}L${cx} ${cy}L${x} ${y}`} className="tv-line" />
      <circle cx={cx} cy={cy} r="5" className="tv-dot" />
    </Svg>
  );
}

/** Two or three pictures next to each other, each with its name. */
function Side({ items, sign }) {
  return (
    <div className="tv-side-by">
      {items.map(({ name, ...visual }, i) => {
        const Visual = TOPIC_VISUALS[visual.type];
        return (
          <Fragment key={name}>
            {i && sign ? <b>{sign}</b> : null}
            <span><Visual {...visual} /><small>{name}</small></span>
          </Fragment>
        );
      })}
    </div>
  );
}

const TRIANGLES = { equilateral: '100,14 32,132 168,132', isosceles: '100,8 58,132 142,132', scalene: '58,30 24,132 184,132' };
const Triangle = ({ kind }) => <Svg label={`A triangle, ${kind}`} w={200} h={146}><polygon points={TRIANGLES[kind]} className="tv-shape" /></Svg>;

function Lines({ kind }) {
  const paths = { parallel: 'M20 35H200M20 85H200', cross: 'M25 20L195 100M25 90L195 35', perp: 'M20 95H200M110 10V95' };
  return (
    <Svg label={{ parallel: 'Two lines side by side', cross: 'Two lines that cross', perp: 'Two lines that meet' }[kind]} h={115}>
      {kind === 'perp' ? <path d="M110 77h18v18" className="tv-arc" /> : null}
      <path d={paths[kind]} className="tv-line" />
    </Svg>
  );
}

/** Two angles that fill 90 or 180 degrees. */
function Split({ total, a, show }) {
  const [cx, cy, r] = [total === 90 ? 50 : 110, 116, 100];
  const p = (d, len) => [cx + len * Math.cos(rad(d)), cy - len * Math.sin(rad(d))];
  const wedge = (from, to) => `M${cx} ${cy}L${p(from, r).join(' ')}A${r} ${r} 0 0 0 ${p(to, r).join(' ')}Z`;
  const text = (d, s) => { const [x, y] = p(d, 66); return <text x={x} y={y + 6} className="tv-num tv-num--ink">{s}</text>; };
  return (
    <Svg label={`Two angles make ${total} degrees. One is ${a} degrees`} w={total === 90 ? 170 : 220} h={126}>
      <path d={wedge(0, a)} className="tv-on" />
      <path d={wedge(a, total)} className="tv-other" />
      {text(a / 2, `${a}°`)}
      {text((a + total) / 2, show ? `${total - a}°` : '?')}
    </Svg>
  );
}

function Tri({ angles }) {
  return (
    <Svg label={`A triangle with angles ${angles.join(', ')}`} h={146}>
      <polygon points="20,132 200,132 88,14" className="tv-shape" />
      <text x="58" y="122" className="tv-num tv-num--ink">{angles[0]}</text>
      <text x="158" y="122" className="tv-num tv-num--ink">{angles[1]}</text>
      <text x="94" y="58" className="tv-num tv-num--ink">{angles[2]}</text>
    </Svg>
  );
}

function CircleParts({ r, d, chord }) {
  return (
    <Svg label={`A circle${r ? `, radius ${r}` : d ? `, diameter ${d}` : ''}`} w={180} h={160}>
      <circle cx="90" cy="80" r="74" className="tv-shape" />
      {chord ? <line x1="30" y1="37" x2="152" y2="40" className="tv-mark" /> : null}
      {r || d ? <line x1={d ? 16 : 90} x2="164" y1="80" y2="80" className="tv-mark" /> : null}
      <circle cx="90" cy="80" r="5" className="tv-dot" />
      {r || d ? <text x={d ? 90 : 126} y="68" className="tv-num tv-num--ink">{r ?? d}</text> : null}
      {chord ? <text x="90" y="60" className="tv-num tv-num--ink">chord</text> : null}
    </Svg>
  );
}

function Cuboid({ l, w, h, labels }) {
  const k = 118 / Math.max(l, h * 1.2, w);
  const W = Math.max(44, l * k);
  const H = Math.max(34, h * k);
  const D = Math.max(22, w * k * 0.45);
  const [x, y] = [58, 10 + D];
  const cells = l * w * h <= 125;
  const lines = [];
  if (cells) {
    for (let i = 1; i < l; i += 1) lines.push(`M${x + (i * W) / l} ${y + H}v${-H}l${D} ${-D}`);
    for (let i = 1; i < h; i += 1) lines.push(`M${x} ${y + (i * H) / h}h${W}l${D} ${-D}`);
    for (let i = 1; i < w; i += 1) lines.push(`M${x + (i * D) / w} ${y - (i * D) / w}h${W}v${H}`);
  }
  return (
    <Svg label={`A box ${labels.join(' by ')}`} w={W + D + 116} h={H + D + 44}>
      <path d={`M${x} ${y}h${W}v${H}h${-W}Z`} className="tv-on" />
      <path d={`M${x} ${y}l${D} ${-D}h${W}l${-D} ${D}Z`} className="tv-top" />
      <path d={`M${x + W} ${y}l${D} ${-D}v${H}l${-D} ${D}Z`} className="tv-side" />
      <path d={lines.join('')} className="tv-inner" />
      <text x={x + W / 2} y={y + H + 25} className="tv-num">{labels[0]}</text>
      <text x={x + W + D / 2 + 8} y={y + H - D / 2 + 18} className="tv-num tv-num--start">{labels[1]}</text>
      <text x={x - 7} y={y + H / 2 + 6} className="tv-num tv-num--end">{labels[2]}</text>
    </Svg>
  );
}

function Towers({ items }) {
  const top = Math.max(...items);
  return (
    <div className="tv-towers" role="img" aria-label={`Towers of ${items.join(', ')}`}>
      {items.map((n, i) => <span key={i}><i style={{ height: `${Math.max(8, (n / top) * 84)}px` }} /><b>{n}</b></span>)}
    </div>
  );
}

const Pie = ({ shaded, parts }) => (
  <Svg label={`A circle cut into ${parts} equal parts`} w={150} h={150}><PieShape cx={75} cy={75} r={68} parts={parts} shaded={shaded} /></Svg>
);

export const TOPIC_VISUALS = {
  side: Side, triangle: Triangle, piesum: PieSum, groups: Groups, places: Places, strip: Strip, pie: Pie, pies: Pies, bars: Bars, grid: Grid, stack: Stack, clock: Clock, thermo: Thermo,
  poly: Poly, rect: Rect, angle: Angle, lines: Lines, split: Split, tri: Tri, circle: CircleParts, cuboid: Cuboid, towers: Towers,
};
