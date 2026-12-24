import { describe, expect, it } from 'vitest';
import {
  MATCH_ANSWERS, MATCH_LEVELS, READY_MATCHES, UNLOCK_ALL, WORLDS, canAsk, createDefaultPlayerProfile, dealMatch, describeLength, describeTopics, finishMatch, levelsOf,
  matchKey, matchRules, matchTopics, missedKinds, nextDifficulty, openSkills, runsFor,
} from './index.js';

const ALL = openSkills(UNLOCK_ALL);
const fresh = () => createDefaultPlayerProfile().arcade;
const make = (extra) => ({ id: null, topics: 'all', ans: 'mix', len: ['q', 10], level: 'medium', ...extra });
const result = (q, first = true, more) => ({ skill: q.skill, fact: q.fact, factKey: q.factKey, first, runs: first ? 4 : 0, responseMs: 3000, ...more });

describe('Arcade topics', () => {
  it('asks only topics he has opened on the map', () => {
    expect(openSkills({})).toEqual([1]);
    const [one, two, three] = levelsOf(1);
    const progress = { [one.id]: { stars: 2, plays: 3 }, [two.id]: { stars: 0, plays: 1 } };
    expect(openSkills(progress)).toEqual([1, 2]);
    expect(openSkills({ ...progress, [three.id]: { stars: 1 } })).toEqual([1, 2, 3]);
    for (const m of [...READY_MATCHES, make({ topics: [1, 2, 41] })]) {
      const next = dealMatch({ match: { ...m, level: 'hard' }, open: [1, 2] });
      for (let i = 0; i < 40; i += 1) expect([1, 2]).toContain(next().skill);
    }
  });

  it('gives every topic at least one way to answer besides Mix', () => {
    expect(ALL.length).toBe(WORLDS.length * 8);
    for (const s of ALL) expect(canAsk(s, 'pad') || canAsk(s, 'choice'), `skill ${s}`).toBe(true);
  });
});

describe('Arcade questions', () => {
  it('keeps to the chosen way of answering, for every topic and level', () => {
    for (const { id: ans } of MATCH_ANSWERS) for (const { id: level } of MATCH_LEVELS) {
      const match = make({ ans, level });
      const can = matchTopics(match, ALL);
      const next = dealMatch({ match, open: ALL });
      const seen = [];
      for (let i = 0; i < can.length; i += 1) {
        const q = next(seen);
        if (ans !== 'mix') expect(q.input).toBe(ans);
        if (q.input === 'truefalse') expect(q.secondTry).toBe(false);
        expect(String(q.answer).length).toBeGreaterThan(0);
        seen.push({ first: i % 3 > 0 });
      }
    }
  });

  it('sprints use quick topics only', () => {
    const sprint = READY_MATCHES.find((m) => m.id === 'sprint');
    const topics = matchTopics(sprint, ALL);
    expect(topics).not.toContain(18);
    expect(topics.length).toBeGreaterThan(10);
    expect(matchTopics(sprint, [18])).toEqual([18]);
  });

  it('starts easy, and "grows" goes up and down with him', () => {
    expect(nextDifficulty('medium', [])).toBe(1);
    const right = Array(12).fill({ first: true });
    expect(nextDifficulty('grows', [])).toBe(1);
    expect(nextDifficulty('grows', right)).toBe(3);
    expect(nextDifficulty('grows', [...right, ...Array(4).fill({ first: false })])).toBe(1);
  });

  it('ends easy when the number of questions is set', () => {
    for (let i = 0; i < 20; i += 1) expect(nextDifficulty('medium', Array(9).fill({ first: true }), Math.random, 10)).toBe(1);
  });

  it('never runs dry, even with one topic', () => {
    for (const skill of ALL) for (const { id: ans } of MATCH_ANSWERS) {
      if (!canAsk(skill, ans)) continue;
      const next = dealMatch({ match: make({ topics: [skill], ans, level: 'hard' }), open: ALL });
      for (let i = 0; i < 50; i += 1) {
        const q = next([{}, {}, {}]);
        if (ans !== 'mix') expect(q.input).toBe(ans);
      }
    }
    expect(canAsk(1, 'truefalse')).toBe(true); // a new player has only this topic
  });

  it('names matches in plain words', () => {
    expect(describeTopics('all', [1, 2])).toBe('everything you know');
    expect(describeTopics([11, 12, 13], [1, 11, 12, 13])).toBe('Times tables');
    expect(describeTopics([1, 2, 11], [1, 2, 3, 11, 12])).toBe('3 topics');
    expect(describeLength(['m', 1])).toBe('1 minute');
  });

  it('has rules for every match', () => {
    for (const m of READY_MATCHES) expect(matchRules(m).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Arcade scores', () => {
  it('counts runs like the map: 4, a six every third in a row, 1 on a second try', () => {
    expect([1, 2, 3, 4, 5, 6].map((row) => runsFor({ right: true, first: true, row }))).toEqual([4, 4, 6, 4, 4, 6]);
    expect(runsFor({ right: true, first: false, row: 0 })).toBe(1);
    expect(runsFor({ right: false, first: false, row: 0 })).toBe(0);
  });

  it('keeps a best for each setup, and breaks a tie by time only when there is no clock', () => {
    const q = dealMatch({ match: make(), open: [1] })();
    const play = (arcade, match, runs, ms) => finishMatch({ arcade, match, name: 'x', results: [result(q, true, { runs, responseMs: ms })] });
    const a = play(fresh(), make(), 10, 9000);
    expect(a.outcome).toMatchObject({ isBest: true, before: null });
    const b = play(a.arcade, make(), 10, 5000);
    expect(b.outcome).toMatchObject({ isBest: true, before: 10 });
    const c = play(b.arcade, make(), 6, 100);
    expect(c.outcome.isBest).toBe(false);
    expect(c.arcade.bests[matchKey(make())]).toMatchObject({ runs: 10, ms: 5000, plays: 3, log: [10, 10, 6] });
    const timed = make({ len: ['m', 1] });
    const d = play(c.arcade, timed, 10, 9000);
    expect(play(d.arcade, timed, 10, 100).outcome.isBest).toBe(false);
    expect(matchKey(make({ topics: [2, 1] }))).toBe(matchKey(make({ topics: [1, 2] })));
    expect(matchKey(make({ level: 'easy' }))).not.toBe(matchKey(make()));
  });

  it('never keeps more than 40 bests, and drops only old custom ones', () => {
    let arcade = finishMatch({ arcade: fresh(), match: { ...READY_MATCHES[0], level: 'easy' }, name: 'Ten Balls', results: [], nowIso: '2020-01-01' }).arcade;
    for (let i = 1; i < 60; i += 1) arcade = finishMatch({ arcade, match: make({ topics: [i] }), name: 'My Match', results: [], nowIso: `2021-01-01T00:00:${String(i).padStart(2, '0')}` }).arcade;
    expect(Object.keys(arcade.bests).length).toBe(40);
    expect(arcade.bests['ten|easy']).toBeTruthy();
  });
});

describe('Net Practice', () => {
  const nets = { ...READY_MATCHES.find((m) => m.id === 'nets'), level: 'medium' };
  const missOne = (skill) => {
    const q = dealMatch({ match: make({ topics: [skill], ans: 'pad' }), open: ALL })();
    return { q, ...finishMatch({ arcade: fresh(), match: make(), name: 'x', results: [result(q, false)] }) };
  };

  it('brings back the kind of question with new numbers', () => {
    for (const skill of [47, 26, 66]) {
      const { q, levelFacts } = missOne(skill);
      const [kind] = missedKinds(levelFacts);
      const next = dealMatch({ match: nets, open: ALL, levelFacts });
      const again = Array.from({ length: 6 }, () => next());
      for (const x of again) expect(`${x.skill}:${x.fact.type}`).toBe(kind.key);
      expect(again.some((x) => x.factKey !== q.factKey)).toBe(true);
    }
  });

  it('brings back the exact pair for times tables', () => {
    const { q, levelFacts } = missOne(14);
    const next = dealMatch({ match: nets, open: ALL, levelFacts });
    const first = next();
    expect([first.fact.a, first.fact.b].sort()).toEqual([q.fact.a, q.fact.b].sort());
    expect(next().factKey).not.toBe(first.factKey);
  });

  it('fixes a kind after 3 right first tries, and a new miss starts it again', () => {
    let state = missOne(47);
    const round = (first) => {
      const q = dealMatch({ match: nets, open: ALL, levelFacts: state.levelFacts })();
      state = finishMatch({ arcade: state.arcade, levelFacts: state.levelFacts, match: nets, name: 'x', results: [result(q, first)] });
    };
    round(true); round(true); round(false); round(true); round(true);
    expect(missedKinds(state.levelFacts).length).toBe(1);
    round(true);
    expect(state.outcome.fixed.length).toBe(1);
    expect(state.levelFacts).toEqual([]);
    expect(Object.keys(state.arcade.bests).some((k) => k.startsWith('nets'))).toBe(false);
  });
});
