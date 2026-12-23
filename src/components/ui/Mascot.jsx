import { createContext, useContext, useEffect, useRef, useState } from 'react';
import newbornIdle from '../../assets/gully/stage-01-idle.webp';
import newbornThinking from '../../assets/gully/stage-01-thinking.webp';
import newbornWin from '../../assets/gully/stage-01-win.webp';
import newbornOops from '../../assets/gully/stage-01-oops.webp';
import babyIdle from '../../assets/gully/stage-02-idle.webp';
import babyThinking from '../../assets/gully/stage-02-thinking.webp';
import babyWin from '../../assets/gully/stage-02-win.webp';
import babyOops from '../../assets/gully/stage-02-oops.webp';

const CHEER_LINES = ['Hee hee!', 'Howzat!', 'Again, again!', "Let's go!", 'You got this!', 'Six!'];

const CONFETTI_PIECES = [
  { color: '#B8F26A', dx: '-46px', dy: '-42px', rot: '-25deg' },
  { color: '#D8B4FE', dx: '48px', dy: '-38px', rot: '30deg' },
  { color: '#7DD3FC', dx: '-36px', dy: '24px', rot: '45deg' },
  { color: '#FDBA74', dx: '40px', dy: '22px', rot: '-40deg' },
  { color: '#FDE047', dx: '0px', dy: '-54px', rot: '18deg' },
];

const IDLE = import.meta.glob('../../assets/gully/stage-*-idle.webp', { eager: true, import: 'default' });
const idleOf = (stage) => ({ idle: IDLE[`../../assets/gully/stage-${String(stage).padStart(2, '0')}-idle.webp`] });

/** Artwork by growth stage. A stage without a pose falls back to its idle image. */
const ART = {
  1: { idle: newbornIdle, thinking: newbornThinking, happy: newbornWin, oops: newbornOops },
  2: { idle: babyIdle, thinking: babyThinking, happy: babyWin, oops: babyOops },
  ...Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10].map((stage) => [stage, idleOf(stage)])),
};

/** Her growth stage inside a level, so every screen of the level shows the same Gully. */
export const GullyStage = createContext(1);

/** Just her picture. */
export function GullyFace({ stage, size }) {
  return (
    <span className="gully-face" style={{ width: size, height: size }} aria-hidden="true">
      <img src={ART[stage].idle} alt="" draggable="false" />
    </span>
  );
}

/**
 * Gully the tennis ball. See docs/CHARACTER.md for her stages and poses.
 * `mood` is idle, thinking, happy or oops. `still` stops the idle bob while he solves.
 */
export function Mascot({
  mood = 'idle',
  size = 112,
  message = '',
  interactive = true,
  still = false,
  stage: ownStage,
  growing = false,
  onTap,
}) {
  const levelStage = useContext(GullyStage);
  const stage = ownStage ?? levelStage;
  const [animState, setAnimState] = useState('idle');
  const [bubbleText, setBubbleText] = useState(message);
  const [confettiKey, setConfettiKey] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    setBubbleText(message);
  }, [message]);

  useEffect(() => {
    if (mood === 'happy') {
      setAnimState('jump');
      setConfettiKey((k) => k + 1);
    } else if (mood === 'oops') {
      setAnimState('shake');
    } else {
      setAnimState('idle');
    }
  }, [mood]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTap = () => {
    if (!interactive) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const nextLine = CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)];
    setBubbleText(nextLine);
    setAnimState('jump');
    setConfettiKey((k) => k + 1);
    onTap?.(nextLine);

    timerRef.current = setTimeout(() => {
      setAnimState('idle');
      setBubbleText(message);
    }, 1100);
  };

  const art = ART[stage];
  const pose = animState === 'jump' ? 'happy' : animState === 'shake' ? 'oops' : mood;
  const shown = art[pose] ? pose : 'idle';
  // Only a tappable Gully is a button; elsewhere she is decoration.
  const Tag = interactive ? 'button' : 'span';
  const tagProps = interactive
    ? { type: 'button', onClick: handleTap, 'aria-label': 'Gully the tennis ball. Tap for encouragement.' }
    : {};

  return (
    <Tag
      {...tagProps}
      className={[
        'mascot',
        animState === 'jump' ? 'mascot--jump' : '',
        animState === 'shake' ? 'mascot--shake' : '',
        still ? 'mascot--still' : '',
        growing ? 'mascot--grow' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ width: size, height: size }}
    >
      {bubbleText ? (
        <span className="mascot__bubble" role="status">
          {bubbleText}
        </span>
      ) : null}

      {confettiKey > 0 && animState === 'jump' ? (
        <span key={confettiKey} className="mascot__confetti" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="confetti-dot"
              style={{
                backgroundColor: piece.color,
                '--dx': piece.dx,
                '--dy': piece.dy,
                '--rot': piece.rot,
              }}
            />
          ))}
        </span>
      ) : null}

      <span className="mascot__shadow" aria-hidden="true" />
      <span className="mascot__body" key={`stage-${stage}`} style={{ width: size - 8, height: size - 8 }} aria-hidden="true">
        {/* Every pose stays loaded so a change never flickers */}
        {Object.entries(art).map(([name, src]) => (
          <img key={name} src={src} alt="" draggable="false" className={name === shown ? 'is-on' : ''} />
        ))}
      </span>
    </Tag>
  );
}
