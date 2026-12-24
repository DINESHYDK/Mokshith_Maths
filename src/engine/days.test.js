import { describe, expect, it } from 'vitest';
import { WORLD_1_LEVELS, countDay, createDefaultPlayerProfile, joinDays } from './index.js';
import { applyLevelRoundToProfile, applyMatchToProfile } from '../storage/profileStore.js';

const now = new Date(2026, 11, 24, 18);

describe('Totals for each day', () => {
  it('count rounds, and first tries by world, from the map and the Arcade', () => {
    const level = WORLD_1_LEVELS[0];
    const round = (first) => ({ factKey: 'add:1+1', skill: 1, fact: { skill: 1, op: 'add', a: 1, b: 1 }, correctFirstTry: first, responseMs: 1000 });
    let { profile } = applyLevelRoundToProfile(createDefaultPlayerProfile(), { level, kind: 'practice', results: [round(true), round(false), { ...round(false), hintOnly: true }], now });
    profile = applyLevelRoundToProfile(profile, { level, kind: 'learn', results: [round(false)], now }).profile;
    const match = { id: 'x', name: 'X', topics: [14], ans: 'mix', len: ['q', 5], level: 'easy' };
    profile = applyMatchToProfile(profile, { match, results: [{ skill: 14, factKey: 'mul:7x6', fact: { skill: 14, op: 'mul', a: 7, b: 6 }, first: true, runs: 4, responseMs: 2000 }], now }).profile;
    expect(profile.days).toEqual({ '2026-12-24': { rounds: 3, ms: 6000, worlds: { 1: [2, 1], 2: [1, 1] }, skills: { 1: [2, 1], 14: [1, 1] } } });
  });

  it('do not count a phone left on a question as practice', () => {
    expect(countDay({}, 'd1', [], [5000, 3_600_000, undefined]).d1.ms).toBe(65_000);
  });

  it('keep 35 days', () => {
    let days = {};
    for (let i = 1; i <= 40; i += 1) days = countDay(days, new Date(Date.UTC(2026, 0, i)).toISOString().slice(0, 10), []);
    expect(Object.keys(days)).toHaveLength(35);
    expect(Object.keys(days).at(-1)).toBe('2026-02-09');
  });

  it('join two phones without counting a synced round twice', () => {
    const a = { d1: { rounds: 3, ms: 900, worlds: { 1: [30, 20] }, skills: { 1: [30, 20] } } };
    const b = { d1: { rounds: 4, ms: 1000, worlds: { 1: [40, 28], 2: [5, 5] }, skills: { 1: [40, 28], 11: [5, 5] } }, d2: { rounds: 1, worlds: {} } };
    expect(joinDays(a, b)).toEqual(b);
    expect(joinDays(b, a)).toEqual(b);
    // Saved before topics and time were counted.
    expect(joinDays({ d1: { rounds: 1, worlds: {} } }, a).d1).toEqual(a.d1);
  });
});
