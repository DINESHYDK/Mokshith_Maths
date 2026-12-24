import { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { GullyFace } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MathVisual } from '../levels/MathVisual.jsx';
import '../levels/Levels.css';
import '../arcade/Arcade.css';
import './Landing.css';

const STEPS = [
  { title: 'Learn a skill', text: 'A short lesson shows the trick with pictures. Here, 8 + 5 fills the tray first.', art: <MathVisual visual={{ type: 'tray', filled: 8, loose: 5 }} /> },
  { title: 'Play a short cricket round', text: 'Right answers score runs. Three in a row is a SIX!', art: <span className="ld-over">{['4', '4', '6'].map((r, i) => <i key={i} className={`ak-ball ak-ball--${r}`}>{r}</i>)}</span> },
  { title: 'Watch Gully grow', text: 'Beat the boss of each world, and she grows from a tiny ball to a champion.', art: <span className="ld-grow">{[1, 4, 7, 10].map((s, i) => <GullyFace key={s} stage={s} size={46 + i * 11} />)}</span> },
];

/** The public page in the browser. Players who can carry on never see it, and the installed game skips it. */
export function Landing({ onStart, onSignIn }) {
  const howRef = useRef(null);
  const showHow = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    howRef.current.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    howRef.current.focus({ preventScroll: true });
  };
  const start = <TactileButton variant="lime" size="lg" fullWidth onClick={onStart}>Make my account</TactileButton>;
  const have = <div className="ld-links"><button type="button" onClick={onSignIn}>Already have an account? Sign in</button></div>;
  return (
    <main className="landing">
      <section className="ld-hero">
        <div className="landing-art"><img src="/icons/icon.svg" alt="" draggable="false" /></div>
        <div className="landing-copy">
          <b>Gully Maths</b>
          <h1>Maths practice that plays like cricket.</h1>
          <p>100 short levels, from first sums to fractions, decimals and shapes. Made for phones, with Gully the tennis ball by your side.</p>
          {start}
          <TactileButton variant="outline-dark" size="lg" fullWidth onClick={showHow}>How it works <ChevronDown size={20} strokeWidth={2.75} aria-hidden="true" /></TactileButton>
          {have}
        </div>
      </section>
      <section className="ld-how" aria-labelledby="ld-how">
        <h2 id="ld-how" ref={howRef} tabIndex={-1}>How it works</h2>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <div className="ld-art" aria-hidden="true">{s.art}</div>
              <h3><i>{i + 1}</i>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        {start}
        {have}
      </section>
    </main>
  );
}
