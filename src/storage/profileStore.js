/**
 * Cloud-ready local-first profile store (localStorage).
 * Uses the pure JSON shapes from src/engine/schemas.js so it can sync directly
 * to Supabase/Firebase later without changing gameplay or engine code.
 */

import { PLAYTEST } from '../playtest/playtest.js';
import {
  UNLOCK_ALL,
  calibrateFromPlacement,
  createDefaultPlayerProfile,
  createSessionLog,
  countWall,
  finishRound,
  lightWall,
  getRecord,
  recordNemesisAttempt,
  updateDailyStreak,
  updateSkillRating,
} from '../engine/index.js';

const STORAGE_KEY = PLAYTEST ? 'mathspark.playtest.v1' : 'mathspark.profile.v1';

/** Like a player who has just finished the welcome screens, with every built level open. */
export const createPlaytestProfile = () => ({
  ...createDefaultPlayerProfile(),
  onboardingCompleted: true,
  worldProgress: { ...UNLOCK_ALL },
});

const createStartingProfile = () => (PLAYTEST ? createPlaytestProfile() : createDefaultPlayerProfile());
const MAX_RECENT_SESSIONS = 30;
const MAX_MOOD_HISTORY = 30;

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadPlayerProfile() {
  if (typeof window === 'undefined') {
    return createDefaultPlayerProfile();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStartingProfile();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultPlayerProfile();
    return {
      ...defaults,
      ...parsed,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      player: {
        ...defaults.player,
        ...(parsed.player ?? {}),
        missions: Array.isArray(parsed.player?.missions)
          ? parsed.player.missions
          : defaults.player.missions,
      },
      levelProgress: {
        ...(parsed.levelProgress ?? {}),
      },
      worldProgress: {
        ...(parsed.worldProgress ?? {}),
      },
      tableWall: {
        ...(parsed.tableWall ?? {}),
      },
      levelFacts: Array.isArray(parsed.levelFacts) ? parsed.levelFacts : [],
      skillRatings: {
        ...defaults.skillRatings,
        ...(parsed.skillRatings ?? {}),
      },
      streak: {
        ...defaults.streak,
        ...(parsed.streak ?? {}),
      },
      personalBests: {
        ...defaults.personalBests,
        ...(parsed.personalBests ?? {}),
      },
      nemesisFacts: Array.isArray(parsed.nemesisFacts) ? parsed.nemesisFacts : [],
      recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [],
      moodHistory: Array.isArray(parsed.moodHistory) ? parsed.moodHistory : [],
    };
  } catch {
    return createStartingProfile();
  }
}

export function savePlayerProfile(profile) {
  if (typeof window === 'undefined') return profile;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return profile;
}

export function resetPlayerProfile() {
  const fresh = createStartingProfile();
  return savePlayerProfile(fresh);
}

/**
 * Pure updater that applies a completed session payload to a player profile.
 */
export function applyRoundToProfile(prev, { mode, mood, payload, now = new Date() }) {
  const nowIso = now.toISOString();
  const todayKey = getLocalDateKey(now);

  // Update hidden per-operation ratings
  const nextSkills = { ...prev.skillRatings };
  for (const r of payload.results ?? []) {
    if (nextSkills[r.op]) {
      nextSkills[r.op] = updateSkillRating(nextSkills[r.op], {
        correctFirstTry: r.correctFirstTry,
        responseMs: r.responseMs,
      });
    }
  }

  // Update daily streak with automatic 1-day Freeze Shield
  const nextStreak = updateDailyStreak(prev.streak, todayKey);

  // Personal bests per mode
  const nextBests = { ...prev.personalBests };
  let isNewBest = false;

  if (mode === 'quick-10' && payload.totalDurationMs > 0) {
    if (nextBests.quick10Ms === null || payload.totalDurationMs < nextBests.quick10Ms) {
      isNewBest = nextBests.quick10Ms !== null;
      nextBests.quick10Ms = payload.totalDurationMs;
    }
  } else if (mode === 'blitz' && typeof payload.score === 'number') {
    if (payload.score > (nextBests.blitzScore ?? 0)) {
      isNewBest = (nextBests.blitzScore ?? 0) > 0;
      nextBests.blitzScore = payload.score;
    }
  } else if (mode === 'true-false' && typeof payload.score === 'number') {
    if (payload.score > (nextBests.trueFalseScore ?? 0)) {
      isNewBest = (nextBests.trueFalseScore ?? 0) > 0;
      nextBests.trueFalseScore = payload.score;
    }
  }

  nextBests.bestCombo = Math.max(nextBests.bestCombo ?? 0, payload.maxCombo ?? 0);

  const sessionLog = createSessionLog({
    id: `sess-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
    mode,
    mood,
    startedAt: new Date(now.getTime() - (payload.totalDurationMs ?? 0)).toISOString(),
    endedAt: nowIso,
    totalQuestions: payload.totalQuestions ?? 0,
    correctFirstTry: payload.correctFirstTry ?? 0,
    totalDurationMs: payload.totalDurationMs ?? 0,
    brainScoreDelta: payload.brainScoreDelta ?? 0,
    maxCombo: payload.maxCombo ?? 0,
    opStats: payload.opStats ?? {},
    nemesisDefeatedKeys: payload.nemesisDefeatedKeys ?? [],
  });

  const nextProfile = {
    ...prev,
    updatedAt: nowIso,
    brainScore: payload.brainScore ?? prev.brainScore,
    totalSolved: prev.totalSolved + (payload.totalQuestions ?? 0),
    skillRatings: nextSkills,
    nemesisFacts: payload.nemesisFacts ?? prev.nemesisFacts,
    streak: {
      current: nextStreak.current,
      longest: nextStreak.longest,
      lastPlayedDate: nextStreak.lastPlayedDate,
      freezeShieldAvailable: nextStreak.freezeShieldAvailable,
      freezeUsedDate: nextStreak.freezeUsedDate,
    },
    personalBests: nextBests,
    recentSessions: [sessionLog, ...(prev.recentSessions ?? [])].slice(0, MAX_RECENT_SESSIONS),
    moodHistory: [{ date: todayKey, mood, mode, at: nowIso }, ...(prev.moodHistory ?? [])].slice(
      0,
      MAX_MOOD_HISTORY
    ),
  };

  return {
    profile: nextProfile,
    isNewBest,
    shieldSavedStreak: nextStreak.shieldSavedStreak,
  };
}

/**
 * Pure updater for completing the Disguised First-Day Placement Warm-Up.
 */
export function applyPlacementToProfile(prev, { payload, mood = 'normal', now = new Date() }) {
  const nowIso = now.toISOString();
  const todayKey = getLocalDateKey(now);
  const calibrated = calibrateFromPlacement(payload.results ?? []);
  const nextStreak = updateDailyStreak(prev.streak, todayKey);

  const sessionLog = createSessionLog({
    id: `place-${now.getTime()}`,
    mode: 'placement',
    mood,
    startedAt: new Date(now.getTime() - (payload.totalDurationMs ?? 0)).toISOString(),
    endedAt: nowIso,
    totalQuestions: payload.totalQuestions ?? 0,
    correctFirstTry: payload.correctFirstTry ?? 0,
    totalDurationMs: payload.totalDurationMs ?? 0,
    brainScoreDelta: calibrated.brainScore - prev.brainScore,
    maxCombo: payload.maxCombo ?? 0,
    opStats: payload.opStats ?? {},
    nemesisDefeatedKeys: [],
  });

  return {
    ...prev,
    updatedAt: nowIso,
    // Never overwrite earned Brain Score downward if Warm-Up runs after other rounds
    brainScore: Math.max(prev.brainScore ?? 0, calibrated.brainScore),
    totalSolved: prev.totalSolved + (payload.totalQuestions ?? 0),
    placementCompleted: true,
    skillRatings: calibrated.skillRatings,
    nemesisFacts: payload.nemesisFacts ?? prev.nemesisFacts,
    streak: {
      current: nextStreak.current,
      longest: nextStreak.longest,
      lastPlayedDate: nextStreak.lastPlayedDate,
      freezeShieldAvailable: nextStreak.freezeShieldAvailable,
      freezeUsedDate: nextStreak.freezeUsedDate,
    },
    personalBests: {
      ...prev.personalBests,
      bestCombo: Math.max(prev.personalBests.bestCombo ?? 0, payload.maxCombo ?? 0),
    },
    recentSessions: [sessionLog, ...(prev.recentSessions ?? [])].slice(0, MAX_RECENT_SESSIONS),
    moodHistory: [{ date: todayKey, mood, mode: 'placement', at: nowIso }, ...(prev.moodHistory ?? [])].slice(
      0,
      MAX_MOOD_HISTORY
    ),
  };
}

/**
 * Pure updater for completing the 6-step "Meet Gully" onboarding flow.
 * Sets starting tiers gently based on Class level and Tough Spot while preserving prior scores.
 */
export function applyOnboardingToProfile(prev, playerAnswers, now = new Date()) {
  const nowIso = now.toISOString();
  const classLevel = Number(playerAnswers.classLevel) || 5;
  const baseTier = classLevel <= 3 ? 1 : classLevel === 4 ? 2 : classLevel === 5 ? 2 : 3;
  const was = prev.player ?? {};
  const tough = playerAnswers.toughSpot ?? was.toughSpot ?? 'none';

  const dailyMinutes = Number(playerAnswers.dailyMinutes) || 5;
  const DAILY_GOAL_MAP = { 2: 10, 5: 20, 8: 25, 10: 30, 15: 40 };
  const dailyGoalQuestions =
    DAILY_GOAL_MAP[dailyMinutes] ?? Math.max(10, Math.round(dailyMinutes * 3));

  const nextSkills = { ...prev.skillRatings };
  if (!prev.placementCompleted) {
    for (const op of ['add', 'sub', 'mul']) {
      const tier = op === tough ? Math.max(1, baseTier - 1) : baseTier;
      nextSkills[op] = {
        ...nextSkills[op],
        tier: op === 'mul' && classLevel <= 5 ? Math.max(1, Math.min(tier, 2)) : tier,
      };
    }
  }

  return {
    ...prev,
    updatedAt: nowIso,
    onboardingCompleted: true,
    player: {
      ...prev.player,
      name: (playerAnswers.name ?? was.name ?? '').trim() || 'Mokshith',
      nickname: (playerAnswers.nickname ?? was.nickname ?? '').trim(),
      classLevel,
      school: (playerAnswers.school ?? was.school ?? '').trim(),
      dailyMinutes,
      dailyGoalQuestions,
      missions:
        Array.isArray(playerAnswers.missions) && playerAnswers.missions.length > 0
          ? playerAnswers.missions
          : was.missions ?? ['faster'],
      toughSpot: tough,
      defaultMood: playerAnswers.defaultMood ?? was.defaultMood ?? 'normal',
      sparkyVisor: playerAnswers.sparkyVisor ?? was.sparkyVisor ?? 'lime',
    },
    skillRatings: nextSkills,
  };
}

const MAX_LEVEL_FACTS = 40;

/**
 * Pure updater for one finished round on the world map.
 * Map rounds are untimed: they never change arcade difficulty (skillRatings), never
 * record slow answers, and never lower Brain Score.
 */
export function applyLevelRoundToProfile(prev, { level, kind, extra, results, beatClock, bossRun, now = new Date() }) {
  const nowIso = now.toISOString();
  const { record, outcome } = finishRound({
    level,
    record: getRecord(prev.worldProgress, level.id),
    kind,
    extra,
    results,
    beatClock,
    bossRun,
  });
  record.lastPlayedAt = nowIso;

  const unscored = kind === 'learn' || kind === 'reteach';
  const brainScoreDelta = (unscored ? 0 : outcome.type === 'extra' ? 0 : results.filter((r) => r.correctFirstTry).length) + outcome.newStars * 5;

  // Facts he missed on the map are kept apart from arcade Nemesis facts.
  let levelFacts = prev.levelFacts ?? [];
  const opStats = {};
  const defeated = [];
  for (const r of results) {
    if (r.fact.op) {
      const stat = opStats[r.fact.op] ?? { total: 0, correct: 0, totalMs: 0 };
      opStats[r.fact.op] = {
        total: stat.total + 1,
        correct: stat.correct + Number(r.correctFirstTry),
        totalMs: stat.totalMs + r.responseMs,
      };
    } else if (!r.fact.v) continue; // place value questions have no operation
    if (r.hintOnly) continue; // right after a hint: not a first try, but not a miss either
    const change = recordNemesisAttempt(levelFacts, { ...r.fact, factKey: r.fact.v ? r.factKey : undefined, correctFirstTry: r.correctFirstTry, responseMs: 0 }, nowIso);
    levelFacts = change.nemesisFacts.map((f) => (f.skill ? f : { ...r.fact, ...f, skill: r.skill }));
    if (change.status === 'defeated') defeated.push(change.defeatedFact);
  }

  const { shieldSavedStreak, ...streak } = updateDailyStreak(prev.streak, getLocalDateKey(now));
  const tableWall = lightWall(prev.tableWall, results);
  const totalDurationMs = results.reduce((sum, r) => sum + r.responseMs, 0);
  const sessionLog = {
    ...createSessionLog({
      id: `level-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
      mode: 'level',
      mood: null,
      startedAt: new Date(now.getTime() - totalDurationMs).toISOString(),
      endedAt: nowIso,
      totalQuestions: results.length,
      correctFirstTry: results.filter((r) => r.correctFirstTry).length,
      totalDurationMs,
      brainScoreDelta,
      opStats,
      nemesisDefeatedKeys: defeated.map((f) => f.factKey),
    }),
    levelId: level.id,
    levelNum: level.num,
    levelWorld: level.world,
    round: kind,
  };

  return {
    profile: {
      ...prev,
      updatedAt: nowIso,
      brainScore: prev.brainScore + brainScoreDelta,
      totalSolved: prev.totalSolved + results.length,
      worldProgress: { ...(prev.worldProgress ?? {}), [level.id]: record },
      levelFacts: levelFacts.slice(-MAX_LEVEL_FACTS),
      tableWall,
      streak: { ...prev.streak, ...streak },
      recentSessions: [sessionLog, ...(prev.recentSessions ?? [])].slice(0, MAX_RECENT_SESSIONS),
    },
    outcome: { ...outcome, brainScoreDelta, newLights: level.world > 1 ? countWall(tableWall) - countWall(prev.tableWall) : 0, defeated: defeated.map((f) => f.display) },
    shieldSavedStreak,
  };
}
