import { useEffect, useRef, useState } from 'react';
import { playGiftLand, playGiftOpen, playGiftTap } from '../../utils/sound.js';
import { gullyArt } from '../ui/Mascot.jsx';
import { drawGiftSky } from './giftSky.js';
import gift from '../../assets/gift.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';
import './Gift.css';

export const GIFT_ART = gift;
const TAPS = 3;
const TITLES = ['Wait! One more thing…', 'Something is inside!', 'One more tap!'];
const LANDS_MS = 1050; // the box is still in the air before this
const TAP_GAP_MS = 220;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The box is drawn in three layers, so the chocolate can rise out from between them. */
const Layer = ({ name, children }) => (
  <svg viewBox="0 0 300 300" className={`gf-box__${name}`} aria-hidden="true">{children}</svg>
);

function Paints() {
  const stops = (id, colors, turn) => (
    <linearGradient id={id} {...turn}>
      {colors.map((c, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />)}
    </linearGradient>
  );
  const down = { x1: 0, y1: 0, x2: 0, y2: 1 };
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {stops('gfBody', ['#5B2AA0', '#8347D6', '#7038C0', '#451C82'])}
        {stops('gfLid', ['#6B35B6', '#9D62EC', '#8649DA', '#56279A'])}
        {stops('gfTop', ['#7A41C9', '#B58AF5'], down)}
        {stops('gfGold', ['#E8A92E', '#FFE58A', '#FFD04D', '#D18F1C'])}
        {stops('gfBow', ['#FFEFA8', '#FFCF4A', '#D7921D'], down)}
        {stops('gfInside', ['#FFF6C9', '#FFC94A'], down)}
        {stops('gfShade', ['rgba(20,5,50,0.45)', 'rgba(20,5,50,0)'], down)}
      </defs>
    </svg>
  );
}

function Box({ taps, isOpen, name, onTap }) {
  return (
    <button type="button" className="gf-box" onPointerDown={(e) => { if (!e.button) onTap(); }} onClick={(e) => { if (!e.detail) onTap(); }} disabled={isOpen} aria-label="Open the gift">
      <span className={`gf-shake gf-shake--${isOpen ? 'open' : taps}`}>
        <Layer name="lid">
          <path d="M22 96 L50 64 H250 L278 96Z" fill="url(#gfTop)" />
          <path d="M129 96 L136 64 H164 L171 96Z" fill="url(#gfBow)" />
          <rect x="16" y="92" width="268" height="48" rx="11" fill="url(#gfLid)" />
          <rect x="22" y="95" width="256" height="6" rx="3" fill="#fff" opacity="0.28" />
          <rect x="129" y="92" width="42" height="48" fill="url(#gfGold)" />
          <g stroke="#B97712" strokeWidth="2" strokeLinejoin="round">
            <path d="M146 66 C118 88 92 92 84 84 L104 72 L92 58 C112 54 132 54 146 62Z" fill="#D7921D" />
            <path d="M154 66 C182 88 208 92 216 84 L196 72 L208 58 C188 54 168 54 154 62Z" fill="#D7921D" />
            <path d="M148 60 C124 72 72 74 70 42 C68 12 118 14 148 54Z" fill="url(#gfBow)" />
            <path d="M152 60 C176 72 228 74 230 42 C232 12 182 14 152 54Z" fill="url(#gfBow)" />
            <path d="M138 55 C116 58 92 56 90 43 C90 30 116 34 138 52Z" fill="#B97712" stroke="none" />
            <path d="M162 55 C184 58 208 56 210 43 C210 30 184 34 162 52Z" fill="#B97712" stroke="none" />
            <rect x="133" y="40" width="34" height="34" rx="12" fill="url(#gfBow)" />
          </g>
          <path d="M80 34 C86 22 104 22 118 32" stroke="#FFFBE0" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M182 30 C194 22 208 22 216 30" stroke="#FFFBE0" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
        </Layer>
        <Layer name="front">
          <path d="M30 136 H270 V268 Q270 286 252 286 H48 Q30 286 30 268Z" fill="url(#gfBody)" />
          {[[62, 176], [98, 238], [60, 250], [96, 164], [238, 168], [204, 188], [206, 262]].map(([x, y]) => (
            <path key={`${x}${y}`} d={`M${x} ${y - 9}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6Z`} fill="#E3CCFF" opacity="0.55" />
          ))}
          <rect x="131" y="136" width="38" height="150" fill="url(#gfGold)" />
          <rect x="30" y="136" width="240" height="26" fill="url(#gfShade)" />
          <g transform="rotate(-6 214 222)">
            <path d="M158 212 L172 202 H262 Q268 202 268 208 V236 Q268 242 262 242 H172 L158 232Z" fill="#FFF7DF" stroke="#D9A441" strokeWidth="2.5" />
            <circle cx="170" cy="222" r="4" fill="#7038C0" />
            <text x="221" y="229" textAnchor="middle" textLength={name.length > 7 ? 82 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
          </g>
        </Layer>
        <span className="gf-leak" />
      </span>
    </button>
  );
}

/** The chocolate. The copies behind the picture give it a real edge while it turns. */
function Bar() {
  const tiltRef = useRef(null);
  const turn = (e) => {
    const box = tiltRef.current.parentElement.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / 150));
    const y = Math.max(-1, Math.min(1, (e.clientY - box.top - box.height / 2) / 220));
    tiltRef.current.style.transform = `rotateY(${x * 38}deg) rotateX(${-y * 22}deg)`;
  };
  const rest = () => { tiltRef.current.style.transform = ''; };
  return (
    <div className="gf-bar" onPointerDown={turn} onPointerMove={turn} onPointerUp={rest} onPointerCancel={rest} onPointerLeave={rest}>
      <div className="gf-spin">
        <div className="gf-tilt" ref={tiltRef}>
          {[-5, -3, -1, 1, 3].map((z) => <i key={z} className="gf-edge" style={{ transform: `translateZ(${z}px)` }} />)}
          <i className="gf-back" />
          <img src={gift} alt="A real Dairy Milk Silk chocolate" draggable="false" />
          <i className="gf-shine" />
        </div>
      </div>
    </div>
  );
}

/** FX-29: the real gift after the cup. He taps the box three times and the chocolate rises out. */
export function Gift({ name, soundEnabled, onOpened }) {
  const [taps, setTaps] = useState(0);
  const isOpen = taps >= TAPS;
  const skyRef = useRef(null);
  const openedAt = useRef(0);
  const lastTap = useRef(0);

  useEffect(() => {
    lastTap.current = performance.now() + (still() ? 0 : LANDS_MS) - TAP_GAP_MS;
    const timer = setTimeout(() => playGiftLand(soundEnabled), 560);
    const stop = still() ? null : drawGiftSky(skyRef.current, () => openedAt.current);
    return () => { clearTimeout(timer); stop?.(); };
  }, [soundEnabled]);

  const onTap = () => {
    const now = performance.now();
    if (isOpen || now - lastTap.current < TAP_GAP_MS) return;
    lastTap.current = now;
    playGiftTap(soundEnabled, taps);
    if (taps + 1 === TAPS) {
      openedAt.current = now;
      playGiftOpen(soundEnabled);
      onOpened();
    }
    setTaps(taps + 1);
  };

  return (
    <div className={`gf ${isOpen ? 'is-open' : ''}`} style={{ '--gift': `url(${gift})`, '--taps': taps }}>
      <Paints />
      <div className="gf-scene" style={{ backgroundImage: `url(${stadium})` }} />
      <i className="gf-lamp gf-lamp--left" />
      <i className="gf-lamp gf-lamp--right" />
      <div className="gf-rays" />
      <canvas ref={skyRef} className="gf-sky" aria-hidden="true" />
      <i className="gf-floor" />
      {isOpen ? <><i className="gf-beam" /><i className="gf-bloom" /><Bar /><i className="gf-ring" /><i className="gf-ring gf-ring--late" /></> : null}
      <Box taps={taps} isOpen={isOpen} name={name || 'Champion'} onTap={onTap} />

      {isOpen ? (
        <>
          <div className="gf-head gf-head--won"><h1>A real gift for you!</h1></div>
          <div className="gf-note">
            <img src={gullyArt(10, 'happy')} alt="" draggable="false" />
            <p>This one is not only in the game. Your <b>real Dairy Milk Silk</b> is waiting for you!</p>
          </div>
        </>
      ) : (
        <>
          <div className={`gf-head ${taps ? '' : 'gf-head--first'}`} key={taps}><h1>{TITLES[taps]}</h1></div>
          <img src={gullyArt(10, taps ? 'happy' : 'thinking')} alt="" className="gf-gully" draggable="false" key={taps ? 'wow' : 'hm'} />
          <p className="gf-hint">Tap the gift!</p>
        </>
      )}
    </div>
  );
}
