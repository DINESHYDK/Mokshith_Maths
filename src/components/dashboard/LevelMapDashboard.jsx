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
  WORLD_1_LEVELS,
  WORLDS,
  getLevelStatus,
  getTotalStars,
} from '../../engine/index.js';
import { getBrainRank, getSolvedToday } from '../../utils/ranks.js';
import { Mascot } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { AppFooter } from '../layout/AppFooter.jsx';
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

const OP_LABELS = {
  add: '+',
  sub: '−',
  mul: '×',
};

/**
 * Duolingo / Candy Crush style winding Level Map Dashboard (basic v1).
 * World 1: Spark Island (12 bite-sized levels) + quick arcade strip (Quick 10, Blitz, True/False).
 */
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
  const visorColor = player.sparkyVisor || 'lime';

  const rank = getBrainRank(profile.brainScore);
  const RankIcon = RANK_ICONS[rank.iconKey] ?? Zap;
  const solvedToday = getSolvedToday(profile.recentSessions);
  const totalStars = getTotalStars(profile.levelProgress);
  const maxStars = WORLD_1_LEVELS.length * 3;

  // Auto-select the current active level
  const currentLevel = useMemo(() => {
    return (
      WORLD_1_LEVELS.find((lvl) => getLevelStatus(lvl, profile.levelProgress) === 'current') ??
      WORLD_1_LEVELS[WORLD_1_LEVELS.length - 1]
    );
  }, [profile.levelProgress]);

  const [selectedId, setSelectedId] = useState(currentLevel.id);

  const selectedLevel =
    WORLD_1_LEVELS.find((l) => l.id === selectedId) ?? currentLevel;
  const selectedStatus = getLevelStatus(selectedLevel, profile.levelProgress);
  const selectedRecord = profile.levelProgress?.[selectedLevel.id];

  // Build smooth quadratic SVG path connecting all 12 node centers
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

  const world = WORLDS[0];

  return (
    <div className="map-page">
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
            <Mascot mood="idle" size={76} visorColor={visorColor} />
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
        </section>

        {/* Active Level Action Card (Inline, Zero Blocking Modal) */}
        <section className="level-banner" aria-label="Selected level">
          <div className="level-banner__info">
            <span className="level-banner__tag">
              Level {selectedLevel.num}
              {selectedLevel.kind === 'boss'
                ? ' • World Boss'
                : selectedLevel.kind === 'miniboss'
                  ? ' • Mini-Boss'
                  : ''}
            </span>
            <h2 className="level-banner__title">{selectedLevel.title}</h2>
            <div className="level-banner__meta">
              <span>{selectedLevel.count} questions</span>
              <span>•</span>
              <span className="level-banner__ops">
                {selectedLevel.ops.map((op) => (
                  <span key={op} className="op-chip">
                    {OP_LABELS[op]}
                  </span>
                ))}
              </span>
              {selectedRecord?.stars ? (
                <>
                  <span>•</span>
                  <span className="level-banner__stars">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        size={13}
                        strokeWidth={2.5}
                        fill={n <= selectedRecord.stars ? '#FDE047' : 'none'}
                        color={n <= selectedRecord.stars ? '#FDE047' : '#9AA4C4'}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          <TactileButton
            variant="lime"
            size="lg"
            fullWidth
            disabled={selectedStatus === 'locked'}
            onClick={() => onPlayLevel?.(selectedLevel)}
          >
            {selectedStatus === 'locked' ? (
              <>
                <Lock size={17} strokeWidth={2.6} aria-hidden="true" />
                Finish Level {selectedLevel.num - 1} First
              </>
            ) : (
              <>
                <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                {selectedStatus === 'completed'
                  ? `Replay Level ${selectedLevel.num}`
                  : `Play Level ${selectedLevel.num}!`}
              </>
            )}
          </TactileButton>
        </section>

        {/* Winding Candy Crush / Duolingo Level Path */}
        <section className="map-path-card" aria-label="World 1: Spark Island Level Path">
          <div className="map-path-card__head">
            <h2>{world.title}</h2>
            <span>{world.subtitle}</span>
          </div>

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
                stroke="rgba(216, 180, 254, 0.25)"
                strokeWidth="3.2"
                strokeDasharray="6 7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {WORLD_1_LEVELS.map((lvl, idx) => {
              const status = getLevelStatus(lvl, profile.levelProgress);
              const record = profile.levelProgress?.[lvl.id];
              const isSelected = selectedLevel.id === lvl.id;
              const isBoss = lvl.kind === 'boss';
              const isMini = lvl.kind === 'miniboss';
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
                      <Mascot mood="idle" size={50} visorColor={visorColor} interactive={false} />
                    </div>
                  ) : null}

                  <button
                    type="button"
                    className={[
                      'map-node',
                      `map-node--${status}`,
                      isBoss ? 'map-node--boss' : '',
                      isMini ? 'map-node--miniboss' : '',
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
                    ) : isMini ? (
                      <Shield size={24} strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      <span>{lvl.num}</span>
                    )}
                  </button>

                  <span className="map-node__label">{lvl.title}</span>

                  {status === 'completed' ? (
                    <span className="map-node__stars" aria-label={`${record?.stars ?? 0} of 3 stars`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          strokeWidth={2.4}
                          fill={s <= (record?.stars ?? 0) ? '#FDE047' : 'none'}
                          color={s <= (record?.stars ?? 0) ? '#FDE047' : '#9AA4C4'}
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

        {/* Quick Arcade Modes Strip */}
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
