import { useEffect, useRef, useState } from 'react';
import sleep from '../../assets/gully/stage-01-sleep.webp';
import drowsy from '../../assets/gully/stage-01-drowsy.webp';
import giggle from '../../assets/gully/stage-01-giggle.webp';
import win from '../../assets/gully/stage-01-win.webp';
import night from '../../assets/scenes/lane-night.webp';
import dawn from '../../assets/scenes/lane-dawn.webp';
import morning from '../../assets/scenes/lane-morning.webp';
import { buzz } from '../../utils/haptics.js';
import { loadRecordings, playBoing, playGiggle, playSunrise, playYawn } from '../../utils/sound.js';
import './WakeLoader.css';

const POSES = { sleep, drowsy, giggle, win };
const Z_ITEMS = [
  { i: 1, ch: 'z', x: 184, y: 30 },
  { i: 2, ch: 'Z', x: 204, y: -4 },
  { i: 3, ch: 'z', x: 222, y: -44 },
  { i: 4, ch: 'Z', x: 228, y: -92 },
];

/** 4 taps total: each tap pops one Z (4 -> 3 -> 2 -> 1), wakes Gully, then opens the game. */
const STEPS = [
  { pose: 'sleep', say: '', bright: 0.72, dawn: 0, glowOp: 0, glowScale: 0.22, gullyBright: 0.84, anim: '' },
  { pose: 'sleep', say: 'Mmm...', bright: 0.84, dawn: 0.16, glowOp: 0.25, glowScale: 0.42, gullyBright: 0.9, anim: 'wl-anim-nudge' },
  { pose: 'drowsy', say: 'Five more minutes...', bright: 0.96, dawn: 0.42, glowOp: 0.48, glowScale: 0.62, gullyBright: 0.96, anim: 'wl-anim-nudge' },
  { pose: 'giggle', say: 'Hee hee! Almost up!', bright: 1.08, dawn: 0.72, glowOp: 0.72, glowScale: 0.82, gullyBright: 1.02, anim: 'wl-anim-giggle' },
  { pose: 'win', say: "Let's play!", bright: 1.25, dawn: 1, glowOp: 1, glowScale: 1.18, gullyBright: 1.08, anim: 'wl-anim-awake' },
];

const SPARK_PALETTE = ['#7dd3fc', '#fde047', '#b8f26a', '#ffffff'];
const WAKE_PALETTE = ['#fde047', '#b8f26a', '#fdba74', '#ffffff'];

const calmMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeSparks(idBase, x, y, count, palette) {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / count + ((idx % 3) - 1) * 0.16;
    const dist = 28 + (idx % 4) * 10;
    return {
      id: `${idBase}-${idx}`,
      x,
      y,
      color: palette[idx % palette.length],
      dx: `${Math.round(Math.cos(angle) * dist)}px`,
      dy: `${Math.round(Math.sin(angle) * dist)}px`,
    };
  });
}

export function WakeLoader({ soundEnabled, onDone }) {
  const [taps, setTaps] = useState(0);
  const [awake, setAwake] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [ringKey, setRingKey] = useState(0);

  const tapsRef = useRef(0);
  const doneRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    if (soundEnabled) loadRecordings();
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, [soundEnabled]);

  const schedule = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const handleTap = () => {
    if (doneRef.current || tapsRef.current >= 4) return;
    const next = tapsRef.current + 1;
    tapsRef.current = next;
    setTaps(next);
    setPulse((n) => n + 1);
    setRingKey((n) => n + 1);

    // Pop Z from top down: tap 1 -> #4, tap 2 -> #3, tap 3 -> #2, tap 4 -> #1
    const popped = Z_ITEMS.find((z) => z.i === 5 - next);
    const batch = popped
      ? makeSparks(`z${next}`, popped.x, popped.y, next === 4 ? 12 : 7, SPARK_PALETTE)
      : [];
    const burst = next === 4 ? [...batch, ...makeSparks('wake', 105, 95, 16, WAKE_PALETTE)] : batch;

    if (burst.length) {
      setSparks((prev) => [...prev, ...burst]);
      const ids = new Set(burst.map((s) => s.id));
      schedule(() => setSparks((prev) => prev.filter((s) => !ids.has(s.id))), 620);
    }

    if (next === 1) {
      buzz('tap');
      playBoing(soundEnabled, 1);
    } else if (next === 2) {
      buzz('tap');
      playBoing(soundEnabled, 2);
      playYawn(soundEnabled);
    } else if (next === 3) {
      playBoing(soundEnabled, 3);
      playGiggle(soundEnabled);
    } else {
      doneRef.current = true;
      setAwake(true);
      buzz('sparkle');
      playBoing(soundEnabled, 5);
      playSunrise(soundEnabled);

      const reduced = calmMotion();
      schedule(() => setLeaving(true), reduced ? 400 : 1150);
      schedule(() => onDone(), reduced ? 520 : 1720);
    }
  };

  const step = STEPS[taps];

  return (
    <div className={`wl-wrap ${leaving ? 'is-leaving' : ''}`}>
      <button
        type="button"
        className={`wl-loader ${awake ? 'is-awake' : ''} ${leaving ? 'is-leaving' : ''}`}
        aria-label={awake ? 'Gully is awake' : `Gully is asleep. Tap ${4 - taps} more ${4 - taps === 1 ? 'time' : 'times'} to wake her up.`}
        onPointerDown={(e) => { if (!e.button) handleTap(); }}
        onClick={(e) => { if (!e.detail) handleTap(); }}
        style={{
          '--sky-bright': step.bright,
          '--dawn-op': step.dawn,
          '--glow-op': step.glowOp,
          '--glow-scale': step.glowScale,
          '--gully-bright': step.gullyBright,
        }}
      >
        <img className="wl-scene wl-scene--night" src={night} alt="" draggable="false" />
        <img className="wl-scene wl-scene--dawn" src={dawn} alt="" draggable="false" />
        <img className="wl-scene wl-scene--morning" src={morning} alt="" draggable="false" />
        <span className="wl-vignette" aria-hidden="true" />

        <span className="wl-stars" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </span>

        <span className="wl-glow" aria-hidden="true" />
        <span className="wl-rays" aria-hidden="true" />

        <span className="wl-brand" aria-hidden="true">Gully Maths</span>

        <span className="wl-stage">
          {step.say ? (
            <span key={step.say} className="wl-bubble" aria-live="polite">{step.say}</span>
          ) : null}

          <span className="wl-zzz" aria-hidden="true">
            {Z_ITEMS.map((z) => (
              <span key={z.i} className={`wl-z wl-z--${z.i} ${5 - taps <= z.i && taps > 0 ? 'is-popped' : ''}`}>
                {z.ch}
              </span>
            ))}
          </span>

          {ringKey ? <span key={ringKey} className="wl-ring" aria-hidden="true" /> : null}

          {sparks.map((s) => (
            <span
              key={s.id}
              className="wl-spark"
              aria-hidden="true"
              style={{ left: `${s.x}px`, top: `${s.y}px`, background: s.color, '--dx': s.dx, '--dy': s.dy }}
            />
          ))}

          <span className="wl-shadow" aria-hidden="true" />

          <span key={pulse} className={`wl-body ${step.anim}`}>
            {Object.entries(POSES).map(([id, src]) => (
              <img key={id} src={src} alt="" draggable="false" className={id === step.pose ? 'is-on' : ''} />
            ))}
          </span>
        </span>

        <span className={`wl-whisper ${taps > 0 ? 'is-hidden' : ''}`}>Tap Gully to wake her up</span>
      </button>
    </div>
  );
}
