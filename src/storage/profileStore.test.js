import { describe, expect, it } from 'vitest';
import { createDefaultPlayerProfile } from '../engine/index.js';
import {
  applyLevelProgressToProfile,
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
      name: 'Mokshith',
      nickname: 'Moki',
      classLevel: 5,
      school: 'Oakridge',
      dailyMinutes: 10,
      missions: ['tables'],
      toughSpot: 'mul',
      defaultMood: 'turbo',
      sparkyVisor: 'sky',
    });
    expect(onboarded.onboardingCompleted).toBe(true);
    expect(onboarded.player.dailyGoalQuestions).toBe(30);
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

    const withLevel = applyLevelProgressToProfile(afterWarmup, 'w1-l1', {
      accuracy: 0.95,
      totalDurationMs: 12000,
    });
    expect(withLevel.levelProgress['w1-l1'].stars).toBe(3);
  });
});
