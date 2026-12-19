/**
 * Adaptive Difficulty, Hidden Skill Ratings, Brain Score & Disguised Placement Warm-Up.
 * Pure module — zero UI dependencies.
 */

import { MOODS, OPERATIONS, THRESHOLDS } from './schemas.js';
import { clampTier, createQuestion, generateQuestion } from './questionGenerator.js';

const RECENT_WINDOW = 10;

/**
 * Calculate Brain Score delta for a single answered question.
 * Always rewards getting it right (never harsh punitive drops for a kid!).
 */
export function calculateScoreDelta({
  correctFirstTry,
  responseMs,
  mood = 'normal',
  combo = 1,
  isNemesis = false,
  nemesisDefeated = false,
}) {
  const moodCfg = MOODS[mood] ?? MOODS.normal;

  if (!correctFirstTry) {
    // Gentle dip so effort never feels crushing
    return -1;
  }

  let base = 4;
  if (responseMs < THRESHOLDS.INSTANT_MS) {
    base += 3; // instant reflex bonus
  } else if (responseMs <= THRESHOLDS.SLOW_MS) {
    base += 1; // steady mental math
  }

  if (moodCfg.comboBonus && combo >= 3) {
    base += combo >= 6 ? 3 : 2;
  }

  if (isNemesis) base += 2;
  if (nemesisDefeated) base += 8;

  return Math.round(base * moodCfg.scoreMultiplier);
}

/**
 * Update a single operation's hidden rating and tier targeting the 80–85% accuracy sweet spot.
 */
export function updateSkillRating(skillState, { correctFirstTry, responseMs }) {
  const prev = skillState ?? { rating: 280, tier: 2, recentAttempts: [] };
  const isFast = responseMs < THRESHOLDS.INSTANT_MS;
  const isSlow = responseMs > THRESHOLDS.SLOW_MS;

  let ratingDelta = 0;
  if (correctFirstTry) {
    ratingDelta = isFast ? 14 : isSlow ? 4 : 9;
  } else {
    ratingDelta = -10;
  }

  const nextRating = Math.max(100, Math.min(1200, prev.rating + ratingDelta));
  const recentAttempts = [
    ...prev.recentAttempts,
    { correct: Boolean(correctFirstTry), fast: isFast, slow: isSlow, responseMs },
  ].slice(-RECENT_WINDOW);

  let nextTier = prev.tier;

  // Adjust tier every time we have a meaningful rolling window (>= 5 attempts)
  if (recentAttempts.length >= 5) {
    const accuracy = recentAttempts.filter((a) => a.correct).length / recentAttempts.length;
    const fastRatio = recentAttempts.filter((a) => a.correct && a.fast).length / recentAttempts.length;

    if (accuracy > THRESHOLDS.TARGET_ACCURACY_HIGH && fastRatio >= 0.4) {
      nextTier = clampTier(prev.tier + 1);
    } else if (accuracy < THRESHOLDS.TARGET_ACCURACY_LOW - 0.1) {
      // Below 70% -> step down gently to rebuild confidence
      nextTier = clampTier(prev.tier - 1);
    }
  }

  return {
    rating: nextRating,
    tier: nextTier,
    recentAttempts,
  };
}

/**
 * Generate the friendly Disguised First-Day Placement Warm-Up (15–20 questions).
 * Always starts with super welcoming confidence-builders (4 + 3, 10 - 4, 2 × 5)
 * and steps smoothly across tiers 1 → 4.
 */
export function generatePlacementWarmup(length = 15, rng = Math.random) {
  const safeLength = Math.max(
    THRESHOLDS.PLACEMENT_MIN_QUESTIONS,
    Math.min(THRESHOLDS.PLACEMENT_MAX_QUESTIONS, length)
  );

  const openers = [
    createQuestion({ id: 'place-1', op: 'add', a: 4, b: 3, tier: 1, phase: 'placement' }),
    createQuestion({ id: 'place-2', op: 'sub', a: 10, b: 4, tier: 1, phase: 'placement' }),
    createQuestion({ id: 'place-3', op: 'mul', a: 2, b: 5, tier: 1, phase: 'placement' }),
  ];

  const usedKeys = new Set(openers.map((q) => q.factKey));
  const questions = [...openers];

  for (let i = openers.length; i < safeLength; i += 1) {
    const progress = i / (safeLength - 1); // 0..1
    const op = OPERATIONS[i % OPERATIONS.length];
    let tier = 1;
    if (progress >= 0.78) tier = 4;
    else if (progress >= 0.5) tier = 3;
    else if (progress >= 0.25) tier = 2;

    const q = generateQuestion({
      id: `place-${i + 1}`,
      op,
      tier,
      phase: 'placement',
      excludeKeys: usedKeys,
      rng,
    });
    usedKeys.add(q.factKey);
    questions.push(q);
  }

  return questions;
}

/**
 * Calibrate starting Brain Score and per-operation hidden skill ratings from Placement results.
 * Weighs BOTH Accuracy and Reflex Time (< 2.5s instant vs > 5s finger-counting).
 */
export function calibrateFromPlacement(results = []) {
  const skillRatings = {};
  let totalScoreWeight = 0;

  for (const op of OPERATIONS) {
    const opResults = results.filter((r) => r.op === op);
    if (opResults.length === 0) {
      skillRatings[op] = { rating: 280, tier: 2, recentAttempts: [] };
      totalScoreWeight += 280;
      continue;
    }

    const accuracy = opResults.filter((r) => r.correctFirstTry).length / opResults.length;
    const avgMs = opResults.reduce((sum, r) => sum + r.responseMs, 0) / opResults.length;

    // Speed factor: instant (<2.5s) boosts tier/rating; slow (>5s) keeps tier cozy
    let speedBonus = 0;
    if (avgMs < THRESHOLDS.INSTANT_MS) speedBonus = 1;
    else if (avgMs > THRESHOLDS.SLOW_MS) speedBonus = -1;

    let tier = 2;
    if (accuracy >= 0.9) tier = clampTier(3 + speedBonus);
    else if (accuracy >= 0.75) tier = clampTier(2 + Math.max(0, speedBonus));
    else if (accuracy >= 0.55) tier = clampTier(2 + Math.min(0, speedBonus));
    else tier = 1;

    const rating = Math.round(
      Math.max(180, Math.min(720, 200 + accuracy * 320 + (speedBonus === 1 ? 80 : speedBonus === -1 ? -40 : 0)))
    );

    skillRatings[op] = {
      rating,
      tier,
      recentAttempts: opResults.slice(-RECENT_WINDOW).map((r) => ({
        correct: Boolean(r.correctFirstTry),
        fast: r.responseMs < THRESHOLDS.INSTANT_MS,
        slow: r.responseMs > THRESHOLDS.SLOW_MS,
        responseMs: r.responseMs,
      })),
    };

    totalScoreWeight += rating;
  }

  const brainScore = Math.max(200, Math.round(totalScoreWeight / OPERATIONS.length));

  return {
    brainScore,
    skillRatings,
    placementCompleted: true,
  };
}
