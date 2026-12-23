import { describe, expect, it } from 'vitest';
import { WORLD_1_LEVELS, createDefaultPlayerProfile } from '../engine/index.js';
import {
  applyLevelRoundToProfile,
  applyOnboardingToProfile,
  applyPlacementToProfile,
  applyRoundToProfile,
} from './profileStore.js';

describe('Cloud-ready profile store updaters', () => {
  it('updates Brain Score, personal best, session log, mood history, and Freeze Shield streak', () => {
    const base = createDefaultPlayerProfile('2026-12-10T10:00:00Z');
    base.streak = {
      current: 4,
      longest: 4,
      lastPlayedDate: '2026-12-10',
      freezeShieldAvailable: true,
      freezeUsedDate: null,
    };
    base.personalBests.quick10Ms = 42000;

    // Missed 1 day (2026-12-11) and played 2026-12-12 -> Freeze Shield saves streak!
    const { profile, isNewBest, shieldSavedStreak } = applyRoundToProfile(base, {
      mode: 'quick-10',
      mood: 'turbo',
      now: new Date('2026-12-12T12:00:00Z'),
      payload: {
        totalQuestions: 10,
        correctFirstTry: 9,
        totalDurationMs: 36500,
        brainScore: 342,
        brainScoreDelta: 42,
        maxCombo: 6,
        opStats: {
          add: { total: 4, correct: 4, totalMs: 7000 },
          sub: { total: 3, correct: 3, totalMs: 8500 },
          mul: { total: 3, correct: 2, totalMs: 11000 },
        },
        nemesisFacts: [],
        nemesisDefeatedKeys: [],
        results: [
          { op: 'add', correctFirstTry: true, responseMs: 1700 },
          { op: 'mul', correctFirstTry: false, responseMs: 5200 },
        ],
      },
    });

    expect(isNewBest).toBe(true);
    expect(shieldSavedStreak).toBe(true);
    expect(profile.streak.current).toBe(5);
    expect(profile.streak.freezeShieldAvailable).toBe(false);
    expect(profile.brainScore).toBe(342);
    expect(profile.totalSolved).toBe(10);
    expect(profile.personalBests.quick10Ms).toBe(36500);
    expect(profile.recentSessions).toHaveLength(1);
    expect(profile.moodHistory[0].mood).toBe('turbo');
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
