/**
 * Pure Question Generator, Sandwich Pacing Round Builder & True/False Flash Generator.
 * Guarantees non-negative subtraction (a >= b) on every generated question.
 */

import {
  OPERATIONS,
  THRESHOLDS,
  computeAnswer,
  formatEquation,
  makeFactKey,
} from './schemas.js';
import { buildMentalHint } from './hints.js';

/**
 * Tier ranges tuned for a 9–10-year-old (Class 5) learner building mental speed.
 */
const TIER_CONFIG = {
  add: {
    1: { a: [1, 7], b: [1, 6] },
    2: { a: [4, 12], b: [2, 9] },
    3: { a: [8, 19], b: [4, 12] },
    4: { a: [12, 35], b: [6, 19] },
    5: { a: [22, 59], b: [12, 39] },
    6: { a: [35, 89], b: [18, 59] },
  },
  sub: {
    1: { a: [3, 10], b: [1, 5] },
    2: { a: [8, 16], b: [2, 8] },
    3: { a: [12, 24], b: [4, 12] },
    4: { a: [20, 45], b: [6, 19] },
    5: { a: [32, 75], b: [12, 38] },
    6: { a: [48, 99], b: [18, 55] },
  },
  mul: {
    1: { a: [2, 5], b: [2, 5] },
    2: { a: [2, 6], b: [2, 9] },
    3: { a: [3, 8], b: [3, 9] },
    4: { a: [4, 9], b: [4, 10] },
    5: { a: [6, 12], b: [4, 10] },
    6: { a: [6, 12], b: [6, 12] },
  },
};

export function clampTier(tier) {
  return Math.max(THRESHOLDS.MIN_TIER, Math.min(THRESHOLDS.MAX_TIER, Math.round(tier)));
}

function randomInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickRandom(items, rng = Math.random) {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Create a normalized question object.
 */
export function createQuestion({
  id,
  op,
  a,
  b,
  tier = 2,
  phase = 'challenge',
  isNemesis = false,
  nemesisStreak = 0,
}) {
  // Absolute guardrail: never permit negative subtraction
  let left = a;
  let right = b;
  if (op === 'sub' && left < right) {
    [left, right] = [right, left];
  }

  const answer = computeAnswer(op, left, right);
  const factKey = makeFactKey(op, left, right);

  return {
    id: id ?? `${factKey}-${Math.floor(Math.random() * 1e6)}`,
    factKey,
    op,
    a: left,
    b: right,
    display: formatEquation(op, left, right),
    answer,
    answerDigits: String(answer).length,
    hint: buildMentalHint(op, left, right, answer),
    tier: clampTier(tier),
    phase, // 'warmup' | 'challenge' | 'finisher' | 'placement' | 'blitz'
    isNemesis,
    nemesisStreak,
  };
}

/**
 * Generate a single question for an operation and tier.
 */
export function generateQuestion({
  op,
  tier = 2,
  phase = 'challenge',
  excludeKeys = new Set(),
  rng = Math.random,
  id,
} = {}) {
  const chosenOp = op ?? pickRandom(OPERATIONS, rng);
  const safeTier = clampTier(tier);
  const cfg = TIER_CONFIG[chosenOp][safeTier];

  let a = 0;
  let b = 0;
  let attempts = 0;

  do {
    a = randomInt(cfg.a[0], cfg.a[1], rng);
    b = randomInt(cfg.b[0], cfg.b[1], rng);
    if (chosenOp === 'sub' && a < b) {
      [a, b] = [b, a];
    }
    attempts += 1;
  } while (
    attempts < 18 &&
    excludeKeys.has(makeFactKey(chosenOp, a, b))
  );

  return createQuestion({ id, op: chosenOp, a, b, tier: safeTier, phase });
}

