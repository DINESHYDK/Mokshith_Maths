/**
 * Builds the questions for each round, the boss weighting and the boss clock.
 * Pure module.
 */
import { SKILLS, makeQuestion, shuffle } from './world1.js';

export const ROUND_SIZE = {
  learn: 5,
  reteach: 5,
  practice: 10,
  tuneup: 5,
  goal: 10,
  innings: 15,
  bosstune: 10,
};
export const BOSS_TOTAL = 45;
export const BOSS_GOAL = 36;
export const GOAL_CORRECT = 8;

/** Two easy starts, no more than two hard ones together, and an easy finish. */
const PACING = {
  5: [1, 1, 2, 2, 1],
  10: [1, 1, 2, 2, 3, 2, 3, 2, 2, 1],
  15: [1, 1, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 2, 1],
};

const bag = (counts) => Object.entries(counts).flatMap(([format, n]) => Array(n).fill(format));

function formatsFor(skill, kind) {
  if (kind === 'learn' || kind === 'reteach' || kind === 'tuneup') return bag({ straight: 5 });
  if (kind === 'goal') {
    if (skill <= 3) return bag({ straight: 5, missing: 2, picture: 1, story: 2 });
    if (skill === 4) return bag({ straight: 4, missing: 2, picture: 1, story: 1, choice: 2 });
    return bag({ straight: 5, missing: 2, story: 2, choice: 1 });
  }
  if (skill <= 2) return bag({ straight: 5, missing: 1, picture: 2, story: 2 });
  if (skill === 3) return bag({ straight: 4, missing: 1, picture: 1, story: 2, truefalse: 2 });
  if (skill === 4) return bag({ straight: 4, missing: 1, picture: 1, story: 1, truefalse: 1, choice: 2 });
  return bag({ straight: 4, missing: 1, story: 1, truefalse: 2, choice: 2 });
}

/** Easy slots (first two and last) are always plain questions. */
function placeFormats(formats, rng) {
  const rest = [...formats];
  for (let i = 0; i < 3; i += 1) rest.splice(rest.indexOf('straight'), 1);
  return ['straight', 'straight', ...shuffle(rest, rng), 'straight'];
}

function build(slots, rng, prefix) {
  const exclude = new Set(slots.filter((s) => s.factKey).map((s) => s.factKey));
  return slots.map((slot, i) => {
    const q = makeQuestion({ ...slot, exclude, rng, id: `${prefix}-${i + 1}` });
    exclude.add(q.factKey);
    return q;
  });
}

/** Put the gentlest skills in the two opening slots and the last slot. */
function sandwichSkills(skills, rng) {
  const sorted = [...skills].sort((x, y) => x - y);
  const easy = sorted.splice(0, 3);
  return [easy[0], easy[1], ...shuffle(sorted, rng), easy[2]];
}

function mixedSlots(skills, { allowTrueFalse, rng }) {
  const pacing = PACING[skills.length];
  const ordered = sandwichSkills(skills, rng);
  let choices = 0;
  let trueFalse = 0;
  return ordered.map((skill, i) => {
    const last = i === ordered.length - 1;
    let format = 'straight';
    if (i > 1 && !last) {
      const roll = rng();
      if (roll < 0.17) format = 'story';
      else if (roll < 0.32) format = 'missing';
      else if (roll < 0.46 && skill >= 4 && choices < 2) format = 'choice';
      else if (roll < 0.58 && allowTrueFalse && skill >= 3 && trueFalse < 2) format = 'truefalse';
    }
    if (format === 'choice') choices += 1;
    if (format === 'truefalse') trueFalse += 1;
    return { skill, format, difficulty: pacing[i] };
  });
}

/**
 * Boss weighting: each skill appears at least 3 times. The other 21 questions
 * lean towards skills with fewer stars.
 */
export function planBoss(starsBySkill = {}) {
  const weights = SKILLS.map((s) => 4 - Math.min(3, Math.max(1, starsBySkill[s] ?? 1)));
  const spare = BOSS_TOTAL - SKILLS.length * 3;
  const sum = weights.reduce((x, y) => x + y, 0);
  const exact = weights.map((w) => (spare * w) / sum);
  const extra = exact.map(Math.floor);
  let left = spare - extra.reduce((x, y) => x + y, 0);
  const order = exact.map((e, i) => [e - Math.floor(e), i]).sort((x, y) => y[0] - x[0] || y[1] - x[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    extra[i] += 1;
    left -= 1;
  }
  return Object.fromEntries(SKILLS.map((s, i) => [s, 3 + extra[i]]));
}

/** Deal the 45 skills evenly into three innings of 15. */
export function dealInnings(counts) {
  const all = SKILLS.flatMap((s) => Array(counts[s]).fill(s));
  return [0, 1, 2].map((k) => all.filter((_, i) => i % 3 === k));
}

const DEFAULT_PACE = { 1: 6000, 2: 8000, 3: 8000, 4: 10000, 5: 10000, 6: 15000, 7: 18000, 8: 26000 };

/** Boss clock: his own pace for each skill plus 25%. */
export function inningsTimeMs(skills, paceBySkill = {}) {
  const total = skills.reduce((sum, s) => {
    const pace = Math.min(60000, Math.max(5000, paceBySkill[s] ?? DEFAULT_PACE[s]));
    return sum + pace * 1.25;
  }, 0);
  return Math.round(total / 1000) * 1000;
}

/** Average time of his first-try answers, with long pauses trimmed. */
export function measurePace(results) {
  const times = results
    .filter((r) => r.correctFirstTry && r.responseMs > 0)
    .map((r) => r.responseMs)
    .sort((x, y) => x - y);
  if (times.length < 3) return null;
  const cap = times[Math.floor(times.length / 2)] * 3;
  return Math.round(times.reduce((sum, t) => sum + Math.min(t, cap), 0) / times.length);
}

/**
 * @param level   level definition
 * @param kind    learn | reteach | practice | tuneup | goal | innings | bosstune
 * @param record  saved progress for this level
 * @param tricky  facts he missed earlier, each with a `skill`
 * @param skills  skill numbers for this innings
 */
export function generateRound({ level, kind, record = {}, tricky = [], skills = null, rng = Math.random }) {
  const prefix = `${level.id}-${kind}`;
  if (kind === 'innings') return build(mixedSlots(skills, { allowTrueFalse: false, rng }), rng, prefix);

  if (kind === 'bosstune') {
    const weak = record.weak?.length ? record.weak : [7, 8];
    const list = Array.from({ length: 10 }, (_, i) => weak[i % weak.length]);
    return build(mixedSlots(list, { allowTrueFalse: false, rng }), rng, prefix);
  }

  const missed = (record.missed ?? []).slice(0, 3);

  if (level.kind === 'mixed') {
    if (kind === 'tuneup' || kind === 'reteach') {
      const pool = missed.length ? missed.map((f) => f.skill) : [5, 6, 7];
      return build(
        PACING[5].map((difficulty, i) => {
          const again = i > 0 && i < 4 ? missed[i - 1] : null;
          return again
            ? { skill: again.skill, fact: again, factKey: keyOf(again), difficulty }
            : { skill: pool[i % pool.length], difficulty };
        }),
        rng,
        prefix
      );
    }
    const extras = shuffle(SKILLS, rng).slice(0, 2);
    const slots = mixedSlots([...SKILLS, ...extras], { allowTrueFalse: kind === 'practice', rng });
    if (kind === 'practice') {
      // Bring back up to two tricky facts, never next to each other.
      const spots = [3, 6];
      shuffle(tricky, rng).slice(0, 2).forEach((f, i) => {
        slots[spots[i]] = { skill: f.skill, fact: f, factKey: keyOf(f), format: 'straight', difficulty: 2 };
      });
    }
    return build(slots, rng, prefix);
  }

  const skill = level.num;
  const count = ROUND_SIZE[kind];
  let formats = Array(5).fill('straight');
  if (count !== 5) formats = placeFormats(formatsFor(skill, kind), rng);
  // Place value sums all look alike, so its lessons practise each idea a different way.
  else if (skill === 4 && kind !== 'tuneup') formats = ['straight', 'choice', 'missing', 'picture', 'straight'];
  const slots = PACING[count].map((difficulty, i) => ({ skill, difficulty, format: formats[i] }));
  if (kind === 'tuneup') {
    missed.forEach((f, i) => {
      slots[i + 1] = { skill, fact: f, factKey: keyOf(f), format: 'straight', difficulty: 2 };
    });
  }
  return build(slots, rng, prefix);
}

function keyOf(f) {
  return f.skill === 4 ? `place:${f.n}` : `${f.op}:${f.a}${f.op === 'add' ? '+' : '-'}${f.b}`;
}
