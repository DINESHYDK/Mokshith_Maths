/**
 * Cloud-ready local-first profile store (localStorage).
 * Uses the pure JSON shapes from src/engine/schemas.js so it can sync directly
 * to the cloud later (docs/CLOUD_PLAN.md) without changing gameplay or engine code.
 */

import { PLAYTEST } from '../playtest/playtest.js';
import {
  DAILY_QUESTIONS,
  UNLOCK_ALL,
  calibrateFromPlacement,
  createDefaultPlayerProfile,
  createSessionLog,
  countDay,
  countWall,
  finishMatch,
  finishRound,
  lightWall,
  getRecord,
  openSkills,
  recordNemesisAttempt,
  skillOfSum,
  updateDailyStreak,
} from '../engine/index.js';

const STORAGE_KEY = PLAYTEST ? 'mathspark.playtest.v1' : 'mathspark.profile.v1';

/** Like a player who has just finished the welcome screens, with every built level open. */
export const createPlaytestProfile = () => ({
  ...createDefaultPlayerProfile(),
  onboardingCompleted: true,
  worldProgress: { ...UNLOCK_ALL },
});

const createStartingProfile = () => (PLAYTEST ? createPlaytestProfile() : createDefaultPlayerProfile());
const MAX_LEVEL_FACTS = 40;
const MAX_RECENT_SESSIONS = 30;
const MAX_MOOD_HISTORY = 30;

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** `unlockAll` counts only in playtest mode. Written into a real save, it opens nothing. */
function onlyPlayed({ unlockAll, ...played } = {}) {
  return PLAYTEST && unlockAll ? { unlockAll, ...played } : played;
}

/** What a tester sees: every level open, but none of it saved or marked as played. */
export const withAllLevelsOpen = (profile) => ({ ...profile, worldProgress: { ...profile.worldProgress, ...UNLOCK_ALL } });

/** False when this phone holds no save at all, for example after its browser data was cleared. */
export function hasStoredProfile() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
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
    return adoptOldMisses({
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
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      levelProgress: {
        ...(parsed.levelProgress ?? {}),
      },
      worldProgress: onlyPlayed(parsed.worldProgress),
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
      days: { ...(parsed.days ?? {}) },
      recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [],
      moodHistory: Array.isArray(parsed.moodHistory) ? parsed.moodHistory : [],
      arcade: { ...defaults.arcade, ...(parsed.arcade ?? {}) },
    });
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

/** Saves only his switches, so changing one half way through the welcome screens saves nothing else. */
export function saveSettings(settings) {
  savePlayerProfile({ ...loadPlayerProfile(), settings });
}

/** Everything starts again, except his sound and vibration switches. */
export function resetPlayerProfile() {
  const { settings } = loadPlayerProfile();
  return savePlayerProfile({ ...createStartingProfile(), settings, resetAt: new Date().toISOString() });
}

/**
 * Arcade misses from before the new Arcade join the one shared list once he has reached their topic.
 * The rest wait where they are.
 */
export function adoptOldMisses(profile) {
  const open = openSkills(profile.worldProgress);
  const known = new Set(profile.levelFacts.map((f) => f.factKey));
  const moved = [];
  const wait = [];
  for (const fact of profile.nemesisFacts) {
    const skill = skillOfSum(fact);
    if (skill && open.includes(skill)) {
      if (!known.has(fact.factKey)) moved.push({ ...fact, skill });
    } else wait.push(fact);
  }
  if (wait.length === profile.nemesisFacts.length) return profile;
  return { ...profile, nemesisFacts: wait, levelFacts: [...moved, ...profile.levelFacts].slice(-MAX_LEVEL_FACTS) };
}

/** Pure updater for one finished Arcade match. It never gives stars or opens worlds. */
export function applyMatchToProfile(prev, { match, results, now = new Date() }) {
  const nowIso = now.toISOString();
  const { arcade, levelFacts, outcome } = finishMatch({ arcade: prev.arcade, levelFacts: prev.levelFacts, match, name: match.name, results, nowIso });
  const { shieldSavedStreak, ...streak } = updateDailyStreak(prev.streak, getLocalDateKey(now));
  const sessionLog = {
    ...createSessionLog({
      id: `match-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
      mode: 'match',
      mood: null,
      startedAt: new Date(now.getTime() - outcome.ms).toISOString(),
      endedAt: nowIso,
      totalQuestions: results.length,
      correctFirstTry: outcome.firsts,
      totalDurationMs: outcome.ms,
      brainScoreDelta: outcome.firsts,
      maxCombo: outcome.longest,
    }),
    matchName: match.name,
    matchLevel: match.level,
    runs: outcome.runs,
  };
  return {
    profile: {
      ...prev,
      updatedAt: nowIso,
      brainScore: prev.brainScore + outcome.firsts,
      totalSolved: prev.totalSolved + results.length,
      arcade,
      days: countDay(prev.days, getLocalDateKey(now), results.map((r) => ({ skill: r.skill, right: r.first })), results.map((r) => r.responseMs)),
      levelFacts,
      tableWall: lightWall(prev.tableWall, results.map((r) => ({ fact: r.fact, correctFirstTry: r.first }))),
      streak: { ...prev.streak, ...streak },
      recentSessions: [sessionLog, ...(prev.recentSessions ?? [])].slice(0, MAX_RECENT_SESSIONS),
    },
    outcome,
    shieldSavedStreak,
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
  const dailyGoalQuestions =
    DAILY_QUESTIONS[dailyMinutes] ?? Math.max(10, Math.round(dailyMinutes * 3));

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
      name: (playerAnswers.name ?? was.name ?? '').trim(),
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
      days: countDay(prev.days, getLocalDateKey(now), unscored ? [] : results.filter((r) => !r.hintOnly).map((r) => ({ skill: r.skill, right: r.correctFirstTry })), results.map((r) => r.responseMs)),
      levelFacts: levelFacts.slice(-MAX_LEVEL_FACTS),
      tableWall,
      streak: { ...prev.streak, ...streak },
      recentSessions: [sessionLog, ...(prev.recentSessions ?? [])].slice(0, MAX_RECENT_SESSIONS),
    },
    outcome: { ...outcome, brainScoreDelta, newLights: level.world > 1 ? countWall(tableWall) - countWall(prev.tableWall) : 0, defeated: defeated.map((f) => f.display) },
    shieldSavedStreak,
  };
}
