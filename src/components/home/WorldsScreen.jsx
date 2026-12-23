import { ArrowLeft, Lock } from 'lucide-react';
import { WORLDS, getWorldStars, isWorldOpen, levelsOf } from '../../engine/index.js';
import { WorldArt } from './WorldArt.jsx';
import './Home.css';

export function WorldsScreen({ profile, onBack, onPick }) {
  return (
    <div className="home home-page home-page--full">
      <header className="home-page__head">
        <button type="button" className="home-icon-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <h1>All worlds</h1>
      </header>
      <div className="worlds">
        {WORLDS.map((w) => ({ ...w, open: isWorldOpen(profile.worldProgress, w.num) })).map((w) => (
          <button
            key={w.id}
            type="button"
            className={`world-card ${w.open ? 'world-card--open' : ''}`}
            style={{ '--w': w.color, '--w-ink': w.ink }}
            onClick={() => onPick(w.num)}
            aria-label={`World ${w.num}: ${w.title}. ${w.topic}${w.open ? '' : '. Locked'}`}
          >
            <span className="world-card__art"><WorldArt num={w.num} size={w.open ? 104 : 66} /></span>
            {w.open ? null : <Lock className="world-card__lock" size={22} strokeWidth={2.5} aria-hidden="true" />}
            <b>{w.num}. {w.title}</b>
            <small>{w.topic}</small>
            {w.open ? <small>{getWorldStars(profile.worldProgress, w.num)} of {levelsOf(w.num).length * 3} stars</small> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
