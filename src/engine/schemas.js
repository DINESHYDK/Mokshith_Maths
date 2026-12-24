/**
 * Cloud-ready JSON data shapes, constants, and fact-key helpers.
 * Pure module — zero UI or browser dependencies.
 */

/** Classes above 8 share one choice on the class dial. */
export const OLDER_CLASS = 9;
export const classLabel = (level) => (level >= OLDER_CLASS ? '8+' : String(level));

/** Questions a day for each daily time on the dial. */
export const DAILY_QUESTIONS = { 5: 20, 10: 30, 15: 40, 20: 50 };

export const OPERATIONS = ['add', 'sub', 'mul'];

export const OPERATION_SYMBOLS = {
  add: '+',
  sub: '-',
  mul: '×',
};

export const MOODS = {
  chill: {
    id: 'chill',
    label: 'Chill',
    difficultyOffset: -1,
    timerEnabled: false,
    scoreMultiplier: 1,
    comboBonus: false,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    difficultyOffset: 0,
    timerEnabled: true,
    scoreMultiplier: 1,
    comboBonus: true,
  },
  turbo: {
    id: 'turbo',
    label: 'Turbo',
    difficultyOffset: 1,
    timerEnabled: true,
    scoreMultiplier: 1.25,
    comboBonus: true,
  },
};

export const THRESHOLDS = {
  INSTANT_MS: 2500,          // < 2.5s counts as instant reflex
  SLOW_MS: 5000,             // > 5s triggers Nemesis tracking (finger-counting signal)
  NEMESIS_DEFEAT_STREAK: 3,  // 3 fast, correct answers in a row defeats a Nemesis fact
  MIN_TIER: 1,
  MAX_TIER: 6,
  STARTING_BRAIN_SCORE: 300,
  TARGET_ACCURACY_LOW: 0.8,  // 80–85% sweet spot
  TARGET_ACCURACY_HIGH: 0.85,
  PLACEMENT_MIN_QUESTIONS: 15,
  PLACEMENT_MAX_QUESTIONS: 20,
  FREEZE_SHIELD_DAYS: 1,     // Automatic 1-day Freeze Shield
};

/**
 * Canonical fact key (e.g., "mul:8x7", "sub:14-6", "add:9+7").
 */
export function makeFactKey(op, a, b) {
  const symbol = OPERATION_SYMBOLS[op] || op;
  return `${op}:${a}${symbol}${b}`;
}

/**
 * Human-readable display equation string (e.g., "8 × 7").
 */
export function formatEquation(op, a, b) {
  const symbol = OPERATION_SYMBOLS[op] || op;
  return `${a} ${symbol} ${b}`;
}

/**
 * Compute exact numeric answer. Throws if subtraction would go negative.
 */
export function computeAnswer(op, a, b) {
  switch (op) {
    case 'add':
      return a + b;
    case 'sub':
      if (a < b) {
        throw new Error(`Negative subtraction is disallowed for this level: ${a} - ${b}`);
      }
      return a - b;
    case 'mul':
      return a * b;
    default:
      throw new Error(`Unsupported operation: ${op}`);
  }
}

/**
 * Cloud-ready default player profile (pure JSON object).
 */
export function createDefaultPlayerProfile(nowIso = new Date().toISOString()) {
  return {
    schemaVersion: 2,
    createdAt: nowIso,
    updatedAt: nowIso,
    resetAt: '', // when a grown-up last started the game again, see mergeProfiles.js
    onboardingCompleted: false,
    player: {
      name: '',
      nickname: '',
      classLevel: 5,
      school: '',
      dailyMinutes: 5,
      dailyGoalQuestions: 20,
      missions: ['faster'], // 'faster' | 'tables' | 'accuracy' | 'fun'
      toughSpot: 'none',    // 'add' | 'sub' | 'mul' | 'none'
      defaultMood: 'normal',
      sparkyVisor: 'lime',  // 'lime' | 'sky' | 'peach'
    },
    settings: { sound: true, haptics: true }, // his switches on the Gully tab
    levelProgress: {}, // stars from the retired Spark Island map, kept as history
    worldProgress: {}, // { 'gully-1': { stars, queue, goalMisses, missed, paceMs, ... } }
    tableWall: {},     // Table Wall lights: { '3x7': 2 }, see world2.js
    levelFacts: [],    // facts missed on the world map, each tagged with its skill
    brainScore: THRESHOLDS.STARTING_BRAIN_SCORE,
    totalSolved: 0,
    placementCompleted: false,
    skillRatings: {
      add: { rating: 300, tier: 2, recentAttempts: [] },
      sub: { rating: 280, tier: 2, recentAttempts: [] },
      mul: { rating: 260, tier: 1, recentAttempts: [] },
    },
    nemesisFacts: [],
    arcade: {
      bests: {},   // { 'ten|medium': { name, runs, ms, longest, plays, log, at } }, see arcade.js
      saved: [],   // his own matches
      last: null,  // the last setup in My Match
      level: 'medium',
      topics: {},  // { 14: { n, right, ms } } by skill number
      kinds: {},   // right first tries so far for a missed kind of question
    },
    helloSeen: '',        // last hello card, '2026-01-10:morning', see greetings.js
    streakCheerSeen: '',  // last streak cheer, '2026-01-10:3'
    streak: {
      current: 0,
      longest: 0,
      lastPlayedDate: null, // YYYY-MM-DD
      freezeShieldAvailable: true,
      freezeUsedDate: null,
    },
    personalBests: {
      quick10Ms: null,
      blitzScore: 0,
      trueFalseScore: 0,
      bestCombo: 0,
    },
    recentSessions: [],
    days: {}, // totals for each day, see days.js
    moodHistory: [],
  };
}

/**
 * Cloud-ready session log record.
 */
export function createSessionLog({
  id,
  mode,
  mood = 'normal',
  startedAt,
  endedAt,
  totalQuestions,
  correctFirstTry,
  totalDurationMs,
  brainScoreDelta,
  maxCombo = 0,
  opStats = {},
  nemesisDefeatedKeys = [],
}) {
  return {
    id,
    mode,
    mood,
    startedAt,
    endedAt,
    totalQuestions,
    correctFirstTry,
    accuracy: totalQuestions > 0 ? Number((correctFirstTry / totalQuestions).toFixed(3)) : 0,
    totalDurationMs,
    avgMs: totalQuestions > 0 ? Math.round(totalDurationMs / totalQuestions) : 0,
    brainScoreDelta,
    maxCombo,
    opStats,
    nemesisDefeatedKeys,
  };
}
