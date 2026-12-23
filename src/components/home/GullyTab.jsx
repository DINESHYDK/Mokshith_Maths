import { useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { WORLDS, getGullyStage, getWorldStars } from '../../engine/index.js';
import { getBrainRank, getSolvedToday } from '../../utils/ranks.js';
import { InstallCard } from './InstallCard.jsx';
import { GullyFace, Mascot } from '../ui/Mascot.jsx';
import lane from '../../assets/scenes/lane-morning.webp';
import nets from '../../assets/scenes/nets-evening.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';

const STAGE_NAMES = [
  'Newborn', 'Baby', 'Toddler', 'Little Kid', 'Street Rookie', 'Street Star', 'Net Star', 'Power Hitter', 'Captain', 'Stadium Legend',
];

/** What she says in her room from stage 2 on. At stage 1 she says hello. */
const ROOM_LINES = [
  'Look, I have a bat!', 'I can stand up!', 'New headband. New me!', 'Cap on. Ready to play!', 'They know me on every street!',
  'Pads on. Bowl to me!', 'Did you see that six?', "I'm the captain now!", 'We made it to the stadium!',
];

export function GullyTab({ profile, onOpenCoach }) {
  const player = profile.player ?? {};
  const stage = getGullyStage(profile.worldProgress);
  const goal = player.dailyGoalQuestions || 20;
  const today = getSolvedToday(profile.recentSessions);
  const rank = getBrainRank(profile.brainScore);
  const name = player.nickname || player.name;
  const shelfRef = useRef(null);

  // Keep her current stage in sight once there are many.
  useEffect(() => {
    const me = shelfRef.current?.querySelector('.is-me');
    if (me) shelfRef.current.scrollLeft = me.offsetLeft - 120;
  }, []);

  return (
    <div className="home-page">
      <h1 className="sr-only">Gully</h1>
      <div className="gully-room" style={{ backgroundImage: `url(${stage === 1 ? lane : stage < WORLDS.length ? nets : stadium})` }}>
        <Mascot size={146} stage={stage} message={ROOM_LINES[stage - 2] ?? `Hi${name ? ` ${name}` : ''}! Ready to bat?`} />
      </div>

      <dl className="gully-stats">
        <div><dd>{getWorldStars(profile.worldProgress)}</dd><dt>stars</dt></div>
        <div><dd>{profile.streak?.current ?? 0}</dd><dt>day streak</dt></div>
        <div><dd>{profile.brainScore}</dd><dt>Brain Score</dt></div>
      </dl>

      <div className="gully-today">
        <div><b>{today >= goal ? 'Goal done for today!' : 'Today'}</b><span>{Math.min(today, goal)} of {goal} questions</span></div>
        <div className="gully-today__bar"><i style={{ width: `${Math.min(100, (today / goal) * 100)}%` }} /></div>
        <p>{rank.title}{rank.nextTitle ? `. ${rank.pointsToNext} points to ${rank.nextTitle}` : ''}</p>
      </div>

      <h2>Watch her grow</h2>
      <ol className="gully-shelf" ref={shelfRef} tabIndex={0} aria-label="Growth stages">
        {WORLDS.map((w) => (
          <li key={w.id} className={`${w.num > stage ? 'is-dark' : ''} ${w.num === stage ? 'is-me' : ''}`}>
            <GullyFace stage={w.num} size={62} />
            {w.num <= stage ? STAGE_NAMES[w.num - 1] : `World ${w.num}`}
          </li>
        ))}
      </ol>

      <InstallCard />

      <button type="button" className="coach-btn" onClick={onOpenCoach}>
        For grown-ups: Coach View
        <ChevronRight size={24} strokeWidth={2.75} aria-hidden="true" />
      </button>
    </div>
  );
}
