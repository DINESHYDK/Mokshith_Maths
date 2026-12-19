/**
 * Kid-friendly Brain Ranks & daily goal helpers for MokshithSpark.
 * Pure functions derived from existing cloud-ready profile fields.
 */

export const KID_NAME = 'Mokshith';

const RANK_TIERS = [
  { level: 1, title: 'Spark Starter', minScore: 0, maxScore: 349, iconKey: 'zap' },
  { level: 2, title: 'Number Ninja', minScore: 350, maxScore: 449, iconKey: 'swords' },
  { level: 3, title: 'Speed Knight', minScore: 450, maxScore: 549, iconKey: 'shield' },
  { level: 4, title: 'Mental Wizard', minScore: 550, maxScore: 699, iconKey: 'sparkles' },
  { level: 5, title: 'Math Legend', minScore: 700, maxScore: 1200, iconKey: 'trophy' },
];

export function getBrainRank(brainScore = 300) {
  const score = Math.max(0, Number(brainScore) || 0);
  const current =
    RANK_TIERS.find((tier) => score >= tier.minScore && score <= tier.maxScore) ??
    RANK_TIERS[RANK_TIERS.length - 1];

  const next = RANK_TIERS.find((tier) => tier.level === current.level + 1) ?? null;

  if (!next) {
    return {
      ...current,
      nextTitle: null,
      pointsToNext: 0,
      progressPct: 100,
    };
  }

  const span = Math.max(1, next.minScore - current.minScore);
  const earned = Math.max(0, score - current.minScore);
  const progressPct = Math.min(100, Math.round((earned / span) * 100));

  return {
    ...current,
    nextTitle: next.title,
    pointsToNext: Math.max(0, next.minScore - score),
    progressPct,
  };
}

export function getSolvedToday(recentSessions = [], now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const todayKey = `${y}-${m}-${d}`;

  return recentSessions.reduce((sum, session) => {
    const ended = typeof session.endedAt === 'string' ? session.endedAt.slice(0, 10) : '';
    return ended === todayKey ? sum + (session.totalQuestions ?? 0) : sum;
  }, 0);
}
