import { describe, expect, it } from 'vitest';
import { barsOf, chartTop, makeReport, timeAgo } from './report.js';

const now = new Date(2026, 11, 24, 18);
const make = (more) => ({ name: 'a', synced: now.toISOString(), days: {}, streak: { current: 0, lastPlayedDate: null }, stars: {}, facts: [], ...more });

describe('Coach dashboard numbers', () => {
  const players = [
    make({
      stars: { 'gully-1': 3, 'gully-10': 1 }, streak: { current: 4, lastPlayedDate: '2026-12-23' },
      days: { '2026-12-24': { rounds: 2, worlds: { 1: [10, 9], 5: [10, 5] } }, '2026-12-17': { rounds: 5, worlds: { 1: [40, 40] } }, '2026-11-20': { rounds: 9, worlds: {} } },
    }),
    make({ name: 'b', streak: { current: 9, lastPlayedDate: '2026-12-01' } }),
  ];

  it('counts one week', () => {
    const week = makeReport(players, 7, now);
    expect(week).toMatchObject({ active: 1, rounds: 2, accuracy: 70, cleared: 1 });
    expect(week.bars).toHaveLength(7);
    expect(week.bars.at(-1)).toEqual({ label: 'Thu', rounds: 2 });
    expect(week.skills.map((s) => s.percent)).toEqual([90, 50]);
    expect(week.players[0]).toMatchObject({ world: 'Table Nets', stars: 4, streak: 4, rounds: 2 });
    expect(week.players[1]).toMatchObject({ world: 'Gully Lane', streak: 0, rounds: 0, accuracy: null });
  });

  it('counts four weeks, each day once', () => {
    const month = makeReport(players, 28, now);
    expect(month.rounds).toBe(7);
    expect(month.bars.map((b) => b.rounds)).toEqual([0, 0, 5, 2]);
    expect(new Set(barsOf(28, now).flatMap((b) => b.keys)).size).toBe(28);
    expect(month.countedFrom).toBeNull();
    expect(makeReport([make({ days: { '2026-12-20': { rounds: 1, worlds: {} } } })], 28, now).countedFrom).toBe('2026-12-20');
  });

  it('copes with nobody, and writes times simply', () => {
    expect(makeReport([], 7, now)).toMatchObject({ active: 0, rounds: 0, accuracy: null, players: [] });
    expect([chartTop([0, 0]), chartTop([7])]).toEqual([3, 9]);
    expect(timeAgo('2026-12-24T10:00:00Z', Date.parse('2026-12-24T11:00:00Z'))).toBe('1 hour ago');
  });
});
