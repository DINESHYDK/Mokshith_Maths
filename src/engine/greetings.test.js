import { describe, expect, it } from 'vitest';
import { createDefaultPlayerProfile, getDayPart, pickGreeting } from './index.js';

const at = (hour, day = 10) => new Date(2026, 0, day, hour, 0);
const player = (extra = {}) => ({ ...createDefaultPlayerProfile(), totalSolved: 40, ...extra });

describe("Gully's hello cards", () => {
  it('knows the part of the day', () => {
    expect([3, 4, 11, 12, 19, 20].map((h) => getDayPart(at(h)))).toEqual(['night', 'morning', 'morning', 'day', 'day', 'night']);
  });

  it('stays quiet for a new player', () => {
    expect(pickGreeting(player({ totalSolved: 0 }), at(9))).toBeNull();
  });

  it('says hello once for each part of the day', () => {
    const first = pickGreeting(player(), at(9));
    expect(first.kind).toBe('morning');
    const later = player(first.seen);
    expect(pickGreeting(later, at(11))).toBeNull();
    expect(pickGreeting(later, at(16)).kind).toBe('day');
    expect(pickGreeting(later, at(9, 11)).kind).toBe('morning');
  });

  it('counts one night across midnight', () => {
    const night = pickGreeting(player(), at(22));
    expect(pickGreeting(player(night.seen), at(1, 11))).toBeNull();
    expect(pickGreeting(player(night.seen), at(22, 11)).kind).toBe('night');
  });

  it('does not say hello right after a round', () => {
    const recentSessions = [{ startedAt: at(16).toISOString() }];
    expect(pickGreeting(player({ recentSessions }), new Date(2026, 0, 10, 16, 10))).toBeNull();
    expect(pickGreeting(player({ recentSessions }), at(17)).kind).toBe('day');
  });

  it('cheers a streak once, on the day he played, and before any hello', () => {
    const streak = { current: 3, lastPlayedDate: '2026-01-10' };
    const recentSessions = [{ startedAt: at(16).toISOString() }];
    const cheer = pickGreeting(player({ streak, recentSessions }), at(16));
    expect(cheer).toMatchObject({ kind: 'streak', title: '3-day streak!' });
    expect(pickGreeting(player({ streak, recentSessions, ...cheer.seen }), at(17))).toBeNull();
    expect(pickGreeting(player({ streak, ...cheer.seen }), at(9, 11)).kind).toBe('morning');
    expect(pickGreeting(player({ streak: { ...streak, current: 4 } }), at(16)).kind).toBe('day');
  });

  it('cheers again when a new streak reaches the same number', () => {
    const streak = { current: 3, lastPlayedDate: '2026-01-20' };
    expect(pickGreeting(player({ streak, streakCheerSeen: '2026-01-10:3' }), at(16, 20)).kind).toBe('streak');
  });
});
