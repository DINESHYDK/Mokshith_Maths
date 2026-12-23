import { describe, expect, it } from 'vitest';
import {
  CONCEPTS, WORLD_1_LEVELS, WORLD_2_LEVELS, bossMatch, countWall, createDefaultPlayerProfile, dealInnings, finishRound,
  followsRule, followsTableRule, generateRound, getBossRun, getCurrentWorld, getGullyStage, getRecord, getWorldLevelStatus,
  getWorldStars, isDue, isWorldOpen, lightWall, makeQuestion, planBoss, skillOf, skillsOf, timesMistakes, wallLight, worldOfSkill,
} from '../index.js';
import { applyLevelRoundToProfile } from '../../storage/profileStore.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const level = (n) => WORLD_2_LEVELS[n - 1];
const boss = level(10);
const beaten = { 'gully-10': { stars: 1, queue: [] } };

/** Work out a times question from what is on screen only. */
function solve(q) {
  if (q.visual) return String(q.visual.rows * q.visual.cols);
  if (!q.eq) {
    const nums = q.text.match(/\d+/g).map(Number);
    return String(nums.length === 1 ? nums[0] : nums[0] * nums[1]); // "One box has 8 balls"
  }
  const [left, right] = q.eq.split(' = ');
  const [a, b] = left.split(' × ');
  if (q.input === 'truefalse') return a * b === Number(right) ? 'yes' : 'no';
  if (right === '?') return String(a * b);
  return String(right / (a === '?' ? b : a));
}

describe('World 2 questions', () => {
  it('has the right answer, follows its rule and never repeats a fact in a round', { timeout: 30000 }, () => {
    let checked = 0;
    for (let seed = 1; seed <= 80; seed += 1) {
      const rng = seeded(seed);
      for (const lvl of WORLD_2_LEVELS.slice(0, 9)) {
        for (const kind of lvl.kind ? ['practice', 'goal'] : ['learn', 'reteach', 'practice', 'tuneup', 'goal']) {
          const round = generateRound({ level: lvl, kind, rng });
          expect(round).toHaveLength(['learn', 'reteach', 'tuneup'].includes(kind) ? 5 : 10);
          expect(new Set(round.map((q) => q.factKey)).size).toBe(round.length);
          for (const q of round) {
            expect(JSON.stringify(q)).not.toMatch(/undefined|NaN/);
            if (worldOfSkill(q.skill) === 1) {
              expect(followsRule(q.skill, q.fact)).toBe(true);
              continue;
            }
            expect(solve(q), `${q.eq} ${q.text}`).toBe(q.answer);
            expect(followsTableRule(q.skill, q.fact), q.factKey).toBe(true);
            if (q.options) {
              expect(q.options).toContain(q.answer);
              expect(new Set(q.options).size).toBe(4);
              expect(q.options.every((o) => Number.isInteger(Number(o)) && Number(o) > 0)).toBe(true);
            }
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(20000);
  });

  it('writes working that is true, and never puts the answer in the first hint', () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const lvl of WORLD_2_LEVELS.slice(0, 8)) {
        for (const q of generateRound({ level: lvl, kind: 'practice', rng: seeded(seed) })) {
          for (const [, a, sign, b, c] of q.help.working.matchAll(/(\d+) ([×+−]) (\d+) = (\d+)/g)) {
            const value = sign === '×' ? a * b : sign === '+' ? +a + +b : a - b;
            expect(value, q.help.working).toBe(Number(c));
          }
          for (const [, a, c] of q.help.working.matchAll(/[Dd]ouble (\d+) is (\d+)/g)) expect(a * 2).toBe(Number(c));
          for (const [, a, c] of q.help.working.matchAll(/Half of (\d+) is (\d+)/g)) expect(a / 2).toBe(Number(c));
          if (q.input !== 'pad') continue;
          const given = `${q.eq ?? ''} ${q.text ?? ''}`.match(/\d+/g) ?? [];
          const hinted = (q.help.nudge.match(/\d+/g) ?? []).filter((n) => !given.includes(n) && Number(n) > 12);
          expect(hinted, `${q.eq} ${q.help.nudge}`).not.toContain(q.answer);
        }
      }
    }
  });

  it('keeps the second big number at 25 or less, and offers next-door facts as wrong choices', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const own = generateRound({ level: level(8), kind: 'goal', rng: seeded(seed) });
      for (const q of own) expect(q.fact.b).toBeLessThanOrEqual(25);
    }
    expect(timesMistakes(14, 7, 8).slice(0, 4)).toEqual([64, 48, 63, 49]);
    expect(timesMistakes(17, 27, 6)[0]).toBe(127); // forgot to multiply the ones
  });

  it('limits guessing in goal matches and starts and ends them gently', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const lvl of WORLD_2_LEVELS.slice(0, 9)) {
        const goal = generateRound({ level: lvl, kind: 'goal', rng: seeded(seed) });
        expect(goal.filter((q) => q.input === 'truefalse')).toHaveLength(0);
        expect(goal.filter((q) => q.input === 'choice').length).toBeLessThanOrEqual(2);
        for (const q of [goal[0], goal[1], goal[9]]) expect(q.difficulty).toBe(1);
      }
    }
  });

  it('has lessons for every level, and their numbers add up', () => {
    for (const l of WORLD_2_LEVELS) {
      const { first, again } = CONCEPTS[skillOf(l)];
      expect(first.length).toBeGreaterThan(1);
      expect(again.length).toBeGreaterThan(0);
      for (const page of [...first, ...again]) {
        const words = [page.text, page.done, ...(page.visual?.items ?? [])].join(' ');
        for (const [, a, sign, b, c] of words.matchAll(/(?<![×+−] |\d)(\d+) ([×+−]) (\d+) = (\d+)/g)) {
          expect(sign === '×' ? a * b : sign === '+' ? +a + +b : a - b, words).toBe(Number(c));
        }
        if (page.play?.type === 'hop') expect(page.play.jumps).toHaveLength(page.play.stops.length - 1);
      }
    }
  });
});

describe('Old facts come back', () => {
  const now = Date.parse('2027-01-10T10:00:00Z');
  const fact = (daysAgo, extra = {}) => ({
    skill: 12, op: 'mul', a: 7, b: 8, factKey: 'mul:7×8', fastCorrectStreak: 0, lastSeenAt: new Date(now - daysAgo * 864e5).toISOString(), ...extra,
  });

  it('waits a day after a miss, then longer after each right answer', () => {
    expect([0.5, 1].map((d) => isDue(fact(d), now))).toEqual([false, true]);
    expect([2, 3].map((d) => isDue(fact(d, { fastCorrectStreak: 1 }), now))).toEqual([false, true]);
    expect([6, 7].map((d) => isDue(fact(d, { fastCorrectStreak: 2 }), now))).toEqual([false, true]);
  });

  it('puts a rested fact into net practice, but not one he missed today', () => {
    const keys = (tricky) => generateRound({ level: level(3), kind: 'practice', tricky, rng: seeded(4), now }).map((q) => q.factKey);
    expect(keys([fact(2)])).toContain('mul:7×8');
    expect(keys([fact(0)])[3]).not.toBe('mul:7×8');
  });

  it('brings World 1 sums back in Level 9 but not in the first tables lessons', () => {
    const worlds = (n) => generateRound({ level: level(n), kind: 'goal', rng: seeded(7) }).map((q) => worldOfSkill(q.skill));
    expect(worlds(9).filter((w) => w === 1)).toHaveLength(2);
    expect(worlds(1).every((w) => w === 2)).toBe(true);
  });
});

describe('Worlds in order', () => {
  it('opens Table Nets only after the Gully Lane boss', () => {
    expect(isWorldOpen({}, 2)).toBe(false);
    expect(getWorldLevelStatus(level(1), {})).toBe('locked');
    expect(getCurrentWorld({})).toBe(1);
    expect(isWorldOpen(beaten, 2)).toBe(true);
    expect(getWorldLevelStatus(level(1), beaten)).toBe('current');
    expect(getWorldLevelStatus(level(2), beaten)).toBe('locked');
    expect(getCurrentWorld(beaten)).toBe(2);
    expect(isWorldOpen(beaten, 3)).toBe(false);
    expect(isWorldOpen({ ...beaten, 'nets-10': { stars: 3 } }, 3)).toBe(true);
    expect(getGullyStage({ ...beaten, 'nets-10': { stars: 1 } })).toBe(3);
    expect(getWorldStars({ ...beaten, 'nets-1': { stars: 3 } })).toBe(4);
    expect(getWorldStars({ ...beaten, 'nets-1': { stars: 3 } }, 2)).toBe(3);
  });

  it('never shares a skill number or level id between worlds', () => {
    const all = [...WORLD_1_LEVELS, ...WORLD_2_LEVELS];
    expect(new Set(all.map(skillOf)).size).toBe(20);
    expect(new Set(all.map((l) => l.id)).size).toBe(20);
  });
});

describe('The Times Titan', () => {
  it('has 30 questions, all 8 skills three times or more, and needs 24', () => {
    expect(bossMatch(boss)).toEqual({ size: 10, innings: 3, total: 30, goal: 24 });
    expect(bossMatch(WORLD_1_LEVELS[9])).toEqual({ size: 15, innings: 3, total: 45, goal: 36 });
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seeded(seed);
      const plan = planBoss(Object.fromEntries(skillsOf(2).map((s) => [s, 1 + Math.floor(rng() * 3)])), boss);
      expect(Object.values(plan).reduce((a, b) => a + b)).toBe(30);
      expect(Math.min(...Object.values(plan))).toBeGreaterThanOrEqual(3);
      for (const skills of dealInnings(plan)) {
        const round = generateRound({ level: boss, kind: 'innings', skills, rng });
        expect(round).toHaveLength(10);
        for (const q of round) expect(solve(q)).toBe(q.answer);
      }
    }
  });

  it('is won with 24 and lost with 23, clock or no clock', () => {
    const play = (rights) => {
      let result = { record: getRecord({}, boss.id) };
      for (const right of rights) {
        const results = Array.from({ length: 10 }, (_, i) => ({ skill: 11, fact: { skill: 11, op: 'mul', a: 2, b: i + 1 }, correctFirstTry: i < right, responseMs: 4000 }));
        result = finishRound({ level: boss, record: result.record, kind: 'innings', results, beatClock: false, bossRun: getBossRun(boss, result.record, beaten) });
      }
      return result.outcome;
    };
    expect(play([8, 8, 8])).toMatchObject({ type: 'bossWon', stars: 1, firstClear: true });
    expect(play([8, 8, 7])).toMatchObject({ type: 'bossLost', correct: 23, total: 30, weak: [11] });
  });
});

describe('Table Wall', () => {
  const hit = (a, b, correctFirstTry = true) => ({ fact: { op: 'mul', a, b }, correctFirstTry });

  it('starts with times 1, lights both ways round, turns gold and never goes out', () => {
    expect(countWall({})).toBe(23);
    const once = lightWall({}, [hit(3, 7)]);
    expect([wallLight(once, 3, 7), wallLight(once, 7, 3)]).toEqual([1, 1]);
    expect(countWall(once)).toBe(25);
    const twice = lightWall(once, [hit(7, 3), hit(7, 3)]);
    expect(wallLight(twice, 3, 7)).toBe(2);
    expect(lightWall(twice, [hit(3, 7, false)])).toEqual(twice);
    expect(lightWall({}, [hit(27, 6), { fact: { op: 'add', a: 3, b: 4 }, correctFirstTry: true }])).toEqual({});
  });

  it('is saved with the round and reports new lights', () => {
    const round = generateRound({ level: level(2), kind: 'learn', rng: seeded(1) });
    const results = round.map((q) => ({ skill: q.skill, fact: q.fact, factKey: q.factKey, correctFirstTry: true, responseMs: 3000 }));
    const { profile, outcome } = applyLevelRoundToProfile({ ...createDefaultPlayerProfile(), worldProgress: beaten }, { level: level(2), kind: 'learn', results });
    expect(outcome.newLights).toBe(countWall(profile.tableWall) - 23);
    expect(outcome.newLights).toBeGreaterThan(4);
  });
});

it('can bring back one exact fact', () => {
  expect(makeQuestion({ skill: 14, fact: { skill: 14, op: 'mul', a: 7, b: 9 }, rng: seeded(1) })).toMatchObject({ eq: '7 × 9 = ?', answer: '63' });
});
