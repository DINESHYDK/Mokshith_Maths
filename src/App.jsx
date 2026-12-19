import { useState } from 'react';
import { Flame, ShieldCheck, Smartphone, Sparkles, Timer, Zap } from 'lucide-react';
import { BentoCard } from './components/ui/BentoCard.jsx';
import { FlipCounter } from './components/ui/FlipCounter.jsx';
import { Mascot } from './components/ui/Mascot.jsx';
import { TactileButton } from './components/ui/TactileButton.jsx';
import { AppFooter } from './components/layout/AppFooter.jsx';
import './App.css';

const MODE_TILES = [
  { id: 'quick-10', label: 'Quick 10', icon: Timer, hoverLime: true },
  { id: 'blitz', label: '60s Blitz', icon: Flame, hoverLime: false },
  { id: 'true-false', label: 'True / False', icon: Sparkles, hoverLime: false },
  { id: 'coach', label: 'Coach View', icon: ShieldCheck, hoverLime: true },
];

const CORE_SWATCHES = [
  { name: 'Pure Black', hex: '#000000' },
  { name: 'Electric Lime', hex: '#A8F550' },
  { name: 'Lavender', hex: '#B79CFF' },
  { name: 'Tile Charcoal', hex: '#2E2E2E' },
];

export default function App() {
  const [solvedCount, setSolvedCount] = useState(1248);
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotMessage, setMascotMessage] = useState('');
  const [showPlayShell, setShowPlayShell] = useState(false);

  const handleTestCounter = () => {
    setSolvedCount((prev) => prev + 1);
    setMascotMood('happy');
    setMascotMessage('BRAIN BOOST!');
    window.setTimeout(() => {
      setMascotMood('idle');
      setMascotMessage('');
    }, 900);
  };

  const handleTestTile = (label) => {
    setMascotMood('idle');
    setMascotMessage(`${label.toUpperCase()} SOON!`);
    window.setTimeout(() => setMascotMessage(''), 1200);
  };

  if (showPlayShell) {
    return (
      <main className="play-shell" aria-label="Gameplay shell preview">
        <header className="play-preview__header">
          <TactileButton variant="outline-dark" onClick={() => setShowPlayShell(false)}>
            ← Back
          </TactileButton>
          <span className="play-preview__badge">
            <Smartphone size={14} strokeWidth={2.5} aria-hidden="true" />
            100dvh Lock
          </span>
        </header>

        <section className="play-preview__stage">
          <Mascot mood={mascotMood} size={96} message={mascotMessage} />
          <div className="play-preview__equation">8 × 7</div>
          <p className="play-preview__hint">
            Zero-scroll active play shell verified with safe-area padding for notched phones.
          </p>
        </section>

        <section className="play-preview__thumbzone" aria-label="Reserved thumb-zone numpad area">
          <div className="play-preview__thumbzone-title">Thumb-Zone Numpad</div>
          <p className="play-preview__thumbzone-sub">
            Bottom ~40% reserved for the custom 3×4 tactile keypad in Milestone 3.
          </p>
        </section>
      </main>
    );
  }

  return (
    <div className="app-page">
      <header className="counter-stage">
        <span className="counter-stage__pill">
          <span className="counter-stage__dot" aria-hidden="true" />
          Milestone 1 • Design System Ready
        </span>
        <FlipCounter value={solvedCount} digits={7} label="Demo problems solved" />
        <p className="counter-stage__caption">Problems solved across every sprint</p>
      </header>

      <main className="bento-hub">
        <BentoCard tone="lime" className="hero-card">
          <div className="hero-card__top">
            <div className="hero-card__copy">
              <span className="hero-card__eyebrow">
                <Zap size={13} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                Brain Speed Arcade
              </span>
              <h1 className="hero-card__title">Let&apos;s see what your brain can do</h1>
              <p className="hero-card__subtitle">
                Chunky tactile controls, instant-match play, and zero-anxiety math sprints built for your thumb.
              </p>
            </div>

            <div className="hero-card__mascot">
              <Mascot mood={mascotMood} size={116} message={mascotMessage} />
            </div>
          </div>

          <div className="hero-card__actions">
            <TactileButton variant="dark" size="lg" onClick={handleTestCounter}>
              +1 Test Counter
            </TactileButton>
            <TactileButton variant="outline" size="lg" onClick={() => setShowPlayShell(true)}>
              Test 100dvh Shell
            </TactileButton>
          </div>
        </BentoCard>

        <section className="tile-grid" aria-label="Upcoming game modes preview">
          {MODE_TILES.map(({ id, label, icon: Icon, hoverLime }) => (
            <button
              key={id}
              type="button"
              className={`bento-tile ${hoverLime ? 'bento-tile--hover-lime' : ''}`}
              onClick={() => handleTestTile(label)}
            >
              <span className="bento-tile__icon" aria-hidden="true">
                <Icon size={32} strokeWidth={2.4} />
              </span>
              <span className="bento-tile__label">{label}</span>
            </button>
          ))}
        </section>
      </main>

      <section id="design-system" className="palette-strip" aria-label="Core design tokens">
        {CORE_SWATCHES.map((swatch) => (
          <div key={swatch.hex} className="swatch-pill">
            <span
              className="swatch-pill__chip"
              style={{ backgroundColor: swatch.hex }}
              aria-hidden="true"
            />
            <div className="swatch-pill__meta">
              <span className="swatch-pill__name">{swatch.name}</span>
              <span className="swatch-pill__hex">{swatch.hex}</span>
            </div>
          </div>
        ))}
      </section>

      <AppFooter onOpenCoach={() => handleTestTile('Coach View')} />
    </div>
  );
}
