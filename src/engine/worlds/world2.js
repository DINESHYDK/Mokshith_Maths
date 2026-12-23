/**
 * World 2: Table Nets. Level list, number rules, question maker and hints for times tables.
 * Pure module. Skills are numbered 11 to 18, so they never clash with World 1.
 */
import { makeFactKey } from '../schemas.js';
import { shuffle } from './world1.js';

const SHORT = ['learn', 'practice', 'goal'];
const LONG = ['learn', 'practice', 'practice', 'goal'];

export const WORLD_2_LEVELS = [
  { world: 2, id: 'nets-1', num: 1, title: 'Equal Overs', skillText: 'Times 2, 5 and 10', rounds: SHORT, xPct: 50 },
  { world: 2, id: 'nets-2', num: 2, title: 'Double Double', skillText: 'Times 4 and 8', rounds: SHORT, xPct: 26 },
  { world: 2, id: 'nets-3', num: 3, title: 'Triple Six', skillText: 'Times 3 and 6', rounds: LONG, xPct: 46 },
  { world: 2, id: 'nets-4', num: 4, title: 'Tough Tables', skillText: 'Times 9 and 7', rounds: LONG, xPct: 73 },
  { world: 2, id: 'nets-5', num: 5, title: 'Eleven and Twelve', skillText: 'Times 11 and 12', rounds: LONG, xPct: 54 },
  { world: 2, id: 'nets-6', num: 6, title: 'Ten Times Bigger', skillText: 'Times 10 and 100', rounds: SHORT, xPct: 27 },
  { world: 2, id: 'nets-7', num: 7, title: 'Split and Hit', skillText: 'Big number times a small one', rounds: LONG, xPct: 46 },
  { world: 2, id: 'nets-8', num: 8, title: 'Double Digits', skillText: 'Two big numbers', rounds: LONG, xPct: 74 },
  { world: 2, id: 'nets-9', num: 9, title: 'Mixed Nets', skillText: 'Tables, plus World 1 sums', kind: 'mixed', rounds: ['practice', 'practice', 'practice', 'goal'], xPct: 54 },
  { world: 2, id: 'nets-10', num: 10, title: 'The Times Titan', skillText: 'The boss match', kind: 'boss', inningsSize: 10, rounds: ['innings', 'innings', 'innings'], xPct: 50 },
];

const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const pick = (rng, list) => list[Math.floor(rng() * list.length)];

/** Tables taught by each level, the numbers they are multiplied by, and how hard each one is (1-3). */
const TABLES = {
  11: { tables: [2, 5, 10], by: range(1, 10), hard: (t, n) => (n <= 5 || n === 10 ? 1 : n >= 8 && t !== 10 ? 3 : 2) },
  12: { tables: [4, 8], by: range(2, 10), hard: (t, n) => ([2, 3, 5, 10].includes(n) ? 1 : n >= 8 ? 3 : 2) },
  13: { tables: [3, 6], by: range(2, 10), hard: (t, n) => ([2, 3, 5, 10].includes(n) ? 1 : n >= 8 ? 3 : 2) },
  14: { tables: [9, 7], by: range(2, 10), hard: (t, n) => ([2, 3, 5, 10].includes(n) ? 1 : n === 8 || t === 7 && n >= 7 ? 3 : 2) },
  15: {
    tables: [11, 12],
    by: range(2, 12),
    hard: (t, n) => (n === 10 || n <= (t === 11 ? 5 : 3) || (n === 5 && t === 12) ? 1 : n >= 11 || (t === 12 && n >= 7) ? 3 : 2),
  },
};

const ones = (n) => n % 10;
const tens = (n) => n - (n % 10);

/** Every fact a skill may ask, as { a, b, hard }. */
function listFacts(skill) {
  const rule = TABLES[skill];
  if (rule) return rule.tables.flatMap((t) => rule.by.map((n) => ({ a: n, b: t, hard: rule.hard(t, n) })));
  if (skill === 16) {
    return [
      ...range(11, 99).map((a) => ({ a, b: 10, hard: ones(a) ? 1 : 2 })),
      ...range(11, 99).map((a) => ({ a, b: 100, hard: ones(a) ? 2 : 3 })),
      ...range(101, 999).filter((a) => a % 7 === 3).map((a) => ({ a, b: 10, hard: 3 })),
    ];
  }
  if (skill === 17) {
    return range(12, 99)
      .filter(ones)
      .flatMap((a) => range(2, 9).map((b) => ({ a, b, hard: ones(a) * b < 10 && tens(a) * b <= 100 ? 1 : a <= 50 && b <= 6 ? 2 : 3 })));
  }
  return range(11, 60)
    .filter(ones)
    .flatMap((a) => range(11, 25).filter(ones).map((b) => ({ a, b, hard: a <= 25 && b <= 12 ? 1 : b <= 15 ? 2 : 3 })));
}
const FACTS = Object.fromEntries([11, 12, 13, 14, 15, 16, 17, 18].map((s) => [s, listFacts(s)]));

const keyOf = (a, b) => makeFactKey('mul', a, b);

/** Is this fact allowed by its level's number rule? Either order counts. Used by tests. */
export const followsTableRule = (skill, { a, b }) =>
  FACTS[skill].some((f) => (f.a === a && f.b === b) || (skill <= 15 && f.a === b && f.b === a));

/** Few enough balls to draw and count. */
const drawable = ({ a, b }) => Math.min(a, b) <= 5 && Math.min(a, b) > 1 && a * b <= 40;

function rollFact(skill, { difficulty, format, exclude, rng }) {
  const fresh = FACTS[skill].filter((f) => !exclude.has(keyOf(f.a, f.b)) && !exclude.has(keyOf(f.b, f.a)) && (format !== 'picture' || drawable(f)));
  const level = fresh.filter((f) => f.hard === difficulty);
  const { a, b } = pick(rng, level.length ? level : fresh);
  // Seeing 3 × 7 and 7 × 3 shows that the order does not matter.
  const swap = skill <= 15 && difficulty > 1 && rng() < 0.5;
  return { skill, op: 'mul', a: swap ? b : a, b: swap ? a : b };
}

/** Which table a fact belongs to, and what it is multiplied by. */
function tableOf(skill, a, b) {
  const { tables } = TABLES[skill];
  const t = tables.includes(a) && tables.includes(b) ? Math.max(a, b) : tables.includes(b) ? b : a;
  return { t, n: t === b ? a : b };
}

/** The trick for each table. `cut` is where the picture is split. */
const TRICKS = {
  2: (n) => ({ nudge: `Times 2 means double. What is ${n} and ${n} more?`, working: `${n} + ${n} = ${n * 2}.` }),
  3: (n) => ({ nudge: `Double ${n}. Then add one more ${n}.`, working: `${n} × 2 = ${n * 2}. Add ${n} more. ${n * 2} + ${n} = ${n * 3}.`, cut: 2 }),
  4: (n) => ({ nudge: `Double ${n}. Then double it again.`, working: `Double ${n} is ${n * 2}. Double ${n * 2} is ${n * 4}.`, cut: 2 }),
  5: (n) => ({ nudge: `Do ${n} × 10 first. Then take half of it.`, working: `${n} × 10 = ${n * 10}. Half of ${n * 10} is ${n * 5}.` }),
  6: (n) => ({ nudge: `Do ${n} × 3 first. Then double it.`, working: `${n} × 3 = ${n * 3}. Double ${n * 3} is ${n * 6}.`, cut: 3 }),
  7: (n) => ({ nudge: `Split 7 into 5 and 2. Do ${n} × 5 and ${n} × 2, then join them.`, working: `${n} × 5 = ${n * 5}. ${n} × 2 = ${n * 2}. ${n * 5} + ${n * 2} = ${n * 7}.`, cut: 5 }),
  8: (n) => ({ nudge: `Double ${n}, double it, then double it once more.`, working: `Double ${n} is ${n * 2}. Double ${n * 2} is ${n * 4}. Double ${n * 4} is ${n * 8}.`, cut: 4 }),
  9: (n) => ({ nudge: `Do ${n} × 10 first. Then take away one ${n}.`, working: `${n} × 10 = ${n * 10}. Take away ${n}. ${n * 10} − ${n} = ${n * 9}.`, extra: 1 }),
  10: (n) => ({ nudge: `Think of ${n} full ${n === 1 ? 'tray' : 'trays'} with 10 balls in each.`, working: `${n} ${n === 1 ? 'ten is' : 'tens are'} ${n * 10}.`, cut: 5 }),
  11: (n) => ({ nudge: `Do ${n} × 10 first. Then add one more ${n}.`, working: `${n} × 10 = ${n * 10}. Add ${n}. ${n * 10} + ${n} = ${n * 11}.`, cut: 10 }),
  12: (n) => ({ nudge: `Split 12 into 10 and 2. Do ${n} × 10 and ${n} × 2, then join them.`, working: `${n} × 10 = ${n * 10}. ${n} × 2 = ${n * 2}. ${n * 10} + ${n * 2} = ${n * 12}.`, cut: 10 }),
};

function timesHelp(skill, a, b) {
  const answer = a * b;
  if (skill <= 15) {
    const { t, n } = tableOf(skill, a, b);
    const { nudge, working, cut, extra } = TRICKS[t](n);
    return {
      nudge,
      picture: { type: 'array', rows: n, cols: t + (extra ?? 0), cut, crossed: extra },
      working: `${working} So ${a} × ${b} = ${answer}.`,
      explain: `Put out ${n} ${n === 1 ? 'row' : 'rows'} with ${t} coins in each. Count one row at a time together. Then try this trick: ${nudge}`,
    };
  }
  if (skill === 16) {
    const zeros = b === 10 ? 'one house' : 'two houses';
    return {
      nudge: `Move every digit ${zeros} to the left. Put 0 in each empty house.`,
      picture: { type: 'shift', n: a, by: b, hide: true },
      working: `Each digit moves ${zeros} left. ${a} becomes ${answer}.`,
      explain: `Use money. What are ${a} notes of ₹${b} worth together? Talk about where each digit moves.`,
    };
  }
  if (skill === 17) {
    return {
      nudge: `Split ${a} into ${tens(a)} and ${ones(a)}. Multiply both by ${b}, then join them.`,
      picture: { type: 'box', cols: [tens(a), ones(a)], rows: [b] },
      working: `${tens(a)} × ${b} = ${tens(a) * b}. ${ones(a)} × ${b} = ${ones(a) * b}. ${tens(a) * b} + ${ones(a) * b} = ${answer}.`,
      explain: `Think of ${b} people who each have ${a} rupees. Count all the tens first, then all the ones, and add them.`,
    };
  }
  return {
    nudge: `Split ${b} into ${tens(b)} and ${ones(b)}. Multiply ${a} by each part, then join them.`,
    picture: { type: 'box', cols: [a], rows: [tens(b), ones(b)] },
    working: `${a} × ${tens(b)} = ${a * tens(b)}. ${a} × ${ones(b)} = ${a * ones(b)}. ${a * tens(b)} + ${a * ones(b)} = ${answer}.`,
    explain: `Paper is fine for this one. Write ${a} × ${tens(b)} on one line and ${a} × ${ones(b)} on the next. Then add the two lines.`,
  };
}

function missingFactorHelp(skill, known, hidden) {
  const total = known * hidden;
  if (skill === 16) {
    const zeros = known === 10 ? 'one house' : 'two houses';
    return {
      nudge: `Times ${known} moved every digit ${zeros} left. Move them back again.`,
      picture: { type: 'steps', items: [`Look at ${total}`, `Move every digit ${zeros} to the right`, 'Read the number'] },
      working: `${hidden} × ${known} = ${total}. The missing number is ${hidden}.`,
      explain: `Ask how many ₹${known} notes make ₹${total}.`,
    };
  }
  return {
    nudge: `Count up in ${known}s until you reach ${total}. How many ${known}s did you need?`,
    picture: { type: 'skip', step: known, to: total },
    working: `${known} × ${hidden} = ${total}. The missing number is ${hidden}.`,
    explain: `Share ${total} coins into rows of ${known}. Ask how many rows there are.`,
  };
}

/** Wrong answers children really give: the fact next door, or a step left out. */
export function timesMistakes(skill, a, b) {
  const answer = a * b;
  let list;
  if (skill <= 15) list = [answer + b, answer - b, answer + a, answer - a, answer + 1, answer + 10, answer + 2];
  else if (skill === 16) list = [answer * 10, answer / 10, a * 10 + b, answer + b];
  else if (skill === 17) list = [tens(a) * b + ones(a), answer - 10, answer + b, answer + 10];
  else list = [a * tens(b) + ones(a) * ones(b), a * tens(b) + ones(b), answer + 10, answer - 10, answer + a];
  return [...new Set(list)].filter((n) => n > 0 && n !== answer);
}

const STORIES = [
  (groups, each) => `${groups} batters score ${each} runs each. How many runs is that altogether?`,
  (groups, each) => `There are ${groups} boxes with ${each} balls in each box. How many balls is that?`,
  (groups, each) => `The stand has ${groups} rows with ${each} seats in each row. How many seats are there?`,
];
const OVERS = (groups) => `One over is 6 balls. How many balls are in ${groups} overs?`;

const TYPES = {
  tables: {
    practice: { straight: 4, missing: 1, picture: 1, story: 1, truefalse: 1, choice: 2 },
    goal: { straight: 5, missing: 2, picture: 1, story: 1, choice: 1 },
  },
  16: {
    practice: { straight: 5, missing: 2, truefalse: 1, choice: 2 },
    goal: { straight: 5, missing: 2, story: 1, choice: 2 },
  },
  big: {
    practice: { straight: 6, story: 1, truefalse: 1, choice: 2 },
    goal: { straight: 6, story: 2, choice: 2 },
  },
};
export const timesFormats = (skill, kind) => TYPES[skill <= 15 ? 'tables' : skill === 16 ? 16 : 'big'][kind === 'goal' ? 'goal' : 'practice'];

export function makeTimesQuestion({ skill, format, difficulty, fact, exclude, rng, id }) {
  const used = fact ?? rollFact(skill, { difficulty, format, exclude, rng });
  const { a, b } = used;
  const answer = a * b;
  const eq = `${a} × ${b}`;
  const help = timesHelp(skill, a, b);
  const base = { id, skill, format, difficulty, fact: used, factKey: keyOf(a, b), eq: `${eq} = ?`, input: 'pad', answer: String(answer), help };

  if (format === 'missing') {
    // Hide the number that is not the table, so counting up in the table always works.
    const known = skill === 16 ? b : tableOf(skill, a, b).t;
    const hidden = answer / known;
    const text = 'Which number is missing?';
    return { ...base, eq: known === b ? `? × ${b} = ${answer}` : `${a} × ? = ${answer}`, text, answer: String(hidden), help: missingFactorHelp(skill, known, hidden) };
  }
  if (format === 'story') {
    // Big sums: a few groups of a big number, never the other way round.
    const [groups, each] = skill >= 17 ? [b, a] : [a, b];
    const story = groups === 1 ? () => `One box has ${each} balls. How many balls is that?` : each === 6 ? pick(rng, [OVERS, ...STORIES]) : pick(rng, STORIES);
    return { ...base, eq: null, text: story(groups, each), help: { ...help, nudge: `Equal groups means multiply. Try ${eq}. ${help.nudge}` } };
  }
  if (format === 'picture') {
    return { ...base, eq: null, text: 'How many balls are there?', visual: { type: 'array', rows: Math.min(a, b), cols: Math.max(a, b) } };
  }
  if (format === 'truefalse') {
    const right = rng() < 0.5;
    const shown = right ? answer : pick(rng, timesMistakes(skill, a, b).slice(0, 2));
    return { ...base, eq: `${eq} = ${shown}`, text: 'Gully says this. Is she right?', input: 'truefalse', answer: right ? 'yes' : 'no', help: { ...help, nudge: `Work it out yourself, then compare. ${help.nudge}` } };
  }
  if (format === 'choice') {
    return { ...base, input: 'choice', options: shuffle([answer, ...timesMistakes(skill, a, b).slice(0, 3)], rng).map(String) };
  }
  return base;
}

/* Table Wall: 12 rows of 12. A fact lights up once he gets it right, and turns gold the second time. */
export const WALL_GOLD = 2;
export const wallKey = (a, b) => `${Math.min(a, b)}x${Math.max(a, b)}`;
/** Times 1 comes free, so the wall never starts empty. */
export const wallLight = (wall, a, b) => (Math.min(a, b) === 1 ? WALL_GOLD : wall?.[wallKey(a, b)] ?? 0);

/** Lights only ever go up. A miss never switches one off. */
export function lightWall(wall = {}, results = []) {
  const next = { ...wall };
  for (const { fact, correctFirstTry } of results) {
    if (!correctFirstTry || fact.op !== 'mul' || Math.max(fact.a, fact.b) > 12 || Math.min(fact.a, fact.b) < 2) continue;
    const key = wallKey(fact.a, fact.b);
    next[key] = Math.min(WALL_GOLD, (next[key] ?? 0) + 1);
  }
  return next;
}

export function countWall(wall) {
  let lit = 0;
  for (let a = 1; a <= 12; a += 1) for (let b = 1; b <= 12; b += 1) if (wallLight(wall, a, b)) lit += 1;
  return lit;
}
