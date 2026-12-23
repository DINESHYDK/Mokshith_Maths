import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  WORLDS, finishRound, getBossRun, getCurrentWorld, getGullyStage, getRecord, getStageInWorld, getWorldLevelStatus, getWorldStars,
  isWorldOpen, levelsOf,
} from '../engine/index.js';
import { isPlaytest } from './playtest.js';

const REAL = 'mathspark.profile.v1';

/** Load the store as a page at this address would. */
async function storeAt(search, saved = {}) {
  const data = new Map(Object.entries(saved));
  vi.stubGlobal('window', { location: { search }, localStorage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) } });
  vi.resetModules();
  return { store: await import('../storage/profileStore.js'), data };
}

beforeEach(() => vi.unstubAllGlobals());
afterEach(() => vi.unstubAllGlobals());

describe('Playtest mode', () => {
  it('needs both a dev build and ?playtest=1', () => {
    expect(isPlaytest(true, '?playtest=1')).toBe(true);
    expect(isPlaytest(false, '?playtest=1')).toBe(false);
    expect(['', '?playtest=0', '?playtest'].some((s) => isPlaytest(true, s))).toBe(false);
  });

  it('opens every built level, unplayed, and keeps unbuilt worlds closed', async () => {
    const { store } = await storeAt('?playtest=1');
    const { worldProgress, onboardingCompleted, totalSolved } = store.loadPlayerProfile();
    expect(onboardingCompleted).toBe(true);
    expect([totalSolved, getWorldStars(worldProgress), getGullyStage(worldProgress), getCurrentWorld(worldProgress)]).toEqual([0, 0, 1, 1]);
    for (const w of WORLDS) {
      expect(isWorldOpen(worldProgress, w.num)).toBe(w.built);
      for (const level of levelsOf(w.num)) {
        expect(getWorldLevelStatus(level, worldProgress)).toBe('current');
        expect(getRecord(worldProgress, level.id)).toMatchObject({ stars: 0, plays: 0, queue: null });
      }
    }
  });

  it('never reads or writes the real profile, even on reset', async () => {
    const real = JSON.stringify({ onboardingCompleted: true, brainScore: 999 });
    const { store, data } = await storeAt('?playtest=1', { [REAL]: real });
    const profile = store.loadPlayerProfile();
    expect(profile.brainScore).not.toBe(999);
    store.savePlayerProfile({ ...profile, brainScore: 5, worldProgress: { ...profile.worldProgress, 'nets-3': { stars: 2 } } });
    expect(store.loadPlayerProfile()).toMatchObject({ brainScore: 5, worldProgress: { unlockAll: true, 'nets-3': { stars: 2 } } });
    store.resetPlayerProfile();
    expect(store.loadPlayerProfile().worldProgress).toEqual({ unlockAll: true });
    expect(data.get(REAL)).toBe(real);
  });

  it('leaves normal play alone', async () => {
    const { store, data } = await storeAt('');
    expect(store.loadPlayerProfile()).toMatchObject({ onboardingCompleted: false, worldProgress: {} });
    store.resetPlayerProfile();
    expect([...data.keys()]).toEqual([REAL]);
  });

  it('grows Gully from the right stage when the World 2 boss is beaten first', () => {
    const boss = levelsOf(2).at(-1);
    let progress = { unlockAll: true };
    expect(getStageInWorld(progress, 2)).toBe(2);
    let last;
    for (let i = 0; i < 3; i += 1) {
      const record = getRecord(progress, boss.id);
      const results = Array.from({ length: 10 }, () => ({ skill: 11, fact: { op: 'mul', a: 2, b: 3 }, correctFirstTry: true, responseMs: 1000 }));
      last = finishRound({ level: boss, record, kind: 'innings', results, bossRun: getBossRun(boss, record, progress) });
      progress = { ...progress, [boss.id]: last.record };
    }
    expect(last.outcome).toMatchObject({ type: 'bossWon', firstClear: true });
    expect(getGullyStage(progress)).toBe(3);
    expect(getStageInWorld(progress, 1)).toBe(1);
  });
});
