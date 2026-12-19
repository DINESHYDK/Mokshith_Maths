/**
 * Pure Question Generator, Sandwich Pacing Round Builder & True/False Flash Generator.
 * Guarantees non-negative subtraction (a >= b) on every generated question.
 */

import {
  MOODS,
  OPERATIONS,
  THRESHOLDS,
  computeAnswer,
  formatEquation,
  makeFactKey,
} from './schemas.js';
import { buildMentalHint } from './hints.js';
import { pickNemesisForRound } from './nemesis.js';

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

/**
 * Build a 10-question round using the Sandwich Pacing Curve:
 * - Q1–Q2 (indices 0, 1): Guaranteed easy wins (instant momentum)
 * - Q3–Q8 (indices 2..7): Adaptive challenge zone + 1–2 non-adjacent Nemesis facts
 * - Q9–Q10 (indices 8, 9): Fast, winnable finishers so he ends feeling smart
 */
export function generateSandwichRound({
  skillRatings,
  mood = 'normal',
  nemesisFacts = [],
  length = 10,
  rng = Math.random,
} = {}) {
  const moodCfg = MOODS[mood] ?? MOODS.normal;
  const baseTiers = {
    add: clampTier((skillRatings?.add?.tier ?? 2) + moodCfg.difficultyOffset),
    sub: clampTier((skillRatings?.sub?.tier ?? 2) + moodCfg.difficultyOffset),
    mul: clampTier((skillRatings?.mul?.tier ?? 1) + moodCfg.difficultyOffset),
  };

  // Pick up to 2 Nemesis facts and place them non-adjacently in the middle zone (Q3–Q8)
  const challengeLength = Math.max(0, length - 4);
  const maxNemesis = Math.min(2, challengeLength >= 3 ? 2 : challengeLength >= 1 ? 1 : 0);
  const selectedNemesis = pickNemesisForRound(nemesisFacts, maxNemesis, rng);

  const nemesisSlotMap = new Map();
  if (selectedNemesis.length >= 1) {
    // Default slots inside indices 2..7 (non-adjacent: e.g., index 3 and index 6)
    const firstSlot = Math.min(length - 3, 3);
    nemesisSlotMap.set(firstSlot, selectedNemesis[0]);
    if (selectedNemesis.length >= 2 && firstSlot + 3 <= length - 3) {
      nemesisSlotMap.set(firstSlot + 3, selectedNemesis[1]);
    } else if (selectedNemesis.length >= 2 && firstSlot + 2 <= length - 3) {
      nemesisSlotMap.set(firstSlot + 2, selectedNemesis[1]);
    }
  }

  const usedKeys = new Set();
  const questions = [];

  for (let i = 0; i < length; i += 1) {
    if (nemesisSlotMap.has(i)) {
      const nf = nemesisSlotMap.get(i);
      const q = createQuestion({
        id: `q-${i + 1}-${nf.factKey}`,
        op: nf.op,
        a: nf.a,
        b: nf.b,
        tier: baseTiers[nf.op] ?? 2,
        phase: 'challenge',
        isNemesis: true,
        nemesisStreak: nf.fastCorrectStreak ?? 0,
      });
      usedKeys.add(q.factKey);
      questions.push(q);
      continue;
    }

    const op = OPERATIONS[i % OPERATIONS.length];
    let phase = 'challenge';
    let tier = baseTiers[op];

    if (i < 2) {
      phase = 'warmup';
      tier = clampTier(Math.min(2, baseTiers[op] - 1));
    } else if (i >= length - 2) {
      phase = 'finisher';
      tier = clampTier(Math.min(3, baseTiers[op] - 1));
    }

    const q = generateQuestion({
      id: `q-${i + 1}`,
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

/**
 * Generate a True / False Flash statement from a question.
 * Roughly 50% true, 50% plausible-but-false (never negative on subtraction/display).
 */
export function toTrueFalseStatement(question, rng = Math.random) {
  const isTrue = rng() < 0.5;
  if (isTrue) {
    return {
      ...question,
      shownAnswer: question.answer,
      isTrue: true,
      statement: `${question.display} = ${question.answer}`,
    };
  }

  // Generate a plausible kid-friendly distractor close to the real answer
  const offsets = question.op === 'mul'
    ? [-question.b, question.b, -question.a, question.a, -1, 1, -2, 2]
    : [-1, 1, -2, 2, -10, 10];

  const validOffsets = offsets.filter((delta) => delta !== 0 && question.answer + delta >= 0);
  const chosenOffset = validOffsets.length > 0 ? pickRandom(validOffsets, rng) : 1;
  const shownAnswer = question.answer + chosenOffset;

  return {
    ...question,
    shownAnswer,
    isTrue: false,
    statement: `${question.display} = ${shownAnswer}`,
  };
}
