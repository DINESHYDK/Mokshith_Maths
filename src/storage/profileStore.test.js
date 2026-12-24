import { afterEach, describe, expect, it, vi } from 'vitest';
import { WORLD_1_LEVELS, createDefaultPlayerProfile, getGullyStage, getWorldLevelStatus, getWorldStars, levelsOf, makeQuestion } from '../engine/index.js';
import {
  adoptOldMisses,
  applyLevelRoundToProfile,
  applyMatchToProfile,
  applyOnboardingToProfile,
  applyPlacementToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
  saveSettings,
  withAllLevelsOpen,
} from './profileStore.js';

describe('Sound and vibration switches', () => {
  afterEach(() => vi.unstubAllGlobals());
  const useStorage = () => {
    const kept = {};
    vi.stubGlobal('window', { localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } });
  };

  it('start on, also for a profile from before they existed', () => {
    useStorage();
    expect(loadPlayerProfile().settings).toEqual({ sound: true, haptics: true });
    const { settings, ...old } = createDefaultPlayerProfile();
    savePlayerProfile({ ...old, brainScore: 412 });
    expect(loadPlayerProfile()).toMatchObject({ brainScore: 412, settings: { sound: true, haptics: true } });
  });

  it('are remembered, change nothing else, and outlive a reset', () => {
    useStorage();
    savePlayerProfile({ ...createDefaultPlayerProfile(), brainScore: 412 });
    saveSettings({ sound: false, haptics: true });
    expect(loadPlayerProfile()).toMatchObject({ brainScore: 412, settings: { sound: false, haptics: true } });
    resetPlayerProfile();
    expect(loadPlayerProfile()).toMatchObject({ brainScore: 300, settings: { sound: false, haptics: true } });
  });
});

describe('Cloud-ready profile store updaters', () => {
  it('saves an Arcade match: streak, Brain Score, lights and misses, but never stars', () => {
    const base = createDefaultPlayerProfile('2026-12-10T10:00:00Z');
    base.streak = { ...base.streak, current: 4, longest: 4, lastPlayedDate: '2026-12-10', freezeShieldAvailable: true };
    base.brainScore = 300;
    const result = (a, b, first) => ({ skill: 14, factKey: `mul:${a}x${b}`, fact: { skill: 14, op: 'mul', a, b }, first, runs: first ? 4 : 0, responseMs: 2000 });
    const match = { id: 'ten', name: 'Ten Balls', topics: 'all', ans: 'mix', len: ['q', 10], level: 'easy' };
    // Missed 1 day, so the Freeze Shield saves the streak.
    const { profile, outcome, shieldSavedStreak } = applyMatchToProfile(base, { match, results: [result(7, 8, true), result(7, 6, false)], now: new Date('2026-12-12T12:00:00Z') });
    expect(shieldSavedStreak).toBe(true);
    expect(profile.streak.current).toBe(5);
    expect(profile.brainScore).toBe(301);
    expect(profile.totalSolved).toBe(2);
    expect(profile.tableWall).toEqual({ '7x8': 1 });
    expect(profile.worldProgress).toEqual({});
    expect(profile.levelFacts).toHaveLength(1);
    expect(profile.levelFacts[0]).toMatchObject({ skill: 14, a: 7, b: 6, misses: 1 });
    expect(profile.arcade.bests['ten|easy']).toMatchObject({ runs: 4, plays: 1 });
    expect(profile.recentSessions[0]).toMatchObject({ mode: 'match', matchName: 'Ten Balls', correctFirstTry: 1, totalQuestions: 2 });
    expect(outcome.isBest).toBe(true);
    expect(base.arcade.bests).toEqual({});
  });

  it('moves old Arcade misses into the shared list once their topic is open', () => {
    const base = createDefaultPlayerProfile();
    const old = (op, a, b, factKey) => ({ op, a, b, factKey, display: 'x', misses: 2, slowHits: 0, fastCorrectStreak: 0 });
    base.nemesisFacts = [old('add', 3, 4, 'add:3+4'), old('mul', 7, 8, 'mul:7x8')];
    const once = adoptOldMisses(base);
    expect(once.levelFacts).toMatchObject([{ factKey: 'add:3+4', skill: 1, misses: 2 }]);
    expect(once.nemesisFacts).toHaveLength(1);
    expect(adoptOldMisses(once)).toBe(once);
    const later = adoptOldMisses({ ...once, worldProgress: { unlockAll: true } });
    expect(later.nemesisFacts).toEqual([]);
    expect(later.levelFacts).toHaveLength(2);
    // Every moved miss can be asked again.
    for (const f of later.levelFacts) expect(makeQuestion({ skill: f.skill, fact: f }).answer).toBeTruthy();
  });

  it('marks placementCompleted and calibrates starting Brain Score', () => {
    const base = createDefaultPlayerProfile('2026-12-19T10:00:00Z');
    const updated = applyPlacementToProfile(base, {
      mood: 'normal',
      now: new Date('2026-12-19T10:05:00Z'),
      payload: {
        totalQuestions: 15,
        correctFirstTry: 13,
        totalDurationMs: 38000,
        maxCombo: 5,
        nemesisFacts: [],
        opStats: {},
        results: [
          { op: 'add', correctFirstTry: true, responseMs: 1600 },
          { op: 'sub', correctFirstTry: true, responseMs: 2200 },
          { op: 'mul', correctFirstTry: true, responseMs: 2400 },
        ],
      },
    });

    expect(updated.placementCompleted).toBe(true);
    expect(updated.brainScore).toBeGreaterThan(300);
    expect(updated.totalSolved).toBe(15);
    expect(updated.streak.current).toBe(1);
    expect(updated.recentSessions[0].mode).toBe('placement');
  });

  it('saves onboarding answers, never lowers Brain Score on Warm-Up, and stores level stars', () => {
    const base = createDefaultPlayerProfile('2026-12-21T10:00:00Z');
    base.brainScore = 410;

    const onboarded = applyOnboardingToProfile(base, {
      name: 'Tester',
      nickname: 'Tes',
      classLevel: 5,
      school: 'Oakridge',
      dailyMinutes: 10,
      missions: ['tables'],
      toughSpot: 'mul',
      defaultMood: 'turbo',
      sparkyVisor: 'sky',
    });
    expect(onboarded.onboardingCompleted).toBe(true);
    expect(applyOnboardingToProfile(base, { classLevel: 5, dailyMinutes: 5 }).player.name).toBe('');
    // Editing a few answers later keeps everything else.
    const edited = applyOnboardingToProfile(onboarded, { classLevel: 6, dailyMinutes: 10 });
    expect(edited.player).toMatchObject({ ...onboarded.player, classLevel: 6, dailyMinutes: 10, dailyGoalQuestions: 30 });
    expect(onboarded.player.dailyGoalQuestions).toBe(30);
    const older = applyOnboardingToProfile(onboarded, { classLevel: 9, dailyMinutes: 20 });
    expect(older.player).toMatchObject({ classLevel: 9, dailyGoalQuestions: 50 });
    expect(onboarded.player.sparkyVisor).toBe('sky');
    expect(onboarded.brainScore).toBe(410);

    const afterWarmup = applyPlacementToProfile(onboarded, {
      payload: {
        totalQuestions: 15,
        correctFirstTry: 6,
        totalDurationMs: 60000,
        results: [{ op: 'add', correctFirstTry: false, responseMs: 7000 }],
      },
    });
    expect(afterWarmup.brainScore).toBeGreaterThanOrEqual(410);
  });

  it('saves a map round without touching arcade data, old stars or lowering Brain Score', () => {
    const base = createDefaultPlayerProfile('2026-12-21T10:00:00Z');
    base.brainScore = 500;
    base.levelProgress = { 'w1-l1': { stars: 3 } };
    const results = Array.from({ length: 10 }, (_, i) => ({
      skill: 1,
      fact: { skill: 1, op: 'add', a: 1, b: i + 1 },
      correctFirstTry: i > 0,
      responseMs: 60000,
    }));
    const start = { ...base, worldProgress: { 'gully-1': { queue: ['goal'] } } };
    const { profile, outcome } = applyLevelRoundToProfile(start, { level: WORLD_1_LEVELS[0], kind: 'goal', results });

    expect(outcome).toMatchObject({ type: 'cleared', stars: 2, brainScoreDelta: 19 });
    expect(profile.brainScore).toBe(519);
    expect(profile.worldProgress['gully-1'].stars).toBe(2);
    expect(profile.levelProgress).toEqual(base.levelProgress);
    expect(profile.skillRatings).toEqual(base.skillRatings);
    expect(profile.nemesisFacts).toEqual([]);
    // Only the miss is remembered. Slow answers are not.
    expect(profile.levelFacts).toHaveLength(1);
    expect(profile.levelFacts[0]).toMatchObject({ factKey: 'add:1+1', skill: 1, misses: 1, slowHits: 0 });
    expect(profile.streak.current).toBe(1);

    // Right after a hint: not a first try, but never listed as a miss.
    const hinted = applyLevelRoundToProfile(start, {
      level: WORLD_1_LEVELS[0],
      kind: 'goal',
      results: results.map((r, i) => (i === 0 ? { ...r, hintOnly: true } : r)),
    });
    expect(hinted.profile.levelFacts).toEqual([]);
    expect(hinted.outcome.correct).toBe(9);

    const allWrong = applyLevelRoundToProfile(profile, {
      level: WORLD_1_LEVELS[1],
      kind: 'practice',
      results: results.map((r) => ({ ...r, correctFirstTry: false })),
    });
    expect(allWrong.profile.brainScore).toBe(519);
  });
});

describe('Every level open', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('cannot be switched on by a saved flag, and is never saved for a tester', () => {
    const kept = {};
    vi.stubGlobal('window', { localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } });
    savePlayerProfile({ ...createDefaultPlayerProfile(), demo: true, worldProgress: { unlockAll: true, 'gully-1': { stars: 2 } } });
    const loaded = loadPlayerProfile();
    expect(loaded.worldProgress).toEqual({ 'gully-1': { stars: 2 } });

    const last = levelsOf(10).at(-1);
    expect(getWorldLevelStatus(last, loaded.worldProgress)).toBe('locked');
    const seen = withAllLevelsOpen(loaded).worldProgress;
    expect(getWorldLevelStatus(last, seen)).toBe('current');
    expect([getWorldStars(seen), getGullyStage(seen)]).toEqual([2, 1]);
    expect(loaded.worldProgress.unlockAll).toBeUndefined();
  });
});
