/**
 * Pure Level Path definitions & question builders (Duolingo / Candy Crush style).
 * World 1: Spark Island (12 bite-sized levels to test & expand iteratively).
 * Zero UI dependencies.
 */

import { OPERATIONS } from './schemas.js';
import { clampTier, generateQuestion } from './questionGenerator.js';

export const WORLDS = [
  {
    id: 'world-1',
    title: 'Spark Island',
    subtitle: 'Addition, Subtraction & Multiplication sprints',
  },
];

/**
 * 12 winding levels for World 1.
 * `xPct` sets horizontal node placement (18–82%) along the S-curve trail.
 */
export const WORLD_1_LEVELS = [
  { id: 'w1-l1', num: 1, title: 'First Spark', ops: ['add'], count: 6, tierOffset: -1, kind: 'normal', xPct: 50 },
  { id: 'w1-l2', num: 2, title: 'Plus Hop', ops: ['add'], count: 8, tierOffset: 0, kind: 'normal', xPct: 72 },
  { id: 'w1-l3', num: 3, title: 'Takeaway Trail', ops: ['sub'], count: 6, tierOffset: -1, kind: 'normal', xPct: 52 },
  { id: 'w1-l4', num: 4, title: 'Twin Bridges', ops: ['add', 'sub'], count: 8, tierOffset: 0, kind: 'normal', xPct: 28 },
  { id: 'w1-l5', num: 5, title: 'Times Meadow', ops: ['mul'], count: 6, tierOffset: -1, kind: 'normal', xPct: 48 },
  { id: 'w1-l6', num: 6, title: 'Mini-Boss: Mix Up', ops: ['add', 'sub', 'mul'], count: 10, tierOffset: 0, kind: 'miniboss', xPct: 74 },
  { id: 'w1-l7', num: 7, title: 'Speed Add', ops: ['add'], count: 8, tierOffset: 1, kind: 'normal', xPct: 54 },
  { id: 'w1-l8', num: 8, title: 'Clean Subtract', ops: ['sub'], count: 8, tierOffset: 0, kind: 'normal', xPct: 26 },
  { id: 'w1-l9', num: 9, title: 'Table Climb', ops: ['mul'], count: 8, tierOffset: 0, kind: 'normal', xPct: 48 },
  { id: 'w1-l10', num: 10, title: 'Sharp Combo', ops: ['add', 'mul'], count: 10, tierOffset: 1, kind: 'normal', xPct: 72 },
  { id: 'w1-l11', num: 11, title: 'Double Dodge', ops: ['sub', 'mul'], count: 10, tierOffset: 1, kind: 'normal', xPct: 48 },
  { id: 'w1-l12', num: 12, title: 'Island Boss', ops: ['add', 'sub', 'mul'], count: 12, tierOffset: 1, kind: 'boss', xPct: 50 },
];

export function getLevelById(levelId) {
  return WORLD_1_LEVELS.find((lvl) => lvl.id === levelId) ?? null;
}

/**
 * Compute earned stars (1–3) for finishing a level based on first-try accuracy.
 */
export function calcLevelStars(accuracy = 0) {
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.7) return 2;
  return 1;
}

/**
 * Level 1 is always unlocked. Each subsequent level unlocks once the previous has >= 1 star.
 */
export function getLevelStatus(level, levelProgress = {}) {
  const index = WORLD_1_LEVELS.findIndex((l) => l.id === level.id);
  const record = levelProgress[level.id] ?? null;

  if (record && (record.stars ?? 0) > 0) {
    return 'completed';
  }

  if (index <= 0) {
    return 'current';
  }

  const prev = WORLD_1_LEVELS[index - 1];
  const prevDone = (levelProgress[prev.id]?.stars ?? 0) > 0;
  return prevDone ? 'current' : 'locked';
}

export function getTotalStars(levelProgress = {}) {
  return WORLD_1_LEVELS.reduce((sum, lvl) => sum + (levelProgress[lvl.id]?.stars ?? 0), 0);
}

/**
 * Generate a Sandwich-paced question list tailored to a specific Level node
 * and Mokshith's superpower mission preference (e.g., 'tables' adds an extra × question).
 */
export function generateLevelRound({
  level,
  skillRatings,
  missions = [],
  rng = Math.random,
}) {
  const usedKeys = new Set();
  const questions = [];
  const baseOps = level.ops?.length ? level.ops : OPERATIONS;
  const prefersTables = missions.includes('tables') && baseOps.includes('mul');

  for (let i = 0; i < level.count; i += 1) {
    let op = baseOps[i % baseOps.length];
    if (prefersTables && i > 1 && i < level.count - 2 && i % 3 === 1) {
      op = 'mul';
    }

    const baseTier = clampTier((skillRatings?.[op]?.tier ?? 2) + (level.tierOffset ?? 0));
    let phase = 'challenge';
    let tier = baseTier;

    if (i < 2) {
      phase = 'warmup';
      tier = clampTier(Math.min(2, baseTier - 1));
    } else if (i >= level.count - 2) {
      phase = 'finisher';
      tier = clampTier(Math.min(3, baseTier - 1));
    }

    const q = generateQuestion({
      id: `${level.id}-q-${i + 1}`,
      op,
      tier,
      phase,
      excludeKeys: usedKeys,
      rng,
    });
    usedKeys.add(q.factKey);
    questions.push(q);
  }

  return questions;
}
