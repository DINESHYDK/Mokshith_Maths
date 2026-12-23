/**
 * World 1: Gully Lane. Level list, number rules, question maker and hints.
 * Pure module. Rules are documented in docs/levels/index.html.
 */
import { formatEquation, makeFactKey } from '../schemas.js';

const SHORT = ['learn', 'practice', 'goal'];
const LONG = ['learn', 'practice', 'practice', 'goal'];

export const WORLD_1_LEVELS = [
  { world: 1, id: 'gully-1', num: 1, title: 'First Runs', skillText: 'Add small numbers, up to 10', rounds: SHORT, xPct: 50 },
  { world: 1, id: 'gully-2', num: 2, title: 'Make Ten', skillText: 'Add small numbers past 10', rounds: SHORT, xPct: 74 },
  { world: 1, id: 'gully-3', num: 3, title: 'Take Away', skillText: 'Take away within 20', rounds: SHORT, xPct: 54 },
  { world: 1, id: 'gully-4', num: 4, title: 'Number Houses', skillText: 'Hundreds, tens and ones', rounds: SHORT, xPct: 27 },
  { world: 1, id: 'gully-5', num: 5, title: 'Quick Singles', skillText: 'Add or take away a single digit', rounds: SHORT, xPct: 46 },
  { world: 1, id: 'gully-6', num: 6, title: 'Big Partnership', skillText: 'Add two 2-digit numbers', rounds: LONG, xPct: 73 },
  { world: 1, id: 'gully-7', num: 7, title: 'Run Chase', skillText: 'Take away 2-digit numbers', rounds: LONG, xPct: 54 },
  { world: 1, id: 'gully-8', num: 8, title: 'Hundred Club', skillText: 'Add and take away 3-digit numbers', rounds: LONG, xPct: 27 },
  { world: 1, id: 'gully-9', num: 9, title: 'Mixed Nets', skillText: 'A mix of everything so far', kind: 'mixed', rounds: ['practice', 'practice', 'practice', 'goal'], xPct: 46 },
  { world: 1, id: 'gully-10', num: 10, title: 'Captain Carry', skillText: 'The boss match', kind: 'boss', inningsSize: 15, rounds: ['innings', 'innings', 'innings'], xPct: 50 },
];

const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const compute = (op, a, b) => (op === 'add' ? a + b : a - b);
const digit = (n, place) => Math.floor(n / place) % 10;

/** How many times a written sum carries or borrows. */
function carries(op, a, b) {
  let count = 0;
  let carry = 0;
  for (const place of [1, 10, 100]) {
    const x = digit(a, place);
    const y = digit(b, place);
    carry = op === 'add' ? Number(x + y + carry > 9) : Number(x - y - carry < 0);
    count += carry;
  }
  return count;
}

/** Number rule for each skill: how to roll, what is allowed, and how hard it is (1-3). */
const RULES = {
  1: {
    ops: ['add'],
    roll: (rng) => [int(rng, 1, 9), int(rng, 1, 9)],
    ok: (op, a, b) => a + b <= 10,
    hard: (op, a, b) => (a + b <= 5 ? 1 : a + b <= 8 ? 2 : 3),
  },
  2: {
    ops: ['add'],
    roll: (rng) => [int(rng, 2, 9), int(rng, 2, 9)],
    ok: (op, a, b) => a + b > 10,
    hard: (op, a, b) => ({ 9: 1, 8: 2 })[Math.max(a, b)] ?? 3,
  },
  3: {
    ops: ['sub'],
    roll: (rng) => [int(rng, 5, 20), int(rng, 1, 9)],
    ok: (op, a, b) => b <= a,
    hard: (op, a, b) => {
      if (a <= 10) return 1;
      return a < 20 && b > a % 10 && b >= 7 ? 3 : 2;
    },
  },
  5: {
    ops: ['add', 'sub'],
    roll: (rng) => [int(rng, 11, 99), int(rng, 1, 9)],
    ok: (op, a, b) => op === 'sub' || a + b <= 99,
    hard: (op, a, b) => (carries(op, a, b) === 0 ? 1 : b <= 6 ? 2 : 3),
  },
  6: {
    ops: ['add'],
    roll: (rng) => [int(rng, 11, 99), int(rng, 11, 99)],
    ok: () => true,
    hard: (op, a, b) => (a + b >= 100 ? 3 : carries(op, a, b) === 0 ? 1 : 2),
  },
  7: {
    ops: ['sub'],
    roll: (rng) => [int(rng, 12, 99), int(rng, 11, 98)],
    ok: (op, a, b) => a > b,
    hard: (op, a, b) => (carries(op, a, b) === 0 ? 1 : a >= 80 ? 3 : 2),
  },
  8: {
    ops: ['add', 'sub'],
    roll: (rng) => [int(rng, 100, 999), int(rng, 100, 999)],
    ok: (op, a, b) => (op === 'add' ? a + b <= 999 : a > b),
    hard: (op, a, b) => Math.min(3, carries(op, a, b) + 1),
  },
};

/** Is this fact allowed by its level's number rule? Used by tests. */
export function followsRule(skill, { op, a, b, n }) {
  if (skill === 4) return n >= 100 && n <= 999;
  return RULES[skill].ops.includes(op) && RULES[skill].ok(op, a, b);
}

function rollFact(skill, { difficulty, format, exclude, rng }) {
  const rule = RULES[skill];
  for (let attempt = 0; attempt < 900; attempt += 1) {
    const op = pick(rng, rule.ops);
    let [a, b] = rule.roll(rng);
    const friendly = format === 'missing' && skill >= 6;
    // Missing-number questions on big numbers use whole tens or hundreds,
    // so they never need a skill he has not met yet.
    if (friendly) b = skill === 8 ? int(rng, 1, 8) * 100 : int(rng, 2, 9) * 10;
    if (!rule.ok(op, a, b)) continue;
    if ((format === 'story' || format === 'picture') && (a < 2 || b < 2)) continue;
    if (attempt < 500 && !friendly && rule.hard(op, a, b) !== difficulty) continue;
    if (attempt < 700 && exclude.has(makeFactKey(op, a, b))) continue;
    return { skill, op, a, b };
  }
  throw new Error(`No question found for skill ${skill}`);
}

function rollPlaceFact({ difficulty, exclude, rng }) {
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const n = int(rng, 100, 999);
    const digits = String(n).split('');
    const zeros = digits.filter((d) => d === '0').length;
    if (zeros !== (difficulty === 3 ? 1 : 0)) continue;
    if (new Set(digits).size !== 3) continue;
    if (attempt < 300 && exclude.has(`place:${n}`)) continue;
    const places = [100, 10, 1].filter((p) => digit(n, p) > 0);
    return { skill: 4, n, place: pick(rng, places) };
  }
  throw new Error('No place value question found');
}

const STORIES = {
  add: [
    (a, b) => `Gully scores ${a} runs, then ${b} more. How many runs is that?`,
    (a, b) => `There are ${a} fans in one stand and ${b} in the other. How many fans?`,
    (a, b) => `One box has ${a} balls. Another has ${b} balls. How many balls altogether?`,
  ],
  sub: [
    (a, b) => `Gully has ${a} balls and loses ${b} of them. How many are left?`,
    (a, b) => `The target is ${a} runs. The team has ${b}. How many more runs are needed?`,
    (a, b) => `${a} fans came. ${b} went home early. How many fans stayed?`,
  ],
};

/** Wrong answers that come from real mistakes, so guessing teaches nothing. */
export function commonMistakes(op, a, b) {
  const answer = compute(op, a, b);
  let column = 0;
  for (const place of [1, 10, 100]) {
    const x = digit(a, place);
    const y = digit(b, place);
    column += place * (op === 'add' ? (x + y) % 10 : Math.abs(x - y));
  }
  const list = [column, answer + 10, answer - 10, answer + 1, answer - 1, answer + 2];
  return [...new Set(list)].filter((n) => n >= 0 && n !== answer);
}

/** Friendly stops when counting up from lo to hi: 27, 30, 60, 62. */
export function countUpStops(lo, hi) {
  const stops = [lo];
  const targets = [
    Math.ceil(lo / 10) * 10,
    Math.ceil(lo / 100) * 100,
    Math.floor(hi / 100) * 100,
    Math.floor(hi / 10) * 10,
    hi,
  ];
  for (const t of targets) {
    if (t > stops[stops.length - 1] && t <= hi) stops.push(t);
  }
  return stops;
}

const gaps = (stops) => stops.slice(1).map((s, i) => Math.abs(s - stops[i]));

function countUpText(stops) {
  const jumps = gaps(stops);
  const parts = jumps.map((j, i) => `${stops[i]} to ${stops[i + 1]} is ${j}.`);
  if (jumps.length > 1) parts.push(`${jumps.join(' + ')} = ${jumps.reduce((x, y) => x + y, 0)}.`);
  return parts.join(' ');
}

const line = (stops, sign, hideLast) => ({
  type: 'line',
  stops,
  jumps: gaps(stops).map((g) => `${sign}${g}`),
  hideLast,
});

const coins = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;

/** Nudge (never gives the answer), picture, full working, and a note for a parent or brother. */
function arithmeticHelp(skill, op, a, b) {
  const answer = compute(op, a, b);
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  const ones = a % 10;

  if (skill === 1) {
    const counted = Array.from({ length: small }, (_, i) => big + i + 1).join(', ');
    return {
      nudge: a === b ? `Both numbers are ${a}. Start at ${a} and count on ${b} more.` : `Start from the bigger number, ${big}. Now count on ${small} more.`,
      picture: { type: 'balls', groups: [a, b], sign: '+' },
      working: `Say ${big}. Then count on: ${counted}. So ${a} + ${b} = ${answer}.`,
      explain: `Put out ${coins(a)}, then ${b} more. Start at ${big} and count the other coins out loud.`,
    };
  }
  if (skill === 2) {
    const need = 10 - big;
    return {
      nudge: `Fill the tray first. How many more does ${big} need to make 10?`,
      picture: { type: 'tray', filled: big, loose: small },
      working: `${big} + ${need} = 10. That leaves ${small - need}. 10 + ${small - need} = ${answer}.`,
      explain: `Make a pile of ${big} coins and a pile of ${small}. Move ${need} across to make 10. Ask how many there are now.`,
    };
  }
  if (op === 'sub' && skill === 3) {
    if (a > 10 && a < 20 && b > ones) {
      const rest = b - ones;
      return {
        nudge: 'Go down to 10 first. How many do you take away to get there?',
        picture: line([a, 10, answer], '−', true),
        working: `${a} − ${ones} = 10. Take ${rest} more. 10 − ${rest} = ${answer}.`,
        explain: `Put out ${coins(a)}. Take ${ones} away to leave 10. Then take ${rest} more. Ask how many are left.`,
      };
    }
    return {
      nudge: `Start at ${a}. Count back ${b} steps.`,
      picture: { type: 'balls', groups: [a], crossed: b },
      working: `Take ${b} away from ${a}. That leaves ${answer}.`,
      explain: `Put out ${coins(a)}. Take ${b} away. Ask how many are left.`,
    };
  }
  if (skill === 5) {
    const ten = op === 'add' ? Math.ceil(a / 10) * 10 : Math.floor(a / 10) * 10;
    const crosses = op === 'add' ? ten > a && ten < answer : ten < a && ten > answer;
    const stops = crosses ? [a, ten, answer] : [a, answer];
    const sign = op === 'add' ? '+' : '−';
    const jumps = gaps(stops);
    let nudge = 'You can stay in the same ten. Just change the ones.';
    if (crosses) nudge = `Jump from ${a} to ${ten} first. How much of the ${b} is left after that?`;
    else if (op === 'add' && answer % 10 === 0) nudge = `Look at the ones: ${ones} + ${b}. They fill a whole ten!`;
    else if (op === 'sub' && ones === 0) nudge = `There are no loose ones in ${a}. Open up one ten. What is 10 − ${b}?`;
    return {
      nudge,
      picture: line(stops, sign, true),
      working: crosses
        ? `${a} ${sign} ${jumps[0]} = ${ten}. Then ${ten} ${sign} ${jumps[1]} = ${answer}.`
        : `${a} ${sign} ${b} = ${answer}.`,
      explain: `Draw a line and mark ${a}. ${crosses ? `Jump to ${ten}, then jump the ${jumps[1]} that is left.` : `Jump ${b} in one go.`}`,
    };
  }
  if (skill === 6) {
    const tens = a - (a % 10) + b - (b % 10);
    const onesSum = (a % 10) + (b % 10);
    return {
      nudge: 'Add the tens. Then add the ones. Then join them.',
      picture: { type: 'blocks', numbers: [a, b], sign: '+' },
      working: `Tens: ${a - (a % 10)} + ${b - (b % 10)} = ${tens}. Ones: ${a % 10} + ${b % 10} = ${onesSum}. ${tens} + ${onesSum} = ${answer}.`,
      explain: `Make ${a} and ${b} with ₹10 notes and ₹1 coins. Put them together.${onesSum > 9 ? ' Swap ten ₹1 coins for a ₹10 note.' : ''} Ask how much there is.`,
    };
  }
  if (op === 'sub') {
    const stops = countUpStops(b, a);
    return {
      nudge: `Count up from ${b} to ${a}. What is your first friendly stop?`,
      picture: line(stops, '+', false),
      working: countUpText(stops),
      explain: `Draw a line from ${b} to ${a}. Make easy jumps: ${stops.join(', then ')}. Add up the jumps.`,
    };
  }
  const columns = [];
  let carry = 0;
  for (const [place, name, next] of [[1, 'Ones', 'ten'], [10, 'Tens', 'hundred'], [100, 'Hundreds', null]]) {
    const sum = digit(a, place) + digit(b, place) + carry;
    const carries = next && sum > 9;
    columns.push(`${name}: ${digit(a, place)} + ${digit(b, place)}${carry ? ' + 1 carried' : ''} = ${sum}.${carries ? ` Write ${sum - 10}, carry 1 ${next}.` : ''}`);
    carry = carries ? 1 : 0;
  }
  return {
    nudge: 'Work from the ones, then the tens, then the hundreds. Did anything carry over?',
    picture: { type: 'column', a, b, op, show: 0 },
    working: `${columns.join(' ')} The answer is ${answer}.`,
    explain: `Write ${a} above ${b} with the digits lined up. Add the ones first. If they make 10 or more, carry 1 to the tens.`,
  };
}

function missingHelp(op, a, b) {
  const total = compute(op, a, b);
  const [lo, hi] = op === 'add' ? [a, total] : [total, a];
  const stops = countUpStops(lo, hi);
  return {
    nudge: `How far is it from ${lo} to ${hi}? Count up in easy jumps.`,
    picture: line(stops, '+', false),
    working: `${countUpText(stops)} The missing number is ${b}.`,
    explain: `Cover the missing number. Start at ${lo} and jump up to ${hi} on a number line. Add up the jumps.`,
  };
}

const PLACE_NAMES = { 100: 'hundreds', 10: 'tens', 1: 'ones' };
const partsOf = (n) => [100, 10, 1].map((p) => digit(n, p) * p).filter(Boolean);

function placeQuestion(fact, format, difficulty, rng) {
  const { n, place } = fact;
  const d = digit(n, place);
  const parts = partsOf(n);
  const said = [100, 10, 1]
    .filter((p) => digit(n, p) > 0)
    .map((p) => `${digit(n, p)} ${digit(n, p) === 1 ? PLACE_NAMES[p].slice(0, -1) : PLACE_NAMES[p]}`)
    .join(' and ');
  const help = {
    nudge: 'Think of three houses: hundreds, tens and ones. Which house does each digit live in?',
    picture: { type: 'blocks', numbers: [n], counts: true },
    working: `${said} make ${n}.`,
    explain: `Make ${n} with ₹100 notes, ₹10 notes and ₹1 coins. Ask what each digit stands for.`,
  };
  const worth = `The ${d} is in the ${PLACE_NAMES[place]} house, so it is worth ${d * place}.`;

  if (format === 'choice') {
    return {
      text: `What is the ${d} worth in ${n}?`,
      input: 'choice',
      answer: String(d * place),
      options: [1, 10, 100].map((p) => String(d * p)),
      help: { ...help, working: worth },
    };
  }
  if (format === 'truefalse') {
    const right = rng() < 0.5;
    const shown = right ? place : pick(rng, [1, 10, 100].filter((p) => p !== place));
    return {
      text: `Gully says: in ${n}, the ${d} is worth ${d * shown}. Is she right?`,
      input: 'truefalse',
      answer: right ? 'yes' : 'no',
      help: { ...help, working: worth },
    };
  }
  if (format === 'missing') {
    const hidden = d * place;
    return {
      eq: `${parts.map((p) => (p === hidden ? '?' : p)).join(' + ')} = ${n}`,
      text: 'Which number is missing?',
      input: 'pad',
      answer: String(hidden),
      help: { ...help, working: worth },
    };
  }
  if (format === 'picture') {
    return { text: 'What number is this?', visual: { type: 'blocks', numbers: [n] }, input: 'pad', answer: String(n), help };
  }
  if (format === 'story') {
    const names = { 100: 'boxes of 100 balls', 10: 'bags of 10 balls', 1: 'loose balls' };
    const things = [100, 10, 1]
      .filter((p) => digit(n, p) > 0)
      .map((p) => {
        const count = digit(n, p);
        return `${count} ${count === 1 ? names[p].replace(/^(boxe|bag|loose ball)s/, (w) => ({ boxes: 'box', bags: 'bag' })[w] ?? 'loose ball') : names[p]}`;
      });
    const listed = things.length > 1 ? `${things.slice(0, -1).join(', ')} and ${things[things.length - 1]}` : things[0];
    return { text: `Gully has ${listed}. How many balls is that?`, input: 'pad', answer: String(n), help };
  }
  if (rng() < 0.3) {
    return {
      text: `Which digit is in the ${PLACE_NAMES[place]} house of ${n}?`,
      input: 'pad',
      answer: String(d),
      help: { ...help, working: `${n} has ${said}. The ${PLACE_NAMES[place]} digit is ${d}.` },
    };
  }
  const shown = difficulty === 1 ? parts : shuffle(parts, rng);
  return { eq: `${shown.join(' + ')} = ?`, input: 'pad', answer: String(n), help };
}

function arithmeticQuestion(fact, format, rng) {
  const { skill, op, a, b } = fact;
  const answer = compute(op, a, b);
  const eq = formatEquation(op, a, b).replace('-', '−');
  const help = arithmeticHelp(skill, op, a, b);
  const base = { eq: `${eq} = ?`, input: 'pad', answer: String(answer), help };

  if (format === 'missing') {
    return {
      eq: `${a} ${op === 'add' ? '+' : '−'} ? = ${answer}`,
      text: 'Which number is missing?',
      input: 'pad',
      answer: String(b),
      help: missingHelp(op, a, b),
    };
  }
  if (format === 'story') {
    return {
      ...base,
      eq: null,
      text: pick(rng, STORIES[op])(a, b),
      help: { ...help, nudge: `${op === 'add' ? 'Joining together means add.' : 'Finding how many are left, or still needed, means take away.'} Try ${eq}. ${help.nudge}` },
    };
  }
  if (format === 'picture') {
    return op === 'add'
      ? { ...base, eq: null, text: 'How many balls are there?', visual: { type: 'balls', groups: [a, b] } }
      : { ...base, eq: null, text: 'How many balls are not crossed out?', visual: { type: 'balls', groups: [a], crossed: b } };
  }
  if (format === 'truefalse') {
    const right = rng() < 0.5;
    const shown = right ? answer : commonMistakes(op, a, b)[0];
    return {
      eq: `${eq} = ${shown}`,
      text: 'Gully says this. Is she right?',
      input: 'truefalse',
      answer: right ? 'yes' : 'no',
      help: { ...help, nudge: `Work it out yourself, then compare. ${help.nudge}` },
    };
  }
  if (format === 'choice') {
    const options = shuffle([answer, ...commonMistakes(op, a, b).slice(0, 3)], rng).map(String);
    return { ...base, input: 'choice', options };
  }
  return base;
}

/**
 * Build one question. Pass `fact` to bring back a specific fact he missed.
 * format: straight | missing | picture | story | truefalse | choice
 */
export function makeSumQuestion({ skill, format = 'straight', difficulty = 2, fact = null, exclude = new Set(), rng = Math.random, id = 'q' }) {
  const usedFact =
    fact ??
    (skill === 4
      ? rollPlaceFact({ difficulty, exclude, rng })
      : rollFact(skill, { difficulty, format, exclude, rng }));
  const body =
    skill === 4
      ? placeQuestion(usedFact, format, difficulty, rng)
      : arithmeticQuestion(usedFact, format, rng);
  return {
    id,
    skill,
    format,
    difficulty,
    fact: usedFact,
    factKey: skill === 4 ? `place:${usedFact.n}` : makeFactKey(usedFact.op, usedFact.a, usedFact.b),
    ...body,
  };
}
