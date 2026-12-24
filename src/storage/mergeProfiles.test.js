import { describe, expect, it } from 'vitest';
import { createDefaultPlayerProfile } from '../engine/index.js';
import { joinAccount, mergeProfiles } from './mergeProfiles.js';

const make = (change = {}) => ({ ...createDefaultPlayerProfile('2026-12-20T10:00:00.000Z'), ...change });

describe('Joining the saves of two phones', () => {
  const here = make({
    updatedAt: '2026-12-22T10:00:00.000Z', brainScore: 420, totalSolved: 90, tableWall: { '3x7': 1, '4x8': 3 },
    worldProgress: { a: { stars: 3, plays: 2, queue: [], lastPlayedAt: '2026-12-21' }, b: { stars: 0, plays: 1, queue: ['goal'], lastPlayedAt: '2026-12-22' } },
    settings: { sound: false, haptics: true }, levelFacts: [{ factKey: 'x' }],
    streak: { current: 3, longest: 3, lastPlayedDate: '2026-12-22' },
  });
  const cloud = make({
    updatedAt: '2026-12-21T10:00:00.000Z', brainScore: 400, totalSolved: 120, tableWall: { '3x7': 2 },
    worldProgress: { a: { stars: 2, plays: 5, queue: ['goal'], speedTrophy: true, lastPlayedAt: '2026-12-22' }, b: { stars: 1, plays: 3, queue: [], lastPlayedAt: '2026-12-20' }, c: { stars: 1, plays: 1, queue: [] } },
    levelFacts: [{ factKey: 'x' }, { factKey: 'y' }], streak: { current: 1, longest: 9, lastPlayedDate: '2026-12-20' },
  });
  here.arcade = { ...here.arcade, bests: { 'ten|easy': { runs: 30, ms: 9, plays: 2, longest: 4, at: '1' } }, saved: [{ name: 'A' }] };
  cloud.arcade = { ...cloud.arcade, bests: { 'ten|easy': { runs: 44, ms: 9, plays: 1, longest: 3, at: '0' } }, saved: [{ name: 'B' }, { name: 'A' }] };

  it('keeps the best of both, whichever side is asked', () => {
    for (const joined of [mergeProfiles(here, cloud), mergeProfiles(cloud, here)]) {
      expect(joined.worldProgress.a).toMatchObject({ stars: 3, plays: 5, queue: [], speedTrophy: true });
      expect(joined.worldProgress.b).toMatchObject({ stars: 1, plays: 3, queue: [] });
      expect(joined.worldProgress.c.stars).toBe(1);
      expect(joined).toMatchObject({ brainScore: 420, totalSolved: 120, tableWall: { '3x7': 2, '4x8': 3 } });
      expect(joined.streak).toMatchObject({ current: 3, longest: 9 });
      expect(joined.arcade.bests['ten|easy']).toMatchObject({ runs: 44, plays: 2, longest: 4 });
      expect(joined.arcade.saved.map((m) => m.name)).toEqual(['A', 'B']);
      expect(joined.levelFacts).toHaveLength(2);
    }
  });

  it('keeps the switches of this phone, and joining twice changes nothing', () => {
    const joined = mergeProfiles(here, cloud);
    expect(joined.settings).toEqual({ sound: false, haptics: true });
    expect(mergeProfiles(joined, cloud)).toEqual(joined);
  });

  it('lets a restart win over older saves, from either side', () => {
    const fresh = make({ resetAt: '2026-12-23T00:00:00.000Z' });
    expect(mergeProfiles(fresh, cloud).worldProgress).toEqual({});
    expect(mergeProfiles(here, fresh)).toMatchObject({ worldProgress: {}, brainScore: 300, settings: { sound: false } });
  });

  it('takes the account on an unused phone, and joins a guest who has played', () => {
    const unused = make({ resetAt: '2026-12-24T00:00:00.000Z', settings: { sound: false, haptics: false } });
    expect(joinAccount(unused, cloud)).toMatchObject({ totalSolved: 120, settings: { sound: false, haptics: false } });
    expect(joinAccount({ ...here, resetAt: '2026-12-24T00:00:00.000Z' }, cloud).worldProgress).toMatchObject({ a: { stars: 3 }, c: { stars: 1 } });
  });
});
