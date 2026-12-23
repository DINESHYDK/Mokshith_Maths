import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Flame,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { OPERATIONS, classLabel, getTopNemesisFacts } from '../../engine/index.js';
import { BentoCard } from '../ui/BentoCard.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MathText } from '../ui/MathText.jsx';
import { getPlayerName } from '../../utils/ranks.js';
import './CoachView.css';

const OP_LABELS = {
  add: { name: 'Addition', symbol: '+' },
  sub: { name: 'Subtraction', symbol: '−' },
  mul: { name: 'Multiplication', symbol: '×' },
};

const MOOD_LABELS = {
  chill: 'Chill',
  normal: 'Normal',
  turbo: 'Turbo',
};

const MODE_LABELS = {
  'quick-10': 'Quick 10',
  blitz: '60s Blitz',
  'true-false': 'True / False',
  placement: 'Warm-Up',
};

const ROUND_LABELS = {
  learn: 'Learn',
  reteach: 'Learn again',
  practice: 'Net practice',
  tuneup: 'Quick practice',
  goal: 'Goal match',
  innings: 'Boss innings',
  bosstune: 'Boss practice',
};

function sessionTitle(s) {
  if (s.mode === 'level') return `World ${s.levelWorld ?? 1}, Level ${s.levelNum ?? ''} • ${ROUND_LABELS[s.round] ?? 'Round'}`;
  return `${MODE_LABELS[s.mode] ?? s.mode} • ${MOOD_LABELS[s.mood] ?? s.mood}`;
}

/**
 * Private Coach View (1120px responsive Twilight Arcade Stickers dashboard).
 * Built for laptop check-ins while remaining cleanly responsive on tablet & phone.
 */
export function CoachView({ profile, onBack, onEditProfile, onRerunPlacement, onResetProfile }) {
  const player = profile.player ?? {};
  const playerName = getPlayerName(player);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);

  // Arcade and world map facts are stored apart, but the coach sees one list.
  const allNemesis = useMemo(() => {
    const arcade = profile.nemesisFacts ?? [];
    const known = new Set(arcade.map((f) => f.factKey));
    return [...arcade, ...(profile.levelFacts ?? []).filter((f) => !known.has(f.factKey))];
  }, [profile.nemesisFacts, profile.levelFacts]);

  const topNemesis = useMemo(
    () => getTopNemesisFacts(allNemesis, 3),
    [allNemesis]
  );

  const opTrends = useMemo(() => {
    return OPERATIONS.map((op) => {
      let total = 0;
      let correct = 0;
      let totalMs = 0;

      for (const s of profile.recentSessions ?? []) {
        const entry = s.opStats?.[op];
        if (!entry) continue;
        total += entry.total ?? 0;
        correct += entry.correct ?? 0;
        totalMs += entry.totalMs ?? 0;
      }

      const ratingState = profile.skillRatings?.[op] ?? { rating: 280, tier: 2 };
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : null;
      const avgSec = total > 0 ? (totalMs / total / 1000).toFixed(1) : null;

      return {
        op,
        ...OP_LABELS[op],
        rating: ratingState.rating,
        tier: ratingState.tier,
        total,
        accuracy,
        avgSec,
      };
    });
  }, [profile.recentSessions, profile.skillRatings]);

  const moodCounts = useMemo(() => {
    const counts = { chill: 0, normal: 0, turbo: 0 };
    for (const entry of profile.moodHistory ?? []) {
      if (counts[entry.mood] !== undefined) {
        counts[entry.mood] += 1;
      }
    }
    return counts;
  }, [profile.moodHistory]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setConfirmReset(false);
    onResetProfile?.();
  };

  return (
    <div className="coach-page">
      <div className="coach-inner">
        <header className="coach-header">
          <button
            type="button"
            className="coach-back-btn"
            onClick={onBack}
            aria-label="Back to home hub"
          >
            <ArrowLeft size={18} strokeWidth={2.75} aria-hidden="true" />
            Hub
          </button>

          <span className="coach-header__badge">
            <Shield size={14} strokeWidth={2.75} aria-hidden="true" />
            Coach View
          </span>
        </header>

        <section className="coach-hero">
          <h1 className="coach-hero__title">{playerName}&apos;s Progress</h1>
          <p className="coach-hero__sub">
            Class {classLabel(player.classLevel || 5)}
            {player.school ? ` • ${player.school}` : ''} • Daily goal:{' '}
            {player.dailyMinutes || 5} min ({player.dailyGoalQuestions || 20}Q) — private check-in, never shown as a school test.
          </p>
        </section>

        {/* 4-Column Sticker KPI Row */}
        <section className="coach-kpi-grid" aria-label="Overview stats">
          <BentoCard tone="lime" className="coach-kpi">
            <span className="coach-kpi__label">
              <Zap size={14} strokeWidth={2.6} aria-hidden="true" />
              Brain Score
            </span>
            <span className="coach-kpi__value">{profile.brainScore}</span>
          </BentoCard>

          <BentoCard tone="sky" className="coach-kpi">
            <span className="coach-kpi__label">
              <Sparkles size={14} strokeWidth={2.6} aria-hidden="true" />
              Sessions
            </span>
            <span className="coach-kpi__value">{profile.recentSessions?.length ?? 0}</span>
          </BentoCard>

          <BentoCard tone="lavender" className="coach-kpi">
            <span className="coach-kpi__label">
              <Flame size={14} strokeWidth={2.6} aria-hidden="true" />
              Streak
            </span>
            <span className="coach-kpi__value">{profile.streak?.current ?? 0}d</span>
          </BentoCard>

          <BentoCard tone="peach" className="coach-kpi">
            <span className="coach-kpi__label">
              <Shield size={14} strokeWidth={2.6} aria-hidden="true" />
              Freeze Shield
            </span>
            <span className="coach-kpi__value">
              {profile.streak?.freezeShieldAvailable ? 'Ready' : 'Used'}
            </span>
          </BentoCard>
        </section>

        {/* Top 3 Nemesis Facts */}
        <BentoCard tone="dark" className="coach-section">
          <div className="coach-section__head">
            <h2 className="coach-section__title">Top 3 Nemesis Facts</h2>
            <span className="coach-section__meta">
              {allNemesis.length} active
            </span>
          </div>

          {topNemesis.length === 0 ? (
            <p className="coach-empty">
              No active Nemesis facts right now! Any missed or &gt;5s fact will appear here gently so you can practice it together.
            </p>
          ) : (
            <div className="coach-nemesis-list">
              {topNemesis.map((fact, idx) => (
                <div key={fact.factKey} className="coach-nemesis-item">
                  <div className="coach-nemesis-item__left">
                    <span className="coach-nemesis-rank">#{idx + 1}</span>
                    <div>
                      <div className="coach-nemesis-eq"><MathText>{fact.display}</MathText></div>
                      <div className="coach-nemesis-meta">
                        {fact.misses} miss{fact.misses === 1 ? '' : 'es'} • {fact.slowHits} slow (&gt;5s)
                      </div>
                    </div>
                  </div>
                  <span className="coach-nemesis-streak">
                    {fact.fastCorrectStreak}/3 fast
                  </span>
                </div>
              ))}
            </div>
          )}
        </BentoCard>

        {/* Speed & Accuracy Cards (+, −, ×) */}
        <BentoCard tone="dark" className="coach-section">
          <div className="coach-section__head">
            <h2 className="coach-section__title">Speed &amp; Accuracy (+, −, ×)</h2>
            <span className="coach-section__meta">Hidden adaptive tiers</span>
          </div>

          <div className="coach-ops-grid">
            {opTrends.map((t) => (
              <div key={t.op} className="coach-op-card">
                <div className="coach-op-card__top">
                  <span className={`coach-op-symbol coach-op-symbol--${t.op}`}>{t.symbol}</span>
                  <span className="coach-op-tier">Tier {t.tier}</span>
                </div>
                <div className="coach-op-name">{t.name}</div>
                <div className="coach-op-stats">
                  <div>
                    <span className="coach-op-stat-label">Acc</span>
                    <span className="coach-op-stat-val">
                      {t.accuracy !== null ? `${t.accuracy}%` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="coach-op-stat-label">Avg</span>
                    <span className="coach-op-stat-val">
                      {t.avgSec !== null ? `${t.avgSec}s` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="coach-op-stat-label">Rank</span>
                    <span className="coach-op-stat-val">{t.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </BentoCard>

        {/* Asymmetric Split: Mood Check-Ins (330px) + Recent Sessions (1fr) */}
        <div className="coach-split">
          <BentoCard tone="dark" className="coach-section">
            <div className="coach-section__head">
              <h2 className="coach-section__title">Mood Check-Ins</h2>
            </div>
            <div className="coach-mood-bars">
              {['chill', 'normal', 'turbo'].map((m) => (
                <div key={m} className="coach-mood-row">
                  <span className="coach-mood-name">{MOOD_LABELS[m]}</span>
                  <span className="coach-mood-count">{moodCounts[m]}</span>
                </div>
              ))}
            </div>
          </BentoCard>

          <BentoCard tone="dark" className="coach-section">
            <div className="coach-section__head">
              <h2 className="coach-section__title">Recent Sessions</h2>
            </div>
            {(profile.recentSessions?.length ?? 0) === 0 ? (
              <p className="coach-empty">Play a round to see session history here.</p>
            ) : (
              <div className="coach-session-list">
                {profile.recentSessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="coach-session-item">
                    <div>
                      <div className="coach-session-mode">
                        {sessionTitle(s)}
                      </div>
                      <div className="coach-session-meta">
                        {s.correctFirstTry}/{s.totalQuestions} first-try • {(s.avgMs / 1000).toFixed(1)}s avg
                      </div>
                    </div>
                    <span
                      className={`coach-session-delta ${
                        s.brainScoreDelta < 0 ? 'coach-session-delta--neg' : ''
                      }`}
                    >
                      {s.brainScoreDelta >= 0 ? `+${s.brainScoreDelta}` : s.brainScoreDelta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </BentoCard>
        </div>

        {/* Coach Controls */}
        <section className="coach-actions" aria-label="Coach controls">
          <TactileButton variant="lime" onClick={onEditProfile}>
            <Sparkles size={16} strokeWidth={2.6} aria-hidden="true" />
            Edit Profile / Onboarding
          </TactileButton>

          <TactileButton variant="lavender" onClick={onRerunPlacement}>
            <RotateCcw size={16} strokeWidth={2.6} aria-hidden="true" />
            Re-run Warm-Up
          </TactileButton>

          <TactileButton variant="outline-dark" onClick={handleCopyJson}>
            {copied ? (
              <>
                <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                Copied JSON
              </>
            ) : (
              <>
                <Copy size={16} strokeWidth={2.6} aria-hidden="true" />
                Copy Data JSON
              </>
            )}
          </TactileButton>

          <TactileButton
            variant={confirmReset ? 'lime' : 'outline-dark'}
            onClick={handleReset}
          >
            <Trash2 size={16} strokeWidth={2.4} aria-hidden="true" />
            {confirmReset ? 'Tap Again to Reset' : 'Reset Local Data'}
          </TactileButton>
        </section>
      </div>
    </div>
  );
}
