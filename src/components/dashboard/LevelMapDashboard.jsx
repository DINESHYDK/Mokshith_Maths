import { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Flame,
  Lock,
  Play,
  Rocket,
  Shield,
  Smile,
  Sparkles,
  Star,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  MOODS,
  WORLDS,
  WORLD_1_LEVELS,
  getQueue,
  getGullyStage,
  getRecord,
  getWorldLevelStatus,
  getWorldStars,
  isWorldCleared,
} from '../../engine/index.js';
import { getBrainRank, getSolvedToday } from '../../utils/ranks.js';
import { Mascot } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { AppFooter } from '../layout/AppFooter.jsx';
import { roundName } from '../levels/roundNames.js';
import './LevelMapDashboard.css';

const NODE_SPACING_Y = 104;
const NODE_TOP_PAD = 56;
const MAP_HEIGHT = NODE_TOP_PAD * 2 + (WORLD_1_LEVELS.length - 1) * NODE_SPACING_Y;

const RANK_ICONS = {
  zap: Zap,
  swords: Swords,
  shield: Shield,
  sparkles: Sparkles,
  trophy: Trophy,
};

const MOOD_ICONS = {
  chill: Smile,
  normal: Zap,
  turbo: Rocket,
};

/** World map: the World 1 path, the nine worlds still to come, and the Arcade. */
export function LevelMapDashboard({
  profile,
  mood,
  onChangeMood,
  shieldBanner,
  onPlayLevel,
  onLaunchMode,
  onOpenCoach,
}) {
  const player = profile.player ?? {};
  const displayName = player.nickname || player.name || 'Mokshith';
  const dailyGoal = player.dailyGoalQuestions || 20;

  const rank = getBrainRank(profile.brainScore);
  const RankIcon = RANK_ICONS[rank.iconKey] ?? Zap;
  const solvedToday = getSolvedToday(profile.recentSessions);
  const progress = profile.worldProgress;
  const world = WORLDS[0];
  const totalStars = getWorldStars(progress);
  const maxStars = WORLD_1_LEVELS.length * 3;
  const cleared = isWorldCleared(progress);

  const currentLevel =
    WORLD_1_LEVELS.find((lvl) => getWorldLevelStatus(lvl, progress) === 'current') ??
    WORLD_1_LEVELS[WORLD_1_LEVELS.length - 1];

  const [selectedId, setSelectedId] = useState(currentLevel.id);
  const selectedLevel = WORLD_1_LEVELS.find((l) => l.id === selectedId) ?? currentLevel;
  const selectedStatus = getWorldLevelStatus(selectedLevel, progress);
  const record = getRecord(progress, selectedLevel.id);
  const nextRound = roundName(selectedLevel, record, getQueue(selectedLevel, record)[0]);
  const started = record.plays > 0;
  const goalText = selectedLevel.kind === 'boss' ? 'Goal: 36 of 45' : 'Goal: 8 of 10';

  // Build smooth quadratic SVG path connecting the node centers
  const pathData = useMemo(() => {
    const pts = WORLD_1_LEVELS.map((lvl, idx) => ({
      x: lvl.xPct,
      y: NODE_TOP_PAD + idx * NODE_SPACING_Y,
    }));
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i += 1) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, []);

  return (
    <div className="map-page" style={{ '--w': world.color, '--w-ink': world.ink }}>
      <div className="map-inner">
        {/* Top Status Pills */}
        <header className="map-status-bar">
          <span className="map-pill map-pill--lime">
            <Zap size={14} strokeWidth={2.6} aria-hidden="true" />
            {profile.brainScore}
          </span>
          <span className="map-pill map-pill--lavender">
            <Flame size={14} strokeWidth={2.6} aria-hidden="true" />
            {profile.streak?.current ?? 0}d
          </span>
          <span className="map-pill">
            <Star size={14} strokeWidth={2.6} aria-hidden="true" />
            {Math.min(solvedToday, dailyGoal)}/{dailyGoal}
            {solvedToday >= dailyGoal ? (
              <Check size={13} strokeWidth={3} aria-hidden="true" />
            ) : null}
          </span>
          <span className="map-pill map-pill--sun">
            <Trophy size={14} strokeWidth={2.6} aria-hidden="true" />
            {totalStars}/{maxStars}
          </span>
        </header>

        {shieldBanner ? (
          <div className="shield-toast" role="status">
            <Shield size={16} strokeWidth={2.6} aria-hidden="true" />
            Freeze Shield saved your {profile.streak.current}-day streak, {displayName}!
          </div>
        ) : null}

        {/* Hero Greeting + Rank + Mood */}
        <section className="map-hero">
          <div className="map-hero__top">
            <div>
              <div className="map-hero__eyebrow">
                Class {player.classLevel || 5}
                {player.school ? ` • ${player.school}` : ''} • {world.title}
              </div>
              <h1 className="map-hero__title">Hey, {displayName}!</h1>
            </div>
            <Mascot mood="idle" size={76} stage={getGullyStage(progress)} />
          </div>

          <div className="map-rank">
            <div className="map-rank__row">
              <span className="map-rank__name">
                <RankIcon size={15} strokeWidth={2.6} aria-hidden="true" />
                Lv.{rank.level} {rank.title}
              </span>
              <span className="map-rank__next">
                {rank.nextTitle ? `${rank.pointsToNext} pts to ${rank.nextTitle}` : 'Max Rank'}
              </span>
            </div>
            <div className="map-rank__track">
              <div className="map-rank__fill" style={{ width: `${rank.progressPct}%` }} />
            </div>
          </div>
        </section>

        <section className="level-banner" aria-label="Selected level">
          <div className="level-banner__info">
            <span className="level-banner__tag">
              {selectedLevel.kind === 'boss' ? 'Boss match' : `Level ${selectedLevel.num}`}
            </span>
            <h2 className="level-banner__title">{selectedLevel.title}</h2>
            <div className="level-banner__meta">
              <span>{selectedLevel.skillText}</span>
              <span>{goalText}</span>
              {record.stars ? (
                <span className="level-banner__stars" role="img" aria-label={`${record.stars} of 3 stars`}>
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      strokeWidth={2.5}
                      fill={n <= record.stars ? '#FDE047' : 'none'}
                      color={n <= record.stars ? '#FDE047' : '#9AA4C4'}
                      aria-hidden="true"
                    />
                  ))}
                </span>
              ) : null}
              {record.speedTrophy ? <span>Speed Trophy won</span> : null}
            </div>
          </div>

          <TactileButton
            className="level-banner__play"
            size="lg"
            fullWidth
            disabled={selectedStatus === 'locked'}
            onClick={() => onPlayLevel?.(selectedLevel, 'next')}
          >
            {selectedStatus === 'locked' ? (
              <>
                <Lock size={17} strokeWidth={2.6} aria-hidden="true" />
                Finish Level {selectedLevel.num - 1} first
              </>
            ) : (
              <>
                <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                {selectedStatus === 'completed' && !record.queue?.length
                  ? record.stars < 3
                    ? 'Play for more stars'
                    : 'Play again'
                  : started
                    ? `Continue: ${nextRound}`
                    : 'Play'}
              </>
            )}
          </TactileButton>

          {selectedStatus !== 'locked' && selectedLevel.kind !== 'boss' && (started || record.stars > 0) ? (
            <div className="level-banner__extra">
              <button type="button" onClick={() => onPlayLevel?.(selectedLevel, 'trick')}>See the trick</button>
              {record.stars > 0 ? (
                <button type="button" onClick={() => onPlayLevel?.(selectedLevel, 'practice')}>Net practice</button>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Level path */}
        <section className="map-path-card" aria-label="World 1 levels">
          <div className="map-path-card__head">
            <h2>World 1: {world.title}</h2>
            <span>{cleared ? 'You cleared this world!' : world.topic}</span>
          </div>

          <svg className="map-scene" viewBox="0 0 600 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <circle cx="425" cy="34" r="24" fill="#FDE047" />
            <path d="M0 120V66h70V44l34-22 34 22v40h54V52h84v36h60V58l40-24 40 24v34h64V64h100v56z" fill="var(--w)" opacity="0.22" />
            <path d="M0 120V98h600v22z" fill="var(--w)" opacity="0.4" />
            <path d="M282 98V56M300 98V56M318 98V56M279 54h42" stroke="#FFF7DF" strokeWidth="5" strokeLinecap="round" />
          </svg>

          <div className="map-path" style={{ height: `${MAP_HEIGHT}px` }}>
            <svg
              className="map-path__svg"
              viewBox={`0 0 100 ${MAP_HEIGHT}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d={pathData}
                fill="none"
                stroke="var(--w)"
                strokeOpacity="0.45"
                strokeWidth="3.2"
                strokeDasharray="6 7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {WORLD_1_LEVELS.map((lvl, idx) => {
              const status = getWorldLevelStatus(lvl, progress);
              const levelRecord = getRecord(progress, lvl.id);
              const isSelected = selectedLevel.id === lvl.id;
              const isBoss = lvl.kind === 'boss';
              const topPx = NODE_TOP_PAD + idx * NODE_SPACING_Y;

              return (
                <div
                  key={lvl.id}
                  className="map-node-wrap"
                  style={{ left: `${lvl.xPct}%`, top: `${topPx}px` }}
                >
                  {status === 'current' ? (
                    <div
                      className={`map-node-sparky ${
                        lvl.xPct > 55 ? 'map-node-sparky--left' : 'map-node-sparky--right'
                      }`}
                      aria-hidden="true"
                    >
                      <Mascot mood="idle" size={50} interactive={false} />
                    </div>
                  ) : null}

                  <button
                    type="button"
                    className={[
                      'map-node',
                      `map-node--${status}`,
                      isBoss ? 'map-node--boss' : '',
                      isSelected ? 'map-node--selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setSelectedId(lvl.id)}
                    aria-label={`Level ${lvl.num}: ${lvl.title} (${status})`}
                  >
                    {status === 'locked' ? (
                      <Lock size={22} strokeWidth={2.5} aria-hidden="true" />
                    ) : isBoss ? (
                      <Crown size={26} strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      <span>{lvl.num}</span>
                    )}
                  </button>

                  <span className="map-node__label">{lvl.title}</span>

                  {status === 'completed' ? (
                    <span className="map-node__stars" aria-label={`${levelRecord.stars} of 3 stars`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          strokeWidth={2.4}
                          fill={s <= levelRecord.stars ? '#FDE047' : 'none'}
                          color={s <= levelRecord.stars ? '#FDE047' : '#9AA4C4'}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Worlds still to come, each with its own theme color */}
        <section className="map-worlds" aria-labelledby="map-worlds-title">
          <h2 id="map-worlds-title" className="map-section-title">Next worlds</h2>
          <ol className="map-worlds__list">
            {WORLDS.slice(1).map((w) => (
              <li key={w.id} style={{ '--w': w.color, '--w-ink': w.ink }}>
                <b>{w.num}</b>
                <span>
                  <strong>{w.title}</strong>
                  <small>{w.num === 2 && cleared ? 'Coming soon!' : w.topic}</small>
                </span>
                <Lock size={16} strokeWidth={2.5} aria-label="Locked" />
              </li>
            ))}
          </ol>
        </section>

        <h2 className="map-section-title">Arcade</h2>
        <div className="map-mood-row" role="radiogroup" aria-label="Choose your vibe">
          {Object.values(MOODS).map((m) => {
            const MoodIcon = MOOD_ICONS[m.id] ?? Zap;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mood === m.id}
                className={`map-mood-pill ${mood === m.id ? 'map-mood-pill--active' : ''}`}
                onClick={() => onChangeMood?.(m.id)}
              >
                <MoodIcon size={14} strokeWidth={2.6} aria-hidden="true" />
                {m.label}
              </button>
            );
          })}
        </div>

        <section className="map-arcade" aria-label="Extra arcade modes">
          <button
            type="button"
            className="map-arcade__btn"
            onClick={() => onLaunchMode?.('quick-10')}
          >
            <span className="map-arcade__icon map-arcade__icon--lime">
              <Timer size={18} strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>
              <strong>Quick 10</strong>
              <small>
                {profile.personalBests?.quick10Ms
                  ? `Best ${(profile.personalBests.quick10Ms / 1000).toFixed(1)}s`
                  : 'Race your ghost'}
              </small>
            </span>
          </button>

          <button
            type="button"
            className="map-arcade__btn"
            onClick={() => onLaunchMode?.('blitz')}
          >
            <span className="map-arcade__icon map-arcade__icon--peach">
              <Flame size={18} strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>
              <strong>60s Blitz</strong>
              <small>
                {profile.personalBests?.blitzScore > 0
                  ? `Best ${profile.personalBests.blitzScore} pts`
                  : 'Combo flame'}
              </small>
            </span>
          </button>

          <button
            type="button"
            className="map-arcade__btn"
            onClick={() => onLaunchMode?.('true-false')}
          >
            <span className="map-arcade__icon map-arcade__icon--lavender">
              <Sparkles size={18} strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>
              <strong>True / False</strong>
              <small>Low-energy flash</small>
            </span>
          </button>
        </section>

        <AppFooter onOpenCoach={onOpenCoach} />
      </div>
    </div>
  );
}
