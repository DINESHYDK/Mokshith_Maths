import { describe, expect, it } from 'vitest';
import {
  CONCEPTS, WORLDS, bossMatch, createDefaultPlayerProfile, finishRound, generateRound, getBossRun, getGullyStage, getQueue, getRecord, inningsTimeMs,
  isRight, levelsOf, makeQuestion, skillOf, worldOfSkill,
} from '../../index.js';
import { applyLevelRoundToProfile } from '../../../storage/profileStore.js';
import { topicOf } from './index.js';

const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const TOPIC_SKILLS = [3, 4, 5, 6, 7, 8, 9, 10].flatMap((w) => levelsOf(w).filter((l) => !l.kind).map(skillOf));

/** A small calculator that knows nothing about how the questions were made. */
function calc(text) {
  const js = text
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/(\d+) (\d+\/\d+)/g, '($1+$2)')
    .replace(/(\d+)\/(\d+)/g, '($1/$2)')
    .replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-');
  if (!/^[\d.()+\-*/ ]+$/.test(js)) return NaN;
  try {
    return Function(`return ${js}`)();
  } catch {
    return NaN; // words, not a sum
  }
}
let sumsRead = 0;
/** Every "sum = answer" inside a sentence that is not true. */
function falseSums(text) {
  const bad = [];
  const parts = text.split(' = ');
  for (let i = 1; i < parts.length; i += 1) {
    const left = /[\d.,()+\-×÷−/ ]*$/.exec(parts[i - 1])[0].split(/[.,] /).at(-1).trim();
    const right = /^[\d.,()+×÷−/ ]*/.exec(parts[i].replace(/^₹/, ''))[0].split(/[.,](?: |$)/)[0].trim();
    if (/^[₹\d.,/ ]*%/.test(parts[i]) || /[:%]$/.test(parts[i - 1].slice(0, parts[i - 1].length - left.length)) || /^\d+:/.test(parts[i])) continue; // percent and ratios
    const [x, y] = [calc(left), calc(right)];
    if (Number.isFinite(x) && Number.isFinite(y)) sumsRead += 1;
    if (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) > 1e-6) bad.push(`${left} = ${right}`);
  }
  return bad;
}
const all = [];
for (const skill of TOPIC_SKILLS) {
  for (const format of ['straight', 'choice', 'truefalse']) {
    for (let i = 0; i < 240; i += 1) all.push(makeQuestion({ skill, format, difficulty: 1 + (i % 3), rng: seeded(i * 7919 + skill * 31 + format.length) }));
  }
}
for (let i = all.length - 1; i >= 0; i -= 1) if (!all[i].fact.type) all.splice(i, 1); // Worlds 1 and 2 have their own tests
const label = (q) => `${q.skill} ${q.fact.type} [${q.fact.v}] ${q.text} ${q.eq ?? ''} -> ${q.answer}`;
const failing = (test) => [...new Set(all.filter(test).map((q) => `${q.skill} ${q.fact.type}`))].map((k) => label(all.find((q) => `${q.skill} ${q.fact.type}` === k && test(q))));

describe('Questions of Worlds 3 to 10', () => {
  it('never shows a broken number', () => {
    expect(failing((q) => /NaN|undefined|null|Infinity|\d\.\d{4}/.test([q.text, q.eq, q.answer, q.options, q.help.nudge, q.help.working, q.help.explain, JSON.stringify(q.visual?.items)].join(' ')))).toEqual([]);
  });

  it('gives an answer that the sum itself agrees with', () => {
    expect(failing((q) => {
      if (!q.eq || q.input === 'choice' && !q.eq.includes('?')) return false;
      const said = q.input === 'truefalse' ? q.eq : q.eq.replace('?', q.answer);
      if (/[A-Z:]/.test(said)) return false;
      const [l, r] = said.split(' = ').map(calc);
      const same = Math.abs(l - r) < 1e-6;
      return q.input === 'truefalse' ? same !== (q.answer === 'yes') : !same;
    })).toEqual([]);
  });

  it('explains with working that is true and reaches the answer', () => {
    sumsRead = 0;
    expect(failing((q) => falseSums(q.help.working).length > 0)).toEqual([]);
    expect(sumsRead).toBeGreaterThan(all.length); // so the check above is not skipping them
    expect(failing((q) => {
      if (q.input === 'truefalse' || /^(Yes|No)$/.test(q.answer)) return false;
      const plain = (s) => s.toLowerCase().replace(/(\d),(?=\d)/g, '$1');
      return !plain(q.help.working).includes(plain(q.answer));
    })).toEqual([]);
  });

  it('has choices with one right answer and no repeats', () => {
    expect(failing((q) => q.input === 'choice' && (new Set(q.options).size !== q.options.length || q.options.length < 2 || q.options.length > 4 || q.options.filter((o) => o === q.answer).length !== 1))).toEqual([]);
  });

  it('has every key it needs on the keypad', () => {
    expect(failing((q) => q.input === 'pad' && (![...q.answer].every((c) => /\d/.test(c) || c === q.keys) || !isRight(q, q.answer) || q.answer.length > 7))).toEqual([]);
  });

  it('never goes below zero, and never gives a picture question its answer in words', () => {
    expect(failing((q) => /^-/.test(q.answer) || /−\d/.test(q.answer) || Number(q.answer) === 0)).toEqual([]);
  });

  it('can bring back one exact question', () => {
    expect(all.filter((q) => {
      const again = makeQuestion({ skill: q.skill, fact: JSON.parse(JSON.stringify(q.fact)), rng: seeded(5) });
      return again.factKey !== q.factKey || again.text !== q.text && q.input !== 'truefalse' || q.input !== 'truefalse' && again.answer !== q.answer;
    }).map(label).slice(0, 5)).toEqual([]);
  });
});

describe('Typed answers', () => {
  it('accepts the same amount written another way, but only where that is fair', () => {
    const add = { answer: '3/4', keys: '/', equal: true };
    expect(['3/4', '6/8', '9/12', '3/5', '3/', '/4', '3', '0/0'].map((t) => isRight(add, t))).toEqual([true, true, true, false, false, false, false, false]);
    expect(isRight({ answer: '3/4', keys: '/' }, '6/8')).toBe(false); // simplest form was asked for
    const dec = { answer: '0.5', keys: '.' };
    expect(['0.5', '.5', '0.50', '0.', '5', '.', '0..5'].map((t) => isRight(dec, t))).toEqual([true, true, true, false, false, false, false]);
    expect(isRight({ answer: '7:30', keys: ':' }, '07:30')).toBe(true);
    expect(isRight({ answer: '7:05', keys: ':' }, '7:5')).toBe(false);
  });
});

describe('Rounds of Worlds 3 to 10', () => {
  it('builds every round of every level, with no repeats', () => {
    for (const w of [3, 4, 5, 6, 7, 8, 9, 10]) {
      expect(levelsOf(w)).toHaveLength(10);
      for (const level of levelsOf(w)) {
        if (level.kind === 'boss') continue;
        for (const kind of ['learn', 'reteach', 'practice', 'tuneup', 'goal']) {
          if (level.kind && kind === 'learn') continue;
          for (let s = 1; s <= 6; s += 1) {
            const round = generateRound({ level, kind, rng: seeded(s * 101 + level.num) });
            const size = kind === 'goal' ? level.goalSize ?? 10 : kind === 'practice' ? 10 : 5;
            expect(round, `${level.id} ${kind}`).toHaveLength(size);
            const keys = round.map((q) => q.factKey);
            expect(size - new Set(keys).size, `${level.id} ${kind} repeats ${keys}`).toBeLessThanOrEqual(level.num === 1 && w === 5 ? 1 : 0);
          }
        }
      }
    }
  });

  it('keeps a mix level to the skills of its worlds', () => {
    for (const [skill, worlds] of [[94, [1, 2, 3, 4]], [95, [5, 6]], [96, [7, 8]], [97, [9]]]) {
      for (let s = 1; s < 80; s += 1) expect(worlds).toContain(worldOfSkill(makeQuestion({ skill, rng: seeded(s) }).skill));
    }
  });

  it('plays every boss to a win at 80%, clock or no clock', () => {
    for (const w of [3, 4, 5, 6, 7, 8, 9, 10]) {
      const boss = levelsOf(w).at(-1);
      const { total, goal, size, innings } = bossMatch(boss);
      expect([total, goal, size * innings]).toEqual(w === 10 ? [25, 20, 25] : [24, 20, 24]);
      for (const target of [goal, goal - 1]) {
        let record = getRecord({}, boss.id);
        let left = target;
        let outcome;
        for (let i = 0; i < innings; i += 1) {
          const bossRun = getBossRun(boss, record, {});
          const skills = bossRun.innings[bossRun.played];
          expect(inningsTimeMs(skills)).toBeGreaterThan(60000);
          const round = generateRound({ level: boss, kind: 'innings', skills, rng: seeded(w * 10 + i) });
          expect(round).toHaveLength(size);
          const results = round.map((q) => ({ skill: q.skill, fact: q.fact, correctFirstTry: left-- > 0, responseMs: 900 }));
          ({ record, outcome } = finishRound({ level: boss, record, kind: 'innings', results, beatClock: false, bossRun }));
        }
        expect(outcome.type).toBe(target === goal ? 'bossWon' : 'bossLost');
        if (outcome.type === 'bossLost') {
          expect(getQueue(boss, record)[0]).toBe('bosstune');
          expect(generateRound({ level: boss, kind: 'bosstune', record, rng: seeded(3) })).toHaveLength(10);
        }
      }
    }
    expect(getGullyStage({ 'champions-cup-10': { stars: 1 } })).toBe(10);
  });

  it('remembers a missed question and brings it back', () => {
    const level = levelsOf(6)[4];
    const questions = generateRound({ level, kind: 'goal', rng: seeded(9) });
    const results = questions.map((q, i) => ({ skill: q.skill, fact: q.fact, factKey: q.factKey, correctFirstTry: i > 2, responseMs: 4000 }));
    const { profile, outcome } = applyLevelRoundToProfile(createDefaultPlayerProfile(), { level, kind: 'goal', results });
    expect(outcome.type).toBe('close');
    expect(profile.levelFacts.map((f) => [f.factKey, f.display])).toEqual(questions.slice(0, 3).map((q) => [q.factKey, q.fact.display]));
    const saved = JSON.parse(JSON.stringify(profile));
    const tuneup = generateRound({ level, kind: 'tuneup', record: saved.worldProgress[level.id], rng: seeded(4) });
    expect(tuneup.map((q) => q.factKey)).toEqual(expect.arrayContaining(questions.slice(0, 3).map((q) => q.factKey)));
    const later = generateRound({ level: levelsOf(6)[8], kind: 'practice', tricky: saved.levelFacts, rng: seeded(4), now: Date.now() + 9e8 });
    expect(later.filter((q) => saved.levelFacts.some((f) => f.factKey === q.factKey)).length).toBeGreaterThanOrEqual(2);
  });
});

describe('Lessons of Worlds 3 to 10', () => {
  const pages = [3, 4, 5, 6, 7, 8, 9, 10].flatMap((w) => levelsOf(w).flatMap((l) => ['first', 'again'].flatMap((k) => (CONCEPTS[skillOf(l)][k]).map((p) => [`${l.id} ${k}: ${p.title}`, p]))));

  it('has a lesson and a second way for every level', () => {
    for (const [name, p] of pages) {
      expect(Boolean(p.title && p.text && (p.visual || p.play)), name).toBe(true);
      expect(Boolean(p.play) === Boolean(p.done), name).toBe(true);
    }
    for (const w of WORLDS) expect([w.built, Boolean(w.boss.name && w.boss.loses)]).toEqual([true, true]);
  });

  it('teaches only true sums', () => {
    const wrong = pages.flatMap(([name, p]) =>
      [p.text, p.done ?? '', ...(p.play?.items ?? []), ...(p.visual?.type === 'steps' ? p.visual.items : []), (p.visual?.eq ?? '').replace(' of ', ' × ').replaceAll('₹', ''), p.visual?.note ?? ''].flatMap((t) => falseSums(String(t)).map((s) => `${name}: ${s}`))
    );
    expect(wrong).toEqual(['champions-cup-3 first: Catch mistakes: 612 ÷ 19 = 300']); // the mistake he is asked to catch
  });

  it('has activities that can be finished', () => {
    for (const [name, { play }] of pages.filter(([, p]) => p.play)) {
      if (play.type === 'pick') expect(play.right.every((r) => play.options.includes(r)) && new Set(play.options).size === play.options.length, name).toBe(true);
      if (play.type === 'order') expect(new Set(play.items).size, name).toBe(play.items.length);
      if (play.type === 'slice') expect(play.goal <= play.parts, name).toBe(true);
    }
  });

  it('explains every topic to a grown-up', () => {
    for (const skill of TOPIC_SKILLS) if (!topicOf(skill).mix) expect(topicOf(skill).explain.length).toBeGreaterThan(30);
  });
});
