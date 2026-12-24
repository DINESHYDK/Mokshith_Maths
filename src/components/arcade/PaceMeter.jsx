import { useRef } from 'react';
import { TrendingUp } from 'lucide-react';
import { MATCH_LEVELS } from '../../engine/index.js';
import { playDial } from '../../utils/sound.js';
import { GullyFace } from '../ui/Mascot.jsx';

const [CX, CY, R] = [170, 160, 112];
const ZONES = MATCH_LEVELS.filter((l) => l.id !== 'grows');
const GROWS = MATCH_LEVELS.find((l) => l.id === 'grows');
const HALF = 90 / ZONES.length; // each zone is two halves wide
const midOf = (i) => -90 + HALF * (2 * i + 1); // 0 points up

const at = (r, deg) => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)];
const arc = (r, from, to) => `M${at(r, from).join(' ')}A${r} ${r} 0 0 1 ${at(r, to).join(' ')}`;

/**
 * How hard, as a speedometer (FX-32). Tap a zone, drag the needle or use the arrow keys.
 * "Grows with me" is not harder than Hard, so it is a button of its own, and the needle then moves by itself.
 */
export function PaceMeter({ value, onChange, stage, soundEnabled, note }) {
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const chosen = useRef(value); // a fast drag must not click twice before the next render
  chosen.current = value;
  const grows = value === GROWS.id;
  const index = ZONES.findIndex((l) => l.id === value);
  const level = MATCH_LEVELS.find((l) => l.id === value);

  const choose = (i) => {
    const next = ZONES[Math.max(0, Math.min(ZONES.length - 1, i))];
    if (next.id === chosen.current) return;
    chosen.current = next.id;
    playDial(soundEnabled, i * 4);
    onChange(next.id);
  };

  const point = (e) => {
    const box = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 340 - CX;
    const y = CY - ((e.clientY - box.top) / box.height) * 178;
    const deg = Math.max(-89, Math.min(89, (Math.atan2(x, Math.max(y, 0)) * 180) / Math.PI));
    choose(Math.floor((deg + 90) / (HALF * 2)));
  };

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    choose(grows ? 1 : index + step);
  };

  return (
    <div className={`pm pm--${value}`}>
      <div
        className="pm__dial"
        role="slider"
        tabIndex={0}
        aria-label="How hard"
        aria-valuemin={1}
        aria-valuemax={ZONES.length}
        aria-valuenow={grows ? 2 : index + 1}
        aria-valuetext={`${level.name}. ${level.text}`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); point(e); }}
        onPointerMove={(e) => { if (dragging.current) point(e); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <svg ref={svgRef} viewBox="0 0 340 178" aria-hidden="true">
          {ZONES.map((l, i) => {
            const [x, y] = at(R + 25, midOf(i));
            return (
              <g key={l.id} className={`pm__zone pm__zone--${l.id} ${grows || i === index ? 'is-on' : ''}`} style={{ '--i': i }}>
                <path d={arc(R, midOf(i) - HALF + 2, midOf(i) + HALF - 2)} />
                <text x={x} y={i === 1 ? y : y + 3} textAnchor={['end', 'middle', 'start'][i]}>{l.name}</text>
              </g>
            );
          })}
          {Array.from({ length: 19 }, (_, i) => {
            const [[x1, y1], [x2, y2]] = [at(R - 20, i * 10 - 90), at(R - (i % 3 ? 25 : 31), i * 10 - 90)];
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="pm__tick" />;
          })}
          <g className="pm__needle" style={{ '--to': `${grows ? 0 : midOf(index)}deg` }}>
            <path d={`M${CX - 7} ${CY}L${CX - 1.5} ${CY - 92}Q${CX} ${CY - 96} ${CX + 1.5} ${CY - 92}L${CX + 7} ${CY}Z`} />
          </g>
        </svg>
        <span className="pm__hub"><GullyFace stage={stage} size={58} /></span>
      </div>
      <p key={value} className="pm__name" aria-live="polite"><b>{level.name}</b><span>{note ?? level.text}</span></p>
      <button type="button" className="pm__grows" aria-pressed={grows} onClick={() => onChange(grows ? 'medium' : GROWS.id)}>
        <TrendingUp size={24} strokeWidth={2.75} aria-hidden="true" />
        <span>{GROWS.name}<small>Starts easy, and gets harder as you win</small></span>
        <i aria-hidden="true" />
      </button>
    </div>
  );
}
