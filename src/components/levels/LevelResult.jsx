import { useContext, useEffect, useState } from 'react';
import { ArrowRight, Grid3x3, HandHelping, RotateCcw, Star, Trophy } from 'lucide-react';
import { WORLDS, getQueue } from '../../engine/index.js';
import { GullyStage, Mascot } from '../ui/Mascot.jsx';
import { MathText } from '../ui/MathText.jsx';
import { Rival } from '../ui/Rival.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { roundName } from './roundNames.js';

function Stars({ count }) {
  return (
    <div className="lv-stars" role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} size={52} strokeWidth={2} className={n <= count ? 'is-on' : ''} style={{ '--i': n }} aria-hidden="true" />
      ))}
    </div>
  );
}

function wording(o, level, world, nextWorld) {
  const { boss } = WORLDS[level.world - 1];
  switch (o.type) {
    case 'next':
      return o.kind === 'learn' || o.kind === 'reteach'
        ? { title: 'You learned it!', text: 'Now try it in the nets.' }
        : { title: 'Good practice!', text: o.correct === o.total ? 'All correct on the first try. Wow!' : 'Every question makes you stronger.' };
    case 'extra':
      return { title: 'Good practice!', text: 'Your stars are safe, and your tricks are sharper.' };
    case 'innings':
      return {
        title: `Innings ${o.played} done!`,
        text: o.beatClock ? 'You beat the clock too! Rest your eyes, then play on.' : 'Rest your eyes, then play on.',
      };
    case 'cleared':
      return o.firstClear
        ? { title: `Level ${level.num} cleared!`, text: world ? `${world.title} is open.` : 'You did it!' }
        : { title: 'Goal reached again!', text: o.newStars > 0 ? 'You earned a new star.' : 'Your best stars are saved.' };
    case 'bossWon':
      return { title: `You beat ${boss.name}!`, text: o.firstClear || !nextWorld ? boss.won : `World ${nextWorld.num}, ${nextWorld.title}, is open.` };
    case 'bossLost':
      return { title: 'What a match!', text: `${boss.name[0].toUpperCase()}${boss.name.slice(1)} just held on. Practise the tricky parts, then play again.` };
    case 'close':
      return { title: 'So close!', text: 'A quick practice with 5 questions, then try the goal again.' };
    default:
      return { title: "Let's try another way", text: 'Gully has a different trick for this one.' };
  }
}

export function LevelResult({ level, outcome: o, record, nextLevel, nextWorld, match, onNext, onPractice, onOpenLevel, onExit }) {
  const won = o.type === 'cleared' || o.type === 'bossWon';
  const grows = o.type === 'bossWon' && o.firstClear;
  const opensWorld = grows && nextWorld;
  const stage = useContext(GullyStage);
  const lastStage = WORLDS.length;
  const [grown, setGrown] = useState(false);

  // FX-27: he sees Gully celebrate first, then she grows.
  useEffect(() => {
    if (!grows || stage >= lastStage) return undefined;
    const timer = setTimeout(() => setGrown(true), 1300);
    return () => clearTimeout(timer);
  }, [grows, lastStage, stage]);

  const { title, text } = wording(o, level, nextLevel, nextWorld);
  const scored = o.kind !== 'learn' && o.kind !== 'reteach';
  const goalLine = o.type === 'close' || o.type === 'anotherWay' ? `The goal is ${Math.ceil(o.total * 0.8)} of ${o.total}.` : o.type === 'bossLost' ? `The goal is ${match.goal} of ${match.total}.` : '';
  const nextKind = getQueue(level, record)[0];

  return (
    <div className="gp-inner lv-result">
      <section className="lv-result__card">
        <div className="lv-duo">
          <Mascot size={104} mood={won ? 'happy' : 'idle'} stage={grown ? stage + 1 : stage} growing={grown} interactive={false} />
          {o.type === 'bossWon' || o.type === 'bossLost' ? <Rival world={level.world} size={o.type === 'bossLost' ? 104 : 80} mood={o.type === 'bossWon' ? 'clap' : 'proud'} /> : null}
        </div>
        <h1>{title}</h1>
        {won ? <Stars count={o.stars} /> : null}
        <p className="lv-result__text">{text}</p>
        {scored ? (
          <p className="lv-result__score">
            <b>{o.type === 'innings' ? `${o.runCorrect} of ${o.played * match.size}` : `${o.correct} of ${o.total}`}</b> right on the first try. {goalLine}
          </p>
        ) : null}
        {o.type === 'bossWon' ? (
          <p className="lv-result__extra">
            <Trophy size={20} strokeWidth={2.5} aria-hidden="true" />
            {o.beatClock ? `Speed Trophy won! You beat the clock${match.innings > 1 ? ` in all ${match.innings} innings` : ''}.` : 'Play again any time to go for the Speed Trophy.'}
          </p>
        ) : null}
        <div className="lv-result__gains">
          {o.brainScoreDelta > 0 ? <p className="lv-result__brain">Brain Score +{o.brainScoreDelta}</p> : null}
          {o.newLights > 0 ? (
            <p className="lv-result__lights"><Grid3x3 size={18} strokeWidth={2.5} aria-hidden="true" /> Table Wall +{o.newLights}</p>
          ) : null}
        </div>
        {o.defeated?.length ? <p className="lv-result__extra"><span>Tricky question beaten: <MathText>{o.defeated[0].replace('-', '−')}</MathText></span></p> : null}
        {o.suggestHelp ? (
          <p className="lv-result__extra">
            <HandHelping size={20} strokeWidth={2.5} aria-hidden="true" />
            Time for a team talk. Ask someone at home to look at it with you. You can also try again right now.
          </p>
        ) : null}
      </section>

      <div className="lv-result__actions">
        {won ? (
          <>
            {nextLevel ? (
              <TactileButton size="lg" fullWidth className="lv-btn" onClick={() => onOpenLevel(nextLevel)}>
                Level {nextLevel.num}: {nextLevel.title} <ArrowRight size={18} strokeWidth={2.75} aria-hidden="true" />
              </TactileButton>
            ) : null}
            {opensWorld ? (
              <TactileButton size="lg" fullWidth className="lv-btn" onClick={onExit}>
                Go to {nextWorld.title} <ArrowRight size={18} strokeWidth={2.75} aria-hidden="true" />
              </TactileButton>
            ) : null}
            {o.stars < 3 ? (
              <TactileButton fullWidth variant="outline-dark" onClick={onNext}>
                <RotateCcw size={18} strokeWidth={2.6} aria-hidden="true" /> Play for more stars
              </TactileButton>
            ) : null}
          </>
        ) : o.type === 'extra' ? (
          <TactileButton size="lg" fullWidth className="lv-btn" onClick={onPractice}>Practise again</TactileButton>
        ) : (
          <TactileButton size="lg" fullWidth className="lv-btn" onClick={onNext}>
            {roundName(level, record, nextKind)} <ArrowRight size={18} strokeWidth={2.75} aria-hidden="true" />
          </TactileButton>
        )}
        {opensWorld ? null : <TactileButton fullWidth variant="outline-dark" onClick={onExit}>Done for now</TactileButton>}
      </div>
    </div>
  );
}
