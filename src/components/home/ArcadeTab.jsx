import { Check, Timer, X } from 'lucide-react';
import { MOODS } from '../../engine/index.js';

export function ArcadeTab({ profile, mood, onChangeMood, onLaunchMode }) {
  const best = profile.personalBests ?? {};
  const games = [
    { id: 'quick-10', title: 'Quick 10', text: '10 questions. Race your best time.', best: best.quick10Ms ? `Best: ${(best.quick10Ms / 1000).toFixed(1)} seconds` : 'No best yet', icon: <span className="game-card__ten">10</span> },
    { id: 'blitz', title: '60s Blitz', text: 'As many as you can in a minute.', best: best.blitzScore > 0 ? `Best: ${best.blitzScore} points` : 'No best yet', icon: <Timer size={60} strokeWidth={2.2} aria-hidden="true" /> },
    { id: 'true-false', title: 'True / False', text: 'Quick look. Is it right?', best: '', icon: <span className="game-card__tf"><Check size={40} strokeWidth={3} aria-hidden="true" /><X size={34} strokeWidth={3} aria-hidden="true" /></span> },
  ];
  return (
    <div className="home-page">
      <h1>Arcade</h1>
      <div className="speed-row" role="radiogroup" aria-label="Speed">
        {Object.values(MOODS).map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mood === m.id} onClick={() => onChangeMood(m.id)}>{m.label}</button>
        ))}
      </div>
      {games.map((g) => (
        <button key={g.id} type="button" className={`game-card game-card--${g.id}`} onClick={() => onLaunchMode(g.id)}>
          <span>
            <strong>{g.title}</strong>
            <span className="game-card__text">{g.text}</span>
            {g.best ? <small>{g.best}</small> : null}
          </span>
          {g.icon}
        </button>
      ))}
    </div>
  );
}
