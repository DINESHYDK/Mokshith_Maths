import { gullyArt } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { TopicBar } from './Scoreboard.jsx';

const COLORS = ['#B8F26A', '#7DD3FC', '#D8B4FE', '#FDBA74', '#FDE047'];

function Confetti() {
  return (
    <span className="ak-bits" aria-hidden="true">
      {Array.from({ length: 30 }, (_, n) => {
        const angle = (n / 30) * Math.PI * 2;
        const far = 90 + ((n * 53) % 110);
        return <i key={n} style={{ '--n': n, '--k': COLORS[n % 5], '--x': `${Math.cos(angle) * far}px`, '--y': `${Math.sin(angle) * far + 70}px`, '--r': `${(n * 97) % 720}deg` }} />;
      })}
    </span>
  );
}

function headline({ runs, isBest, before, beforeMs, ms, fixed }, nets) {
  if (nets) return { best: fixed.length > 0, text: fixed.length ? `${fixed.length} ${fixed.length === 1 ? 'kind' : 'kinds'} fixed!` : 'Good practice!' };
  if (isBest && !before) return { best: true, text: 'Your first best score!' };
  if (isBest && runs === before) return { best: true, text: `Same runs, ${Math.max(0.1, (beforeMs - ms) / 1000).toFixed(1)} seconds faster!` };
  if (isBest) return { best: true, text: `New best! ${runs - before} more than before` };
  if (!before) return { best: false, text: 'Good practice. Have another go!' };
  if (runs === before) return { best: false, text: 'You matched your best!' };
  return { best: false, text: `Your best is ${before}. ${before - runs < 9 ? 'So close!' : 'Have another go!'}` };
}

export function MatchResult({ match, results, outcome, stage, onAgain, onDone }) {
  const sixes = results.filter((r) => r.runs === 6).length;
  const line = headline(outcome, match.id === 'nets');
  const topics = Object.values(results.reduce((all, r) => {
    const t = all[r.skill] ?? { skill: r.skill, n: 0, right: 0 };
    return { ...all, [r.skill]: { ...t, n: t.n + 1, right: t.right + Number(r.first) } };
  }, {})).sort((a, b) => b.n - a.n).slice(0, 5);
  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <div className="ak-middle">
        <div className="ak-win">
          <img src={gullyArt(stage, 'happy')} alt="" draggable="false" />
          <h1>{outcome.runs} <small>{outcome.runs === 1 ? 'run' : 'runs'}</small></h1>
          <p className={line.best ? 'is-best' : ''}>{line.text}</p>
          {line.best ? <Confetti /> : null}
        </div>
        <div className="ak-box ak-facts">
          <div><b>{outcome.firsts}/{results.length}</b><span>first try</span></div>
          <div><b>{outcome.longest}</b><span>best in a row</span></div>
          <div><b>{sixes}</b><span>{sixes === 1 ? 'six' : 'sixes'}</span></div>
        </div>
        <div className="ak-box">
          <h2>Your innings</h2>
          <div className="ak-balls" role="img" aria-label={results.map((r) => r.runs).join(', ')}>{results.map((r, i) => <span key={i} className={`ak-ball ak-ball--${r.runs}`}>{r.runs || '•'}</span>)}</div>
        </div>
        <div className="ak-box">
          <h2>Topics</h2>
          {topics.map((t) => <TopicBar key={t.skill} skill={t.skill} percent={(t.right / t.n) * 100} label={`${t.right}/${t.n}`} />)}
        </div>
        </div>
      </div>
      <div className="ak-foot"><div className="ak-two">
        <TactileButton variant="outline-dark" fullWidth onClick={onDone}>Done</TactileButton>
        <TactileButton variant="lime" fullWidth onClick={onAgain}>Play again</TactileButton>
      </div></div>
    </div>
  );
}
