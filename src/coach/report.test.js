import { describe, expect, it } from 'vitest';
import { FILTERS, TOPICS, howItGoes, playedWhen, readPlayer, readPlayers, timeAgo } from './report.js';
import { TIPS } from './tips.js';

const now = new Date(2026, 11, 24, 18); // a Thursday
const make = (more) => ({ name: 'a', synced: now.toISOString(), days: {}, streak: { current: 0, lastPlayedDate: null }, levels: {}, facts: [], ...more });
const day = (skill, n, right, more) => ({ rounds: 1, ms: 120_000, worlds: { 2: [n, right] }, skills: { [skill]: [n, right] }, ...more });

describe('Coach page', () => {
  it('sums this week and the week before', () => {
    const p = readPlayer(make({ days: { '2026-12-24': day(14, 10, 6), '2026-12-20': day(11, 10, 10), '2026-12-14': day(11, 10, 5), '2026-11-02': day(11, 99, 99) } }), now);
    expect(p.week).toMatchObject({ days: 2, questions: 20, percent: 80, minutes: 4 });
    expect(p.before).toMatchObject({ days: 1, percent: 50 });
    expect(p.dots).toEqual([false, false, true, false, false, false, true]);
    expect(howItGoes(p.week, p.before)).toEqual({ word: 'Going well', note: 'Up from 50% the week before.' });
  });

  it('says what to help with and what to praise, in the names of the topics', () => {
    const facts = [{ display: '7 × 8', skill: 14, misses: 3 }, { display: '6 × 6', skill: 13, misses: 2 }, { display: '2 × 5', skill: 11, misses: 1 }, { display: 'x', skill: 999, misses: 9 }];
    const p = readPlayer(make({ facts, days: { '2026-12-24': day(14, 10, 6), '2026-12-23': day(11, 10, 10), '2026-12-22': day(12, 4, 0) } }), now);
    expect(p.help.map((t) => [t.name, t.percent, t.missed.length])).toEqual([['Times 9 and 7', 60, 1], ['Times 3 and 6', null, 1]]);
    expect(p.strong.map((t) => t.name)).toEqual(['Times 2, 5 and 10']);
  });

  it('puts a question missed four times above a few slips in other topics', () => {
    const days = { '2026-12-24': day(14, 20, 20), '2026-12-23': day(12, 9, 6), '2026-12-22': day(21, 13, 8), '2026-12-21': day(35, 18, 11) };
    expect(readPlayer(make({ days, facts: [{ display: '7 × 8', skill: 14, misses: 4 }] }), now).help.map((t) => t.skill)).toEqual([14, 35, 21]);
  });

  it('knows where he is, and when he is stuck', () => {
    const levels = { 'gully-1': [3, 0], 'gully-10': [1, 0], 'table-1': [2, 0] };
    const p = readPlayer(make({ levels, days: { '2026-12-24': day(12, 5, 5) } }), now);
    expect(p.worlds.map((w) => w.state).slice(0, 3)).toEqual(['done', 'now', 'later']);
    expect(p.now).toMatchObject({ world: 2, tries: 0 });
    expect(p.look).toBeNull();
  });

  it('puts players who need a look first', () => {
    const list = readPlayers([
      make({ name: 'fine', days: { '2026-12-24': day(11, 10, 9) } }),
      make({ name: 'new' }),
      make({ name: 'quiet', days: { '2026-12-19': day(11, 10, 9) } }),
      make({ name: 'hard', days: { '2026-12-24': day(11, 20, 9) } }),
      make({ name: 'stuck', days: { '2026-12-24': day(1, 5, 5) }, levels: { 'gully-1': [0, 2] } }),
    ], now);
    expect(list.map((p) => p.name)).toEqual(['stuck', 'hard', 'quiet', 'fine', 'new']);
    expect(list.map((p) => p.look?.text ?? null)).toEqual(['Stuck on level 1 of Gully Lane: 2 tries', 'Finding this week hard', 'No practice for 5 days', null, 'Has not played yet']);
    expect(FILTERS.map((f) => list.filter(f.has).length)).toEqual([5, 3, 4, 1]);
  });

  it('draws five weeks that end today, with nothing for days to come', () => {
    const { calendar } = readPlayer(make({ days: { '2026-12-24': day(11, 10, 9) } }), now);
    expect(calendar.flat().filter(Boolean)).toHaveLength(32);
    expect(calendar[4][3]).toMatchObject({ key: '2026-12-24', today: true, questions: 10 });
    expect(calendar[4][4]).toBeNull();
    expect(calendar[0][0].key).toBe('2026-11-23');
  });

  it('keeps a streak over one missed day, and never breaks on a strange save', () => {
    expect(readPlayer(make({ streak: { current: 4, lastPlayedDate: '2026-12-22' } }), now).streak).toBe(4);
    expect(readPlayer(make({ streak: { current: 4, lastPlayedDate: '2026-12-21' } }), now).streak).toBe(0);
    const odd = { name: 'odd', synced: 'x', days: { '2026-12-24': null, zzz: 4, '2026-12-23': { rounds: 'a', worlds: 3, skills: { 14: 'b' } } }, streak: null, levels: null, facts: [null, { skill: 14, misses: 2, display: { a: 1 } }] };
    expect(readPlayer(odd, now)).toMatchObject({ name: 'odd', stars: 0, week: { questions: 0, percent: null }, look: { kind: 'new' } });
  });

  it('writes times simply, and has a tip for every topic', () => {
    expect([null, 0, 1, 4].map(playedWhen)).toEqual(['Not played yet', 'Played today', 'Played yesterday', 'Last played 4 days ago']);
    expect(timeAgo('2026-12-24T10:00:00Z', Date.parse('2026-12-24T11:00:00Z'))).toBe('1 hour ago');
    expect(Object.keys(TIPS)).toEqual(Object.keys(TOPICS));
    expect(new Set(Object.values(TIPS)).size).toBe(Object.keys(TIPS).length);
  });
});
