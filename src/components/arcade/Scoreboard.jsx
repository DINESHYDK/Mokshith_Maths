import { ArrowLeft } from 'lucide-react';
import { MATCH_LEVELS, WORLDS, rankTopics, topicName, worldOfSkill } from '../../engine/index.js';
import { TactileButton } from '../ui/TactileButton.jsx';
import './Arcade.css';

/** His last scores as a small line. */
function Trend({ log }) {
  const top = Math.max(...log, 1);
  const points = log.map((v, i) => [log.length > 1 ? 4 + (i / (log.length - 1)) * 76 : 42, 30 - (v / top) * 25]);
  const [x, y] = points.at(-1);
  return (
    <svg viewBox="0 0 84 34" role="img" aria-label={`Last scores: ${log.join(', ')}`}>
      <polyline points={points.map((p) => p.join()).join(' ')} fill="none" stroke="var(--accent-sky)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x} cy={y} r="4" fill="var(--feedback-warning)" />
    </svg>
  );
}

export function TopicBar({ skill, percent, label }) {
  return (
    <div className="ak-topic" style={{ '--w': WORLDS[worldOfSkill(skill) - 1].color, '--p': `${percent}%` }}>
      <span>{topicName(skill)}</span><span>{label ?? `${percent}%`}</span><i />
    </div>
  );
}

export function Scoreboard({ arcade, open, onPlay, onBack }) {
  const bests = Object.entries(arcade.bests).filter(([, b]) => b.runs > 0).sort((a, b) => b[1].at.localeCompare(a[1].at));
  const ranked = rankTopics(arcade.topics);
  const strong = ranked.slice(0, 4);
  const next = ranked.filter((t) => open.includes(t.skill) && t.percent < 90 && !strong.includes(t)).slice(-2).reverse();
  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <header className="ak-top">
          <button type="button" className="ak-round" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button>
          <h1>Scoreboard</h1>
        </header>
        <h2>Best scores</h2>
        {bests.length ? bests.map(([key, b]) => (
          <div key={key} className="ak-row">
            <div><b>{b.name}</b><small>{MATCH_LEVELS.find((l) => key.endsWith(`|${l.id}`)).name}. Played {b.plays === 1 ? 'once' : `${b.plays} times`}</small></div>
            <Trend log={b.log} />
            <strong>{b.runs}<small>{b.runs === 1 ? 'run' : 'runs'}</small></strong>
          </div>
        )) : <p className="ak-note">Play a match and your best score will be here.</p>}
        {strong.length ? (
          <>
            <h2>Strongest topics</h2>
            <div className="ak-box">{strong.map((t) => <TopicBar key={t.skill} {...t} />)}<small>Right on the first try</small></div>
          </>
        ) : null}
        {next.length ? (
          <>
            <h2>Try these next</h2>
            {next.map((t) => (
              <div key={t.skill} className="ak-box ak-try"><span>{topicName(t.skill)}</span><TactileButton variant="lime" onClick={() => onPlay({ id: null, name: 'My Match', topics: [t.skill], ans: 'mix', len: ['q', 10] })}>Play</TactileButton></div>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}
