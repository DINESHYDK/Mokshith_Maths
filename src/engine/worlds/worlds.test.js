import { describe, expect, it } from 'vitest';
import {
  CONCEPTS, WORLDS, WORLD_1_LEVELS, countUpStops, dealInnings, finishRound, followsRule, generateRound,
  getBossRun, getGullyStage,
  getQueue, getRecord, makeQuestion, skillsOf, getWorldLevelStatus, inningsTimeMs, measurePace, planBoss, starsFor,
} from '../index.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SKILLS = skillsOf(1);
const level = (n) => WORLD_1_LEVELS[n - 1];
const answers = (right, total, extra = {}) =>
  Array.from({ length: total }, (_, i) => ({
    skill: 1, fact: { skill: 1, op: 'add', a: 2, b: i + 1 }, correctFirstTry: i < right, responseMs: 4000, ...extra,
  }));

/** Work the answer out again from what is on screen, independent of the generator. */
function solve(q) {
  const { fact } = q;
  if (q.eq?.includes('?') && q.input !== 'truefalse') {
    const [left, right] = q.eq.replace(/−/g, '-').split('=').map((x) => x.trim());
    const value = (expr) => expr.split(' ').reduce((sum, tok, i, all) => (tok === '+' || tok === '-' ? sum : sum + (all[i - 1] === '-' ? -1 : 1) * Number(tok)), 0);
    if (right === '?') return String(value(left));
    for (let n = 0; n <= 999; n += 1) if (value(left.replace('?', n)) === Number(right)) return String(n);
  }
  if (q.input === 'truefalse' && q.eq) {
    const [left, right] = q.eq.replace('−', '-').split('=');
    const [a, sign, b] = left.trim().split(' ');
    return (sign === '+' ? +a + +b : a - b) === Number(right) ? 'yes' : 'no';
  }
  const nums = (q.text.match(/\d+/g) ?? []).map(Number);
  if (q.skill === 4) {
    const at = (n, d) => d * 10 ** (String(n).length - 1 - String(n).indexOf(String(d)));
    if (q.input === 'truefalse') return at(nums[0], nums[1]) === nums[2] ? 'yes' : 'no';
    if (q.input === 'choice') return String(at(nums[1], nums[0]));
    if (q.text.startsWith('Which digit')) return String(Math.floor(nums[0] / { hundreds: 100, tens: 10, ones: 1 }[q.text.match(/hundreds|tens|ones/)[0]]) % 10);
    if (q.format === 'story') {
      const g = (re, w) => Number(q.text.match(re)?.[1] ?? 0) * w;
      return String(g(/(\d) box(?:es)? of 100/, 100) + g(/(\d) bags? of 10 /, 10) + g(/(\d) loose/, 1));
    }
    return String(q.visual.numbers[0]);
  }
  if (q.visual) return String(q.visual.crossed ? q.visual.groups[0] - q.visual.crossed : q.visual.groups[0] + q.visual.groups[1]);
  return String(fact.op === 'add' ? nums[0] + nums[1] : nums[0] - nums[1]);
}

describe('World 1 questions', () => {
  it('has a correct answer, follows its number rule and never repeats in a round (thousands of questions)', () => {
    let checked = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seeded(seed);
      for (const lvl of WORLD_1_LEVELS.slice(0, 9)) {
        for (const kind of ['learn', 'practice', 'goal']) {
          if (lvl.kind && kind === 'learn') continue;
          const round = generateRound({ level: lvl, kind, rng });
          expect(round).toHaveLength(kind === 'learn' ? 5 : 10);
          expect(new Set(round.map((q) => q.factKey)).size).toBe(round.length);
          for (const q of round) {
            expect(solve(q), `${q.eq} ${q.text}`).toBe(q.answer);
            expect(followsRule(q.skill, q.fact)).toBe(true);
            if (q.input === 'pad') expect(Number(q.answer)).toBeGreaterThanOrEqual(0);
            if (q.options) {
              expect(q.options).toContain(q.answer);
              expect(new Set(q.options).size).toBe(q.options.length);
              expect(q.options.length).toBeGreaterThanOrEqual(3);
            }
            expect(q.help.nudge && q.help.picture && q.help.working && q.help.explain).toBeTruthy();
            expect(JSON.stringify(q)).not.toMatch(/undefined|NaN/);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(10000);
  });

  it('starts true/false at Level 3 and choices at Level 4, and limits guessing in goal matches', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const rng = seeded(seed);
      for (const lvl of WORLD_1_LEVELS.slice(0, 9)) {
        const practice = generateRound({ level: lvl, kind: 'practice', rng });
        const goal = generateRound({ level: lvl, kind: 'goal', rng });
        const has = (r, input) => r.filter((q) => q.input === input).length;
        if (lvl.num < 3) expect(has(practice, 'truefalse')).toBe(0);
        if (lvl.num < 4) expect(has(practice, 'choice')).toBe(0);
        expect(has(goal, 'truefalse')).toBe(0);
        expect(has(goal, 'choice')).toBeLessThanOrEqual(2);
        for (const q of [goal[0], goal[1], goal[9]]) expect(q.difficulty).toBe(1);
      }
    }
  });

  it('never puts the answer in the first hint', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const lvl of WORLD_1_LEVELS.slice(4, 8)) {
        for (const q of generateRound({ level: lvl, kind: 'practice', rng: seeded(seed) })) {
          if (q.input !== 'pad') continue;
          const given = `${q.eq ?? ''} ${q.text ?? ''}`.match(/\d+/g) ?? [];
          const hinted = (q.help.nudge.match(/\d+/g) ?? []).filter((n) => !given.includes(n));
          if (Number(q.answer) % 10 !== 0) expect(hinted, q.eq).not.toContain(q.answer);
        }
      }
    }
  });

  it('only says "stay in the same ten" when the answer does', () => {
    const nudge = (op, a, b) => makeQuestion({ skill: 5, fact: { skill: 5, op, a, b }, rng: seeded(1) }).help.nudge;
    expect(nudge('add', 42, 5)).toMatch(/same ten/);
    expect(nudge('sub', 47, 5)).toMatch(/same ten/);
    for (const args of [['add', 48, 2], ['sub', 30, 1], ['add', 46, 7], ['sub', 52, 8]]) {
      expect(nudge(...args), args.join(' ')).not.toMatch(/same ten/);
    }
  });

  it('shows the carrying in the written working', () => {
    const { help } = makeQuestion({ skill: 8, fact: { skill: 8, op: 'add', a: 346, b: 278 } });
    expect(help.working).toBe('Ones: 6 + 8 = 14. Write 4, carry 1 ten. Tens: 4 + 7 + 1 carried = 12. Write 2, carry 1 hundred. Hundreds: 3 + 2 + 1 carried = 6. The answer is 624.');
  });

  it('mixes the question types in Level 4 Learn', () => {
    const formats = generateRound({ level: WORLD_1_LEVELS[3], kind: 'learn', rng: seeded(3) }).map((q) => q.format);
    expect(new Set(formats).size).toBeGreaterThan(3);
  });

  it('counts up using friendly stops', () => {
    expect(countUpStops(27, 62)).toEqual([27, 30, 60, 62]);
    expect(countUpStops(186, 503)).toEqual([186, 190, 200, 500, 503]);
    expect(countUpStops(35, 38)).toEqual([35, 38]);
  });

  it('has lessons for every level and a different color for every world', () => {
    for (const l of WORLD_1_LEVELS) {
      expect(CONCEPTS[l.num].first.length).toBeGreaterThan(1);
      expect(CONCEPTS[l.num].again.length).toBeGreaterThan(0);
    }
    expect(new Set(WORLDS.map((w) => w.color)).size).toBe(10);
  });
});

describe('Goals and promotion', () => {
  it('gives stars at 80, 90 and 100 percent', () => {
    expect([7, 8, 9, 10].map((n) => starsFor(n, 10))).toEqual([0, 1, 2, 3]);
    expect([35, 36, 40, 41, 45].map((n) => starsFor(n, 45))).toEqual([0, 1, 1, 2, 3]);
  });

  it('opens the next level only after the goal is met', () => {
    let record = getRecord({}, 'gully-1');
    for (const kind of ['learn', 'practice']) {
      expect(getQueue(level(1), record)[0]).toBe(kind);
      record = finishRound({ level: level(1), record, kind, results: answers(5, 5) }).record;
      expect(getWorldLevelStatus(level(2), { 'gully-1': record })).toBe('locked');
    }
    const done = finishRound({ level: level(1), record, kind: 'goal', results: answers(8, 10) });
    expect(done.outcome).toMatchObject({ type: 'cleared', stars: 1, firstClear: true });
    expect(getWorldLevelStatus(level(2), { 'gully-1': done.record })).toBe('current');
  });

  it('offers a tune-up after 6 or 7, another way after 5, and help after two misses', () => {
    const start = { ...getRecord({}, 'gully-1'), queue: ['goal'] };
    const close = finishRound({ level: level(1), record: start, kind: 'goal', results: answers(7, 10) });
    expect(close.outcome).toMatchObject({ type: 'close', suggestHelp: false });
    expect(close.record.queue).toEqual(['tuneup', 'goal']);
    const tune = generateRound({ level: level(1), kind: 'tuneup', record: close.record, rng: seeded(3) });
    expect(tune.map((q) => q.factKey)).toEqual(expect.arrayContaining(['add:2+8', 'add:2+9', 'add:2+10']));

    const again = finishRound({ level: level(1), record: { ...close.record, queue: ['goal'] }, kind: 'goal', results: answers(5, 10) });
    expect(again.outcome).toMatchObject({ type: 'anotherWay', suggestHelp: true });
    expect(again.record.queue).toEqual(['reteach', 'practice', 'goal']);
  });

  it('never takes away stars on a replay', () => {
    const cleared = { ...getRecord({}, 'gully-1'), stars: 3, queue: [] };
    const replay = finishRound({ level: level(1), record: cleared, kind: 'goal', results: answers(8, 10) });
    expect(replay.record.stars).toBe(3);
    const extra = finishRound({ level: level(1), record: cleared, kind: 'practice', extra: true, results: answers(2, 10) });
    expect(extra.record).toMatchObject({ stars: 3, queue: [] });
  });

  it('asks 25, 35, 40 and 45 questions, 315 in total', () => {
    const size = { learn: 5, practice: 10, goal: 10, innings: 15 };
    const totals = WORLD_1_LEVELS.map((l) => l.rounds.reduce((n, r) => n + size[r], 0));
    expect(totals).toEqual([25, 25, 25, 25, 25, 35, 35, 35, 40, 45]);
    expect(totals.reduce((a, b) => a + b)).toBe(315);
  });
});

describe('Boss match', () => {
  it('always has 45 questions, at least 3 per skill, and leans to weaker skills', () => {
    for (let mix = 0; mix < 3 ** 8; mix += 7) {
      const stars = Object.fromEntries(SKILLS.map((s, i) => [s, (Math.floor(mix / 3 ** i) % 3) + 1]));
      const plan = planBoss(stars, level(10));
      expect(Object.values(plan).reduce((a, b) => a + b)).toBe(45);
      for (const s of SKILLS) {
        expect(plan[s]).toBeGreaterThanOrEqual(3);
        for (const t of SKILLS) if (stars[s] < stars[t]) expect(plan[s]).toBeGreaterThanOrEqual(plan[t]);
      }
      expect(dealInnings(plan).map((i) => i.length)).toEqual([15, 15, 15]);
    }
    const half = planBoss({ 1: 3, 2: 3, 3: 3, 4: 3, 5: 1, 6: 1, 7: 1, 8: 1 }, level(10));
    expect(half[8]).toBe(7);
    expect(half[1]).toBeLessThanOrEqual(5);
  });

  it('builds valid innings for any weighting', () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seeded(seed);
      const stars = Object.fromEntries(SKILLS.map((s) => [s, 1 + Math.floor(rng() * 3)]));
      for (const skills of dealInnings(planBoss(stars, level(10)))) {
        const round = generateRound({ level: level(10), kind: 'innings', skills, rng });
        expect(round).toHaveLength(15);
        expect(new Set(round.map((q) => q.factKey)).size).toBe(15);
        for (const q of round) expect(solve(q)).toBe(q.answer);
      }
    }
  });

  function playBoss(rights, clocks, record = getRecord({}, 'gully-10')) {
    let result = { record };
    rights.forEach((right, i) => {
      const bossRun = getBossRun(level(10), result.record, {});
      result = finishRound({ level: level(10), record: result.record, kind: 'innings', results: answers(right, 15), beatClock: clocks[i], bossRun });
    });
    return result;
  }

  it('running out of time never affects the win, only the Speed Trophy', () => {
    const slow = playBoss([12, 12, 12], [false, false, false]);
    expect(slow.outcome).toMatchObject({ type: 'bossWon', stars: 1 });
    expect(slow.record.speedTrophy).toBe(false);
    const fast = playBoss([12, 12, 12], [true, true, true]);
    expect(fast.outcome).toMatchObject({ type: 'bossWon', newTrophy: true });
    // Gully grows on the first win only, clock or no clock.
    expect(slow.outcome.firstClear).toBe(true);
    expect(getGullyStage({})).toBe(1);
    expect(getGullyStage({ 'gully-10': slow.record })).toBe(2);
    const later = playBoss([15, 15, 15], [false, true, true], fast.record);
    expect(later.outcome.firstClear).toBe(false);
    expect(later.record).toMatchObject({ stars: 3, speedTrophy: true });
  });

  it('suggests the weakest skills after a loss, then offers a fresh match', () => {
    const lost = playBoss([11, 12, 12], [true, true, true]);
    expect(lost.outcome).toMatchObject({ type: 'bossLost', correct: 35, weak: [1] });
    expect(lost.record.queue).toEqual(['bosstune', 'innings', 'innings', 'innings']);
    expect(lost.record.boss).toBeNull();
    expect(generateRound({ level: level(10), kind: 'bosstune', record: lost.record, rng: seeded(9) })).toHaveLength(10);
  });

  it('sets the clock from his own pace plus 25 percent', () => {
    expect(inningsTimeMs([1, 1], { 1: 8000 })).toBe(20000);
    expect(measurePace(answers(4, 4))).toBe(4000);
    expect(measurePace(answers(2, 4))).toBeNull();
  });
});
