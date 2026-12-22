import { describe, expect, it } from 'vitest';
import {
  buildMentalHint,
  calcLevelStars,
  calibrateFromPlacement,
  calculateScoreDelta,
  computeAnswer,
  createDefaultPlayerProfile,
  createQuestion,
  createSessionLog,
  evaluateInstantMatch,
  generateLevelRound,
  generatePlacementWarmup,
  generateQuestion,
  generateSandwichRound,
  getLevelStatus,
  getTopNemesisFacts,
  pickMicroWin,
  recordNemesisAttempt,
  toTrueFalseStatement,
  updateDailyStreak,
  updateSkillRating,
  WORLD_1_LEVELS,
} from './index.js';

// Simple deterministic PRNG for repeatable tests
function makeSeededRng(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

describe('Non-negative subtraction & question generation', () => {
  it('never generates negative subtraction across 600 questions and all tiers', () => {
    const rng = makeSeededRng(123);
    for (let tier = 1; tier <= 6; tier += 1) {
      for (let i = 0; i < 100; i += 1) {
        const q = generateQuestion({ op: 'sub', tier, rng });
        expect(q.a).toBeGreaterThanOrEqual(q.b);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBe(q.a - q.b);
      }
    }
  });

  it('auto-swaps operands in createQuestion when a < b for subtraction', () => {
    const q = createQuestion({ op: 'sub', a: 4, b: 12 });
    expect(q.a).toBe(12);
    expect(q.b).toBe(4);
    expect(q.answer).toBe(8);
  });

  it('throws in computeAnswer if raw subtraction would be negative', () => {
    expect(() => computeAnswer('sub', 3, 9)).toThrow(/Negative subtraction/);
  });

  it('keeps True/False Flash shown answers non-negative', () => {
    const rng = makeSeededRng(99);
    for (let i = 0; i < 200; i += 1) {
      const q = generateQuestion({ op: 'sub', tier: 1, rng });
      const stmt = toTrueFalseStatement(q, rng);
      expect(stmt.shownAnswer).toBeGreaterThanOrEqual(0);
      if (stmt.isTrue) {
        expect(stmt.shownAnswer).toBe(q.answer);
      } else {
        expect(stmt.shownAnswer).not.toBe(q.answer);
      }
    }
  });
});

describe('Sandwich Pacing round builder', () => {
  it('builds a 10-question round with warmup (1-2), challenge (3-8), finisher (9-10)', () => {
    const profile = createDefaultPlayerProfile('2026-12-19T12:00:00Z');
    profile.skillRatings.add.tier = 4;
    profile.skillRatings.sub.tier = 4;
    profile.skillRatings.mul.tier = 4;

    const round = generateSandwichRound({
      skillRatings: profile.skillRatings,
      mood: 'normal',
      rng: makeSeededRng(7),
    });

    expect(round).toHaveLength(10);
    expect(round[0].phase).toBe('warmup');
    expect(round[1].phase).toBe('warmup');
    for (let i = 2; i <= 7; i += 1) {
      expect(round[i].phase).toBe('challenge');
    }
    expect(round[8].phase).toBe('finisher');
    expect(round[9].phase).toBe('finisher');
    expect(round[0].tier).toBeLessThanOrEqual(2);
    expect(round[9].tier).toBeLessThanOrEqual(3);
  });

  it('sneaks up to 2 non-adjacent Nemesis facts into the challenge zone', () => {
    const nemesisFacts = [
      { factKey: 'mul:8×7', op: 'mul', a: 8, b: 7, display: '8 × 7', misses: 2, slowHits: 1, fastCorrectStreak: 0 },
      { factKey: 'sub:14-6', op: 'sub', a: 14, b: 6, display: '14 - 6', misses: 1, slowHits: 2, fastCorrectStreak: 0 },
      { factKey: 'add:9+7', op: 'add', a: 9, b: 7, display: '9 + 7', misses: 1, slowHits: 0, fastCorrectStreak: 0 },
    ];

    const round = generateSandwichRound({
      mood: 'normal',
      nemesisFacts,
      rng: makeSeededRng(55),
    });

    const nemesisIndices = round
      .map((q, idx) => (q.isNemesis ? idx : -1))
      .filter((idx) => idx !== -1);

    expect(nemesisIndices.length).toBe(2);
    expect(nemesisIndices[0]).toBeGreaterThanOrEqual(2);
    expect(nemesisIndices[1]).toBeLessThanOrEqual(7);
    expect(nemesisIndices[1] - nemesisIndices[0]).toBeGreaterThan(1);
  });
});

describe('Nemesis fact tracker', () => {
  it('logs misses and slow answers (>5s), then defeats after 3 fast correct in a row', () => {
    let list = [];
    // Miss triggers add
    let res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: false, responseMs: 3200 });
    expect(res.status).toBe('added');
    list = res.nemesisFacts;
    expect(list).toHaveLength(1);

    // 2 fast correct answers progress streak
    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 2100 });
    expect(res.status).toBe('progress');
    list = res.nemesisFacts;
    expect(list[0].fastCorrectStreak).toBe(1);

    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 1900 });
    expect(res.status).toBe('progress');
    list = res.nemesisFacts;
    expect(list[0].fastCorrectStreak).toBe(2);

    // Slow hit (>5s) resets defeat streak
    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 5600 });
    expect(res.status).toBe('updated');
    list = res.nemesisFacts;
    expect(list[0].fastCorrectStreak).toBe(0);

    // 3 fast correct in a row defeats and removes it
    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 2000 });
    list = res.nemesisFacts;
    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 1800 });
    list = res.nemesisFacts;
    res = recordNemesisAttempt(list, { op: 'mul', a: 8, b: 7, correctFirstTry: true, responseMs: 1500 });
    expect(res.status).toBe('defeated');
    expect(res.defeatedFact.display).toBe('8 × 7');
    expect(res.nemesisFacts).toHaveLength(0);
  });

  it('returns Top 3 prioritized facts for Coach View', () => {
    const facts = [
      { factKey: 'a', misses: 0, slowHits: 1, fastCorrectStreak: 0 },
      { factKey: 'b', misses: 3, slowHits: 2, fastCorrectStreak: 0 },
      { factKey: 'c', misses: 1, slowHits: 1, fastCorrectStreak: 0 },
      { factKey: 'd', misses: 2, slowHits: 0, fastCorrectStreak: 0 },
    ];
    const top = getTopNemesisFacts(facts, 3);
    expect(top.map((f) => f.factKey)).toEqual(['b', 'd', 'c']);
  });
});

describe('Placement warm-up & adaptive calibration', () => {
  it('starts disguised placement with friendly openers (4+3, 10-4, 2×5)', () => {
    const warmup = generatePlacementWarmup(15, makeSeededRng(11));
    expect(warmup).toHaveLength(15);
    expect(warmup[0].display).toBe('4 + 3');
    expect(warmup[1].display).toBe('10 - 4');
    expect(warmup[2].display).toBe('2 × 5');
  });

  it('calibrates higher Brain Score for fast accurate learners', () => {
    const fastStrong = [
      { op: 'add', correctFirstTry: true, responseMs: 1400 },
      { op: 'sub', correctFirstTry: true, responseMs: 1800 },
      { op: 'mul', correctFirstTry: true, responseMs: 1900 },
    ];
    const gentleLearner = [
      { op: 'add', correctFirstTry: true, responseMs: 5800 },
      { op: 'sub', correctFirstTry: false, responseMs: 6500 },
      { op: 'mul', correctFirstTry: false, responseMs: 7000 },
    ];

    const strongCal = calibrateFromPlacement(fastStrong);
    const gentleCal = calibrateFromPlacement(gentleLearner);

    expect(strongCal.placementCompleted).toBe(true);
    expect(strongCal.brainScore).toBeGreaterThan(gentleCal.brainScore);
    expect(strongCal.skillRatings.mul.tier).toBeGreaterThan(gentleCal.skillRatings.mul.tier);
  });

  it('steps tier up after sustained fast accuracy (>85%) and gently down below 70%', () => {
    let state = { rating: 300, tier: 2, recentAttempts: [] };
    for (let i = 0; i < 6; i += 1) {
      state = updateSkillRating(state, { correctFirstTry: true, responseMs: 1800 });
    }
    expect(state.tier).toBeGreaterThan(2);

    let struggling = { rating: 350, tier: 3, recentAttempts: [] };
    for (let i = 0; i < 6; i += 1) {
      struggling = updateSkillRating(struggling, { correctFirstTry: false, responseMs: 6000 });
    }
    expect(struggling.tier).toBeLessThan(3);
  });

  it('rewards Nemesis defeat and Turbo multiplier in Brain Score delta', () => {
    const normalDelta = calculateScoreDelta({ correctFirstTry: true, responseMs: 2000, mood: 'normal', combo: 1 });
    const turboNemesis = calculateScoreDelta({
      correctFirstTry: true,
      responseMs: 1800,
      mood: 'turbo',
      combo: 4,
      isNemesis: true,
      nemesisDefeated: true,
    });
    expect(turboNemesis).toBeGreaterThan(normalDelta);
    expect(calculateScoreDelta({ correctFirstTry: false, responseMs: 3000 })).toBe(-1);
  });
});

describe('Hints, Instant-Match, Streak Freeze Shield & Cloud Schemas', () => {
  it('generates intuitive mental-math hints', () => {
    expect(buildMentalHint('mul', 8, 7, 56)).toBe('7 × 7 = 49, plus 7 = 56.');
    expect(buildMentalHint('sub', 14, 6, 8)).toBe('14 - 4 = 10, minus 2 = 8.');
    expect(buildMentalHint('add', 9, 7, 16)).toBe('9 + 1 = 10, plus 6 = 16.');
  });

  it('evaluates Instant-Match input accurately', () => {
    expect(evaluateInstantMatch('', 56)).toBe('empty');
    expect(evaluateInstantMatch('5', 56)).toBe('partial');
    expect(evaluateInstantMatch('56', 56)).toBe('match');
    expect(evaluateInstantMatch('57', 56)).toBe('mismatch');
    expect(evaluateInstantMatch('4', 56)).toBe('mismatch');
  });

  it('protects daily streak with 1-day Freeze Shield', () => {
    let streak = updateDailyStreak(null, '2026-12-10');
    expect(streak.current).toBe(1);

    streak = updateDailyStreak(streak, '2026-12-11');
    expect(streak.current).toBe(2);
    expect(streak.shieldSavedStreak).toBe(false);

    // Missed 2026-12-12 -> Freeze Shield saves streak on 2026-12-13!
    streak = updateDailyStreak(streak, '2026-12-13');
    expect(streak.current).toBe(3);
    expect(streak.shieldSavedStreak).toBe(true);
    expect(streak.freezeShieldAvailable).toBe(false);

    // Missing 2 days wipes gently back to 1
    streak = updateDailyStreak(streak, '2026-12-16');
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(3);
  });

  it('produces JSON-serializable cloud-ready profiles, sessions, and micro-wins', () => {
    const profile = createDefaultPlayerProfile('2026-12-19T12:00:00Z');
    const roundTripped = JSON.parse(JSON.stringify(profile));
    expect(roundTripped.brainScore).toBe(300);
    expect(roundTripped.skillRatings.add).toBeDefined();

    const session = createSessionLog({
      id: 'sess-1',
      mode: 'quick-10',
      mood: 'normal',
      startedAt: '2026-12-19T12:00:00Z',
      endedAt: '2026-12-19T12:00:45Z',
      totalQuestions: 10,
      correctFirstTry: 9,
      totalDurationMs: 45000,
      brainScoreDelta: 42,
      maxCombo: 6,
    });
    expect(session.accuracy).toBe(0.9);
    expect(session.avgMs).toBe(4500);

    expect(pickMicroWin({ totalDurationMs: 30000, previousBestMs: 32500 })).toBe(
      '2.5s faster than your best!'
    );
    expect(pickMicroWin({ nemesisDefeatedCount: 1 })).toBe('NEMESIS DEFEATED!');
  });
});

describe('Spark Island Level Map engine', () => {
  it('calculates stars and unlocks levels sequentially', () => {
    expect(calcLevelStars(0.95)).toBe(3);
    expect(calcLevelStars(0.75)).toBe(2);
    expect(calcLevelStars(0.4)).toBe(1);

    expect(getLevelStatus(WORLD_1_LEVELS[0], {})).toBe('current');
    expect(getLevelStatus(WORLD_1_LEVELS[1], {})).toBe('locked');

    const progress = { 'w1-l1': { stars: 2 } };
    expect(getLevelStatus(WORLD_1_LEVELS[0], progress)).toBe('completed');
    expect(getLevelStatus(WORLD_1_LEVELS[1], progress)).toBe('current');
    expect(getLevelStatus(WORLD_1_LEVELS[2], progress)).toBe('locked');
  });

  it('generates valid non-negative level rounds for all 12 Spark Island levels', () => {
    const rng = makeSeededRng(777);
    const skills = createDefaultPlayerProfile().skillRatings;
    for (const lvl of WORLD_1_LEVELS) {
      const qs = generateLevelRound({ level: lvl, skillRatings: skills, missions: ['tables'], rng });
      expect(qs).toHaveLength(lvl.count);
      for (const q of qs) {
        if (q.op === 'sub') expect(q.a).toBeGreaterThanOrEqual(q.b);
        expect(q.answer).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
