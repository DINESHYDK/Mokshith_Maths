import { useState } from 'react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { MATCH_ANSWERS, MATCH_LEVELS, describeLength, describeTopics, matchKey, matchRules } from '../../engine/index.js';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MatchIcon } from './ArcadeIcons.jsx';
import './Arcade.css';

/** After he picks a match: how it works, then how hard, then Play. */
export function MatchRules({ match, arcade, open, onPlay, onBack, onChange, onDelete }) {
  const [level, setLevel] = useState(match.level ?? arcade.level);
  const saved = !match.id && arcade.saved.some((m) => m.name === match.name);
  const nets = match.id === 'nets';
  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <header className="ak-top">
          <button type="button" className="ak-round" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button>
          <h1>{match.name}</h1>
          {match.id ? <span className={`ak-badge ak-card--${match.id}`}><MatchIcon id={match.id} size={30} /></span> : null}
        </header>
        <div className="ak-middle">
        {match.id ? null : (
          <p className="ak-note">{describeLength(match.len)} on {describeTopics(match.topics, open)}. {match.ans === 'mix' ? 'Mixed answers' : MATCH_ANSWERS.find((a) => a.id === match.ans).name}.</p>
        )}
        <h2>How it works</h2>
        <ol className="ak-rules">{matchRules(match).map((r) => <li key={r}>{r}</li>)}</ol>
        <div className="ak-level">
          <h2>How hard?</h2>
          <div className="ak-tiles ak-tiles--two" role="radiogroup" aria-label="Level">
            {MATCH_LEVELS.map((l) => {
              const best = arcade.bests[matchKey({ ...match, level: l.id })]?.runs;
              return (
                <button key={l.id} type="button" role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)}>
                  {l.name}<small>{best && !nets ? `Best: ${best}` : l.text}</small>
                </button>
              );
            })}
          </div>
        </div>
        {saved ? (
          <div className="ak-two">
            <button type="button" className="ak-pill" onClick={onChange}><Pencil size={18} strokeWidth={2.5} aria-hidden="true" /> Change</button>
            <button type="button" className="ak-pill" onClick={onDelete}><Trash2 size={18} strokeWidth={2.5} aria-hidden="true" /> Delete</button>
          </div>
        ) : null}
        </div>
      </div>
      <div className="ak-foot"><TactileButton variant="lime" fullWidth onClick={() => onPlay({ ...match, level })}>Play</TactileButton></div>
    </div>
  );
}
