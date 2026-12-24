import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Brain, ChevronDown, Flame, Grid3x3, Lock, Play, Shield, Star, Trophy } from 'lucide-react';
import {
  WORLDS,
  bossMatch,
  countWall,
  getQueue,
  getRecord,
  getStageInWorld,
  getWorldLevelStatus,
  getWorldStars,
  isWorldCleared,
  isWorldOpen,
  levelsOf,
} from '../../engine/index.js';
import { Rival } from '../ui/Rival.jsx';
import { Mascot } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { roundName } from '../levels/roundNames.js';
import { Stars } from './Stars.jsx';
import { WorldArt } from './WorldArt.jsx';

const GAP = 114;
const LAND = 1320;
const yOf = (i) => LAND - 80 - i * GAP; // Level 1 is at the bottom, so he climbs

export function MapTab({ profile, world, shieldBanner, onOpenWorlds, onOpenWall, onBack, onPlayLevel }) {
  const progress = profile.worldProgress;
  const open = isWorldOpen(progress, world.num);
  const levels = levelsOf(world.built ? world.num : 1); // a world still being made shows a plain trail
  const statusOf = (lvl) => (open ? getWorldLevelStatus(lvl, progress) : 'locked');
  const current = levels.find((l) => statusOf(l) === 'current');
  const start = open ? current ?? levels.at(-1) : levels[0];

  const [selectedId, setSelectedId] = useState(start.id);
  const selected = levels.find((l) => l.id === selectedId) ?? start;
  const trailRef = useRef(null);

  useLayoutEffect(() => {
    const trail = trailRef.current;
    trail.scrollTop = yOf(start.num - 1) - trail.clientHeight * 0.52;
  }, [start.num]);

  const road = useMemo(() => {
    const pts = levels.map((l, i) => [l.xPct, yOf(i)]);
    let d = `M50 ${LAND + 20}L${pts[0].join(' ')}`;
    for (let i = 1; i < pts.length; i += 1) {
      const [a, b] = pts[i - 1];
      const [x, y] = pts[i];
      d += `C${a} ${b - GAP / 2} ${x} ${y + GAP / 2} ${x} ${y}`;
    }
    return d;
  }, [levels]);

  const roadLine = { d: road, fill: 'none', strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' };

  return (
    <div className="home-map">
      <header className="home-top">
        <button type="button" className="world-btn" onClick={onOpenWorlds} aria-label={`World ${world.num}: ${world.title}. See all worlds`}>
          <i>{world.num}</i>
          <b>{world.title}</b>
          <ChevronDown size={18} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <div className="home-counts">
          <span role="img" aria-label={`${profile.streak?.current ?? 0} day streak`}>
            <Flame size={20} strokeWidth={2.5} fill="currentColor" className="is-fire" aria-hidden="true" />
            {profile.streak?.current ?? 0}
          </span>
          <span role="img" aria-label={`${getWorldStars(progress)} stars`}>
            <Star size={19} strokeWidth={2.5} fill="currentColor" className="is-star" aria-hidden="true" />
            {getWorldStars(progress)}
          </span>
          <span role="img" aria-label={`Brain Score ${profile.brainScore}`}>
            <Brain size={20} strokeWidth={2.5} className="is-brain" aria-hidden="true" />
            {profile.brainScore}
          </span>
        </div>
      </header>

      {open && world.num === 2 ? (
        <button type="button" className="wall-btn" onClick={onOpenWall}>
          <Grid3x3 size={22} strokeWidth={2.5} aria-hidden="true" /> Table Wall: {countWall(profile.tableWall)} of 144
        </button>
      ) : null}

      <div className={`trail ${open && world.num === 2 ? 'trail--low' : ''}`} ref={trailRef}>
        <div className="land" style={{ height: LAND }}>
          <div className="land__art"><WorldArt num={world.num} size={124} /></div>
          <svg viewBox={`0 0 100 ${LAND}`} preserveAspectRatio="none" aria-hidden="true">
            <path {...roadLine} stroke="var(--w)" strokeOpacity="0.17" strokeWidth="58" />
            <path {...roadLine} stroke="#FFF7DF" strokeOpacity="0.5" strokeWidth="3" strokeDasharray="9 12" />
          </svg>
          {levels.map((lvl, i) => {
            const here = lvl.id === current?.id;
            const status = statusOf(lvl) === 'current' && !here ? 'open' : statusOf(lvl);
            const record = getRecord(progress, lvl.id);
            const boss = lvl.kind === 'boss';
            return (
              <div key={lvl.id} className="stop" style={{ left: `${lvl.xPct}%`, top: yOf(i) }}>
                {here ? (
                  <span className={`stop__gully ${lvl.xPct > 55 ? 'is-left' : 'is-right'} ${boss ? 'stop__gully--boss' : ''}`} aria-hidden="true">
                    {profile.totalSolved ? null : <span className="stop__hey">Tap Play!</span>}
                    <Mascot size={66} stage={getStageInWorld(progress, world.num)} interactive={false} />
                  </span>
                ) : null}
                <button
                  type="button"
                  className={`map-node map-node--${status} ${boss ? 'map-node--boss' : ''} ${open && lvl.id === selected.id ? 'map-node--selected' : ''}`}
                  disabled={!open}
                  onClick={() => setSelectedId(lvl.id)}
                  aria-label={open ? `Level ${lvl.num}: ${lvl.title} (${status})` : `Level ${lvl.num} (locked)`}
                >
                  {status === 'locked' ? (
                    <Lock size={24} strokeWidth={2.5} aria-hidden="true" />
                  ) : boss ? (
                    <Rival world={world.num} size={84} />
                  ) : (
                    lvl.num
                  )}
                </button>
                {status === 'completed' ? <span className="stop__stars"><Stars count={record.stars} size={16} /></span> : null}
              </div>
            );
          })}
        </div>
      </div>

      {shieldBanner ? (
        <p className="home-toast" role="status">
          <Shield size={18} strokeWidth={2.6} aria-hidden="true" />
          Your Freeze Shield saved your {profile.streak.current}-day streak!
        </p>
      ) : null}

      {open ? (
        <LevelCard level={selected} status={statusOf(selected)} progress={progress} onPlayLevel={onPlayLevel} />
      ) : (
        <section className="level-card">
          <div>
            <h2>{world.topic}</h2>
            <p>{isWorldCleared(progress, world.num - 1) ? 'Well played! This world is coming soon.' : `Beat the ${WORLDS[world.num - 2].title} boss to open this world.`}</p>
          </div>
          <button type="button" className="home-plain-btn" onClick={onBack}>
            <ArrowLeft size={20} strokeWidth={2.75} aria-hidden="true" /> Go back
          </button>
        </section>
      )}
    </div>
  );
}

function LevelCard({ level, status, progress, onPlayLevel }) {
  const record = getRecord(progress, level.id);
  const boss = level.kind === 'boss';
  const locked = status === 'locked';
  const started = record.plays > 0;
  const finished = status === 'completed' && !record.queue?.length;
  const label = finished
    ? record.stars < 3 ? 'Play for more stars' : 'Play again'
    : started ? `Continue: ${roundName(level, record, getQueue(level, record)[0])}` : 'Play';

  return (
    <section className="level-card" aria-label="Selected level">
      <div className="level-card__head">
        {boss ? <Rival world={level.world} size={64} /> : null}
        <div className="level-card__text">
          <h2>{boss ? 'Boss: ' : `${level.num}. `}{level.title}</h2>
          <p>{level.skillText}{level.skillText.endsWith('?') ? '' : '.'} Goal: {boss ? `${bossMatch(level).goal} of ${bossMatch(level).total}` : level.goalSize ? `${level.goalSize * 0.8} of ${level.goalSize}` : '8 of 10'}</p>
        </div>
        {record.stars > 0 ? <Stars count={record.stars} size={24} /> : null}
      </div>
      {record.speedTrophy ? (
        <p className="level-card__trophy"><Trophy size={18} strokeWidth={2.5} aria-hidden="true" /> Speed Trophy won</p>
      ) : null}
      {!locked && !boss && started ? (
        <div className="level-card__extra">
          <button type="button" onClick={() => onPlayLevel(level, 'trick')}>See the trick</button>
          {record.stars > 0 ? <button type="button" onClick={() => onPlayLevel(level, 'practice')}>Net practice</button> : null}
        </div>
      ) : null}
      <TactileButton className="lv-btn level-banner__play" size="lg" fullWidth disabled={locked} onClick={() => onPlayLevel(level, 'next')}>
        {locked ? <Lock size={18} strokeWidth={2.6} aria-hidden="true" /> : <Play size={19} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />}
        {locked ? `Finish level ${level.num - 1} first` : label}
      </TactileButton>
    </section>
  );
}
