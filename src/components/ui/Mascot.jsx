import { useEffect, useRef, useState } from 'react';

const CHEER_LINES = [
  'GO MOKSHITH!',
  'READY?!',
  "LET'S GO!",
  'BRAIN BOOST!',
  'FAST!',
  'YOU GOT THIS!',
];

const CONFETTI_PIECES = [
  { color: '#B8F26A', dx: '-46px', dy: '-42px', rot: '-25deg' },
  { color: '#D8B4FE', dx: '48px', dy: '-38px', rot: '30deg' },
  { color: '#7DD3FC', dx: '-36px', dy: '24px', rot: '45deg' },
  { color: '#FDBA74', dx: '40px', dy: '22px', rot: '-40deg' },
  { color: '#FDE047', dx: '0px', dy: '-54px', rot: '18deg' },
];

/**
 * Geometric Purple Block-Knight Mascot
 * Implements idle float, tap squash-and-stretch Easter egg, cheerful speech bubble,
 * confetti burst on correct answers, and gentle horizontal shake on misses.
 */
const VISOR_COLORS = {
  lime: '#B8F26A',
  sky: '#7DD3FC',
  peach: '#FDBA74',
};

export function Mascot({
  mood = 'idle',
  size = 112,
  message = '',
  interactive = true,
  visorColor = 'lime',
  onTap,
}) {
  const accentHex = VISOR_COLORS[visorColor] ?? VISOR_COLORS.lime;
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
      if (!message) setBubbleText('');
    }, 1100);
  };

  const isHappy = mood === 'happy' || animState === 'jump';
  const isOops = mood === 'oops' || animState === 'shake';

  return (
    <button
      type="button"
      className={[
        'mascot',
        animState === 'jump' ? 'mascot--jump' : '',
        animState === 'shake' ? 'mascot--shake' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={handleTap}
      aria-label="Sparky the math knight mascot. Tap for encouragement."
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

      <svg
        className="mascot__body"
        width={size - 8}
        height={size - 8}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Little spark spear on the right */}
        <line x1="100" y1="22" x2="100" y2="96" stroke="#271042" strokeWidth="6" strokeLinecap="round" />
        <polygon points="100,10 90,28 110,28" fill={accentHex} stroke="#182606" strokeWidth="4" strokeLinejoin="round" />

        {/* Helmet crest */}
        <polygon points="44,34 56,12 68,34" fill="#343C59" stroke="#271042" strokeWidth="4" strokeLinejoin="round" />

        {/* Block-knight head / body */}
        <rect x="20" y="34" width="72" height="62" rx="14" fill="#D8B4FE" stroke="#271042" strokeWidth="5" />

        {/* Side ear rivets */}
        <circle cx="20" cy="64" r="7" fill="#C084FC" stroke="#271042" strokeWidth="4" />
        <circle cx="92" cy="64" r="7" fill="#C084FC" stroke="#271042" strokeWidth="4" />

        {/* Visor */}
        <rect x="31" y="49" width="50" height="22" rx="7" fill="#202538" stroke="#271042" strokeWidth="3" />

        {/* Expressive eyes */}
        {isHappy ? (
          <>
            <path d="M41 62C43 57 49 57 51 62" stroke={accentHex} strokeWidth="4" strokeLinecap="round" />
            <path d="M61 62C63 57 69 57 71 62" stroke={accentHex} strokeWidth="4" strokeLinecap="round" />
          </>
        ) : isOops ? (
          <>
            <circle cx="46" cy="60" r="4.5" fill="#FDE047" />
            <circle cx="66" cy="60" r="4.5" fill="#FDE047" />
          </>
        ) : (
          <>
            <circle cx="46" cy="60" r="5" fill={accentHex} />
            <circle cx="66" cy="60" r="5" fill={accentHex} />
          </>
        )}

        {/* Mouth */}
        {isOops ? (
          <path d="M49 84C53 80 59 80 63 84" stroke="#271042" strokeWidth="4" strokeLinecap="round" />
        ) : (
          <path d="M46 80C52 87 60 87 66 80" stroke="#271042" strokeWidth="4" strokeLinecap="round" />
        )}

        {/* Grounded feet */}
        <rect x="34" y="95" width="16" height="12" rx="5" fill="#202538" stroke="#271042" strokeWidth="4" />
        <rect x="62" y="95" width="16" height="12" rx="5" fill="#202538" stroke="#271042" strokeWidth="4" />
      </svg>
    </button>
  );
}
