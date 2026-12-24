import { Trophy } from 'lucide-react';
import { MATCH_LEVELS, READY_MATCHES, describeLength, getGullyStage, matchKey, missedKinds, openSkills } from '../../engine/index.js';
import { gullyArt } from '../ui/Mascot.jsx';
import { MatchIcon } from './ArcadeIcons.jsx';
import nets from '../../assets/scenes/nets-evening.webp';
import './Arcade.css';

/** His best at the level he plays now, or his highest at another one. */
function bestLine(arcade, match) {
  const all = MATCH_LEVELS.map((level) => ({ level, runs: arcade.bests[matchKey({ ...match, level: level.id })]?.runs ?? 0 }));
  const best = all.find((b) => b.level.id === (match.level ?? arcade.level) && b.runs) ?? all.reduce((x, y) => (y.runs > x.runs ? y : x));
  return best.runs ? `${best.level.id === 'grows' ? 'Growing' : best.level.name} best: ${best.runs}` : null;
}

/** onOpen(view, match) opens a screen on top. A match goes to its rules first. */
export function ArcadeTab({ profile, onOpen }) {
  const { arcade } = profile;
  const kinds = missedKinds(profile.levelFacts, openSkills(profile.worldProgress)).length;
  const nets = READY_MATCHES.find((m) => m.id === 'nets');
  return (
    <div className="home-page ak">
      <header className="ak-top">
        <h1>Arcade</h1>
        <button type="button" className="ak-pill" onClick={() => onOpen('scoreboard')}><Trophy size={20} strokeWidth={2.5} aria-hidden="true" /> Scores</button>
      </header>

      <button type="button" className="ak-hero" style={{ '--scene': `url(${nets})` }} onClick={() => onOpen('my-match')}>
        <b>My Match</b>
        <span>Pick your own topics and time.</span>
        <img src={gullyArt(getGullyStage(profile.worldProgress), 'happy')} alt="" draggable="false" />
      </button>
      {arcade.saved.length ? (
        <div className="ak-saved" role="group" aria-label="Your saved matches">
          {arcade.saved.map((m) => (
            <button key={m.name} type="button" onClick={() => onOpen('match-rules', m)}>{m.name}<small>{bestLine(arcade, m) ?? describeLength(m.len)}</small></button>
          ))}
        </div>
      ) : null}

      <h2>Ready to play</h2>
      <div className="ak-grid">
        {READY_MATCHES.filter((m) => m !== nets).map((m) => (
          <button key={m.id} type="button" className={`ak-card ak-card--${m.id}`} onClick={() => onOpen('match-rules', m)}>
            <MatchIcon id={m.id} />
            <span><b>{m.name}</b>{m.text}</span>
            <small>{bestLine(arcade, m) ?? 'No best yet'}</small>
          </button>
        ))}
        <button type="button" className="ak-card ak-card--nets" disabled={!kinds} onClick={() => onOpen('match-rules', nets)}>
          <MatchIcon id="nets" size={44} />
          <span><b>{nets.name}</b>{kinds ? `${kinds} ${kinds === 1 ? 'kind' : 'kinds'} of question to fix` : 'Nothing to fix. Well played!'}</span>
        </button>
      </div>
    </div>
  );
}
