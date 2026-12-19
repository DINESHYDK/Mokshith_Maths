/**
 * Cloud-ready local-first profile store (localStorage).
 * Uses the pure JSON shapes from src/engine/schemas.js so it can sync directly
 * to Supabase/Firebase later without changing gameplay or engine code.
 */

import {
  calibrateFromPlacement,
  createDefaultPlayerProfile,
  createSessionLog,
  updateDailyStreak,
  updateSkillRating,
} from '../engine/index.js';

const STORAGE_KEY = 'mathspark.profile.v1';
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
    if (!raw) return createDefaultPlayerProfile();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultPlayerProfile();
    return {
      ...defaults,
      ...parsed,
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
    return createDefaultPlayerProfile();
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
  const fresh = createDefaultPlayerProfile();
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
    brainScore: calibrated.brainScore,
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
