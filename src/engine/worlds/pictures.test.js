import { describe, expect, it } from 'vitest';
import { CONCEPTS, WORLDS, levelsOf, makeQuestion, skillOf } from '../index.js';

const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const flat = (v) => (v?.type === 'side' ? v.items : v ? [v] : []);
/** A picture with several parts must say what they are, or how they join. */
const unnamed = (v) => flat(v).some((x) =>
  (x.type === 'bars' && x.rows.length > 1 && x.labels?.length !== x.rows.length)
  || (['balls', 'blocks'].includes(x.type) && (x.groups ?? x.numbers).length > 1 && !x.sign));

const questions = WORLDS.flatMap((w) => levelsOf(w.num).filter((l) => !l.kind && !l.mix).map(skillOf)).flatMap((skill) =>
  Array.from({ length: 90 }, (_, i) => makeQuestion({ skill, format: 'straight', difficulty: 1 + (i % 3), rng: seeded(i * 7919 + skill) })));
const pages = Object.entries(CONCEPTS).flatMap(([skill, c]) => ['first', 'again'].flatMap((way) => (c[way] ?? []).map((p) => ({ ...p, name: `${skill} ${way}: ${p.title}` }))));

describe('Pictures', () => {
  it('in lessons and hints name their parts and show the signs', () => {
    expect(pages.filter((p) => unnamed(p.visual)).map((p) => p.name)).toEqual([]);
    expect([...new Set(questions.filter((q) => unnamed(q.help.picture)).map((q) => `${q.skill} ${q.eq ?? q.text}`))]).toEqual([]);
  });

  it('never write the answer, in the question or in its picture hint', () => {
    const told = (v) => flat(v).some((x) => x.eq || x.note?.includes('=') );
    expect(questions.filter((q) => told(q.visual) || told(q.help.picture)).map((q) => q.eq ?? q.text)).toEqual([]);
    const named = questions.filter((q) => !q.options && flat(q.help.picture).some((x) => x.labels?.includes(q.answer) || x.items?.some?.((i) => Array.isArray(i) && `${i[0]}/${i[1]}` === q.answer && !q.eq?.includes(q.answer))));
    expect(named.map((q) => `${q.eq ?? q.text} ${q.answer}`)).toEqual([]);
  });
});
