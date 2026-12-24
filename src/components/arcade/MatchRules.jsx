import { useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, Play, Trash2 } from 'lucide-react';
import { MATCH_ANSWERS, describeLength, describeTopics, matchKey, matchRules } from '../../engine/index.js';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MatchIcon } from './ArcadeIcons.jsx';
import { PaceMeter } from './PaceMeter.jsx';
import './Arcade.css';

const Top = ({ match, onBack }) => (
  <header className="ak-top">
    <button type="button" className="ak-round" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button>
    <h1>{match.name}</h1>
    {match.id ? <span className={`ak-badge ak-card--${match.id}`}><MatchIcon id={match.id} size={30} /></span> : null}
  </header>
);

/** The first page after he picks a match: how it works. */
export function MatchRules({ match, arcade, open, onNext, onBack, onChange, onDelete }) {
  const saved = !match.id && arcade.saved.some((m) => m.name === match.name);
  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <Top match={match} onBack={onBack} />
        <div className="ak-middle">
          {match.id ? null : (
            <p className="ak-note">{describeLength(match.len)} on {describeTopics(match.topics, open)}. {match.ans === 'mix' ? 'Mixed answers' : MATCH_ANSWERS.find((a) => a.id === match.ans).name}.</p>
          )}
          <h2>How it works</h2>
          <ol className="ak-rules">{matchRules(match).map((r) => <li key={r}>{r}</li>)}</ol>
          {saved ? (
            <div className="ak-two">
              <button type="button" className="ak-pill" onClick={onChange}><Pencil size={18} strokeWidth={2.5} aria-hidden="true" /> Change</button>
              <button type="button" className="ak-pill" onClick={onDelete}><Trash2 size={18} strokeWidth={2.5} aria-hidden="true" /> Delete</button>
            </div>
          ) : null}
        </div>
      </div>
      <div className="ak-foot"><TactileButton variant="lime" fullWidth onClick={onNext}>Next <ArrowRight size={19} strokeWidth={2.75} aria-hidden="true" /></TactileButton></div>
    </div>
  );
}

/** The second page: how hard, then Play. */
export function MatchLevel({ match, arcade, stage, soundEnabled, onPlay, onBack }) {
  const [level, setLevel] = useState(match.level ?? arcade.level);
  const best = match.id === 'nets' ? null : arcade.bests[matchKey({ ...match, level })]?.runs;
  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <Top match={match} onBack={onBack} />
        <div className="ak-middle ak-middle--level">
          <h2>How hard?</h2>
          <PaceMeter value={level} onChange={setLevel} stage={stage} soundEnabled={soundEnabled} note={best ? `Your best: ${best} runs` : undefined} />
        </div>
      </div>
      <div className="ak-foot"><TactileButton variant="lime" fullWidth onClick={() => onPlay({ ...match, level })}><Play size={19} strokeWidth={2.75} fill="currentColor" aria-hidden="true" /> Play</TactileButton></div>
    </div>
  );
}
