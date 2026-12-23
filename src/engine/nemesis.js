/**
 * Pure "Nemesis" Fact Tracker.
 * - Silently logs facts missed OR answered slowly (> 5000ms).
 * - Sneaks 1–2 Nemesis facts into future rounds (non-adjacent placement handled by round builder).
 * - Clears a Nemesis fact with celebration once answered correctly & quickly 3 times in a row.
 */

import { THRESHOLDS, formatEquation, makeFactKey } from './schemas.js';

/**
 * Record an attempt against the Nemesis list.
 * Returns a NEW list (immutable) plus event flags for the UI.
 */
export function recordNemesisAttempt(nemesisFacts = [], attempt, nowIso = new Date().toISOString()) {
  const { op, a, b, correctFirstTry, responseMs } = attempt;
  const factKey = attempt.factKey ?? makeFactKey(op, a, b);
  const isSlow = responseMs > THRESHOLDS.SLOW_MS;
  const isStruggle = !correctFirstTry || isSlow;
  const isFastCorrect = Boolean(correctFirstTry) && !isSlow;

  const existingIndex = nemesisFacts.findIndex((item) => item.factKey === factKey);
  const nextList = nemesisFacts.map((item) => ({ ...item }));

  if (existingIndex === -1) {
    if (isStruggle) {
      nextList.push({
        factKey,
        op,
        a,
        b,
        display: attempt.display ?? formatEquation(op, a, b),
        misses: correctFirstTry ? 0 : 1,
        slowHits: isSlow ? 1 : 0,
        fastCorrectStreak: 0,
        lastSeenAt: nowIso,
        createdAt: nowIso,
      });
      return {
        nemesisFacts: nextList,
        status: 'added',
        defeatedFact: null,
      };
    }

    return {
      nemesisFacts: nextList,
      status: 'none',
      defeatedFact: null,
    };
  }

  const target = nextList[existingIndex];
  target.lastSeenAt = nowIso;

  if (isStruggle) {
    if (!correctFirstTry) target.misses += 1;
    if (isSlow) target.slowHits += 1;
    target.fastCorrectStreak = 0; // reset defeat progress
    return {
      nemesisFacts: nextList,
      status: 'updated',
      defeatedFact: null,
    };
  }

  if (isFastCorrect) {
    target.fastCorrectStreak += 1;
    if (target.fastCorrectStreak >= THRESHOLDS.NEMESIS_DEFEAT_STREAK) {
      nextList.splice(existingIndex, 1);
      return {
        nemesisFacts: nextList,
        status: 'defeated',
        defeatedFact: target,
      };
    }
    return {
      nemesisFacts: nextList,
      status: 'progress',
      defeatedFact: null,
    };
  }

  return {
    nemesisFacts: nextList,
    status: 'none',
    defeatedFact: null,
  };
}

/**
 * Score priority so harder / fresher Nemesis facts appear first in the Coach View and rounds.
 */
function priorityScore(fact) {
  return fact.misses * 3 + fact.slowHits * 2 - fact.fastCorrectStreak;
}

/**
 * Pick up to `maxCount` Nemesis facts to sneak into a round.
 */
export function pickNemesisForRound(nemesisFacts = [], maxCount = 2, rng = Math.random) {
  if (!nemesisFacts.length || maxCount <= 0) return [];
  const ranked = [...nemesisFacts].sort((x, y) => priorityScore(y) - priorityScore(x));
  // Slight shuffle among the top pool so the same 1 fact isn't drilled identically every time
  const pool = ranked.slice(0, Math.min(ranked.length, Math.max(4, maxCount * 2)));
  const picked = [];
  const working = [...pool];

  while (picked.length < maxCount && working.length > 0) {
    const idx = Math.floor(rng() * working.length);
    picked.push(working.splice(idx, 1)[0]);
  }

  return picked;
}

/**
 * Return Top N Nemesis facts for the Hidden Coach View.
 */
export function getTopNemesisFacts(nemesisFacts = [], limit = 3) {
  return [...nemesisFacts]
    .sort((x, y) => priorityScore(y) - priorityScore(x))
    .slice(0, limit);
}
