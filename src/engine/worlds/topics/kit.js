/**
 * Question kit for Worlds 3 to 10. Each world file lists its levels, and each level has:
 *   types    how to roll the numbers and ask the question
 *   first    lesson pages, and `again` the second way to teach it
 *   explain  how a grown-up can explain it (a type may have its own)
 *   pace     seconds per question for the boss clock, until his own pace is known
 *
 * A type is { w, key, roll(R, difficulty) -> numbers, ask(...numbers) -> question }.
 * A question is { text, eq, ask, answer, wrong, options, visual, keys, help: [nudge, picture, working] }:
 *   eq       a sum with ? for the answer      ask      the answer box with its unit, like "? cm"
 *   wrong    likely mistakes, for choices      options  every choice, for questions that are always a choice
 *   keys     an extra keypad key: . / or :     equal    accept any fraction with the same value
 */
import { steps } from '../conceptKit.js';
import { shuffle } from '../world1.js';

export { steps };

export const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => (a * b) / gcd(a, b);
/** Indian commas: 3,42,000 */
export const fmt = (n) => Number(n).toLocaleString('en-IN');
/** A decimal without computer rounding noise. */
export const dec = (n) => String(Math.round(n * 1000) / 1000);
export const simple = (a, b) => `${a / gcd(a, b)}/${b / gcd(a, b)}`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const YES_NO = ['Yes', 'No'];

export function dice(rng) {
  const int = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  return { int, pick: (list) => list[int(0, list.length - 1)], some: (list, n) => shuffle(list, rng).slice(0, n) };
}

const near = (answer) => {
  const n = Number(answer);
  if (!Number.isInteger(n)) return [];
  return n < 20 ? [n + 1, n - 1, n + 2, n - 2, n + 3] : [n + 10, n - 10, n + 1, n - 1];
};

/** What a choice is worth, so two choices never mean the same amount. */
const worth = (o) => {
  const m = /^(\d+)[/:](\d+)$/.exec(o);
  return m ? m[1] / m[2] : Number.isNaN(Number(o)) ? o : Number(o);
};

export const topicKey = (fact) => `${fact.key ?? fact.type}:${fact.v.join(',')}`;

/** Is this what the question wants? 07:30 is the same time as 7:30. */
export function isRight(q, typed) {
  if (typed === q.answer) return true;
  if (q.keys === ':') return typed.replace(/^0(?=\d)/, '') === q.answer;
  if (q.keys === '.') return /\d$/.test(typed) && Number(typed) === Number(q.answer);
  if (!q.equal) return false;
  const [a, b] = typed.split('/').map(Number);
  const [c, d] = q.answer.split('/').map(Number);
  return Boolean(b && d) && a * d === b * c;
}

function rollFact(def, skill, difficulty, exclude, rng) {
  const R = dice(rng);
  const bag = Object.entries(def.types).flatMap(([type, t]) => Array(t.w ?? 1).fill(type));
  let last;
  for (let i = 0; i < 400; i += 1) {
    const type = R.pick(bag);
    const t = def.types[type];
    // Later tries relax the difficulty, so a small topic never runs out.
    const v = t.roll(R, i < 150 ? difficulty : R.int(1, 3));
    if (!v) continue;
    last = { skill, type, v, ...(t.key ? { key: t.key } : {}) };
    if (!exclude.has(topicKey(last))) return last;
  }
  return last;
}

export function makeTopicQuestion(def, { skill, format, difficulty, fact, exclude, rng, id }) {
  const used = fact ?? rollFact(def, skill, difficulty, exclude, rng);
  const type = def.types[used.type];
  const p = type.ask(...used.v);
  const answer = String(p.answer);
  const [nudge, picture, working] = p.help;
  const q = {
    id, skill, format, difficulty,
    factKey: topicKey(used),
    fact: { ...used, display: `${[p.text, p.eq].filter(Boolean).join(' ')}${p.visual ? ` (${answer})` : ''}` },
    eq: p.eq ?? null,
    text: p.text ?? '',
    ask: p.ask ?? null,
    visual: p.visual ?? null,
    keys: p.keys ?? null,
    equal: p.equal ?? false,
    input: 'pad',
    answer,
    help: { nudge, picture, working, explain: type.explain ?? def.explain },
  };
  if (p.options) return { ...q, input: 'choice', options: p.keep ? p.options.map(String) : shuffle(p.options.map(String), rng) };

  const seen = new Set([worth(answer)]);
  const wrong = [...(p.wrong ?? []), ...near(answer)].map(String).filter((o) => {
    if (/^-|^0$|NaN|undefined|Infinity|\/0$/.test(o) || seen.has(worth(o))) return false;
    seen.add(worth(o));
    return true;
  });
  if (format === 'choice' && wrong.length >= 3) return { ...q, input: 'choice', options: shuffle([answer, ...wrong.slice(0, 3)], rng) };
  if (format === 'truefalse' && wrong.length && q.eq?.endsWith('= ?')) {
    const right = rng() < 0.5;
    return {
      ...q,
      eq: q.eq.replace('?', right ? answer : wrong[0]),
      text: 'Gully says this. Is she right?',
      input: 'truefalse',
      answer: right ? 'yes' : 'no',
      help: { ...q.help, nudge: `Work it out yourself, then compare. ${nudge}` },
    };
  }
  return q;
}
