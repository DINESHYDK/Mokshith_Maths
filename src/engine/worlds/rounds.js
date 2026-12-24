/**
 * Builds the questions for each round, the boss weighting and the boss clock.
 * Pure module.
 */
import { makeFactKey } from '../schemas.js';
import { bossMatch, levelsOf, makeQuestion, skillOf, skillsOf, worldOfSkill } from './levels.js';
import { TOPIC_PACE } from './topics/index.js';
import { topicKey } from './topics/kit.js';
import { shuffle } from './world1.js';
import { timesFormats } from './world2.js';

export const ROUND_SIZE = {
  learn: 5,
  reteach: 5,
  practice: 10,
  tuneup: 5,
  goal: 10,
  bosstune: 10,
};
/** Two easy starts, no more than two hard ones together, and an easy finish. */
const PACING = {
  5: [1, 1, 2, 2, 1],
  10: [1, 1, 2, 2, 3, 2, 3, 2, 2, 1],
  8: [1, 1, 2, 3, 2, 3, 2, 1],
  15: [1, 1, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 2, 1],
  25: [1, 1, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 1, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 2, 1],
};

const bag = (counts) => Object.entries(counts).flatMap(([format, n]) => Array(n).fill(format));

function formatsFor(skill, kind) {
  if (worldOfSkill(skill) === 2) return bag(timesFormats(skill, kind));
  // Topics bring their own question types, so here a format only decides how he answers.
  if (worldOfSkill(skill) > 2) return bag(kind === 'goal' ? { straight: 9, choice: 1 } : { straight: 7, choice: 2, truefalse: 1 });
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

/** World 1 brings in new question types slowly. Later worlds use them all. */
function allows(skill, format) {
  if (worldOfSkill(skill) === 1) return format === 'choice' ? skill >= 4 : format === 'truefalse' ? skill >= 3 : true;
  return format !== 'missing' || skill < 17; // that would be long division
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
      else if (roll < 0.32) format = allows(skill, 'missing') ? 'missing' : 'straight';
      else if (roll < 0.46 && allows(skill, 'choice') && choices < 2) format = 'choice';
      else if (roll < 0.58 && allowTrueFalse && allows(skill, 'truefalse') && trueFalse < 2) format = 'truefalse';
    }
    if (format === 'choice') choices += 1;
    if (format === 'truefalse') trueFalse += 1;
    return { skill, format, difficulty: pacing[i] };
  });
}

/**
 * Boss weighting: each skill appears at least 3 times, or twice in the shorter matches. The other questions
 * lean towards skills with fewer stars.
 */
export function planBoss(starsBySkill, level) {
  const skills = skillsOf(level.world);
  const weights = skills.map((s) => 4 - Math.min(3, Math.max(1, starsBySkill[s] ?? 1)));
  const { total } = bossMatch(level);
  const least = total >= 30 ? 3 : 2;
  const spare = total - skills.length * least;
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
  return Object.fromEntries(skills.map((s, i) => [s, least + extra[i]]));
}

/** Deal the skills evenly into the innings. */
export function dealInnings(counts, innings = 3) {
  const all = Object.entries(counts).flatMap(([s, n]) => Array(n).fill(Number(s)));
  return Array.from({ length: innings }, (_, k) => all.filter((_, i) => i % innings === k));
}

const DEFAULT_PACE = {
  1: 6000, 2: 8000, 3: 8000, 4: 10000, 5: 10000, 6: 15000, 7: 18000, 8: 26000,
  11: 6000, 12: 8000, 13: 8000, 14: 10000, 15: 10000, 16: 9000, 17: 22000, 18: 45000,
  ...TOPIC_PACE,
};

/** Usual time for one question of this skill. */
export const paceOf = (skill) => DEFAULT_PACE[skill];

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
 * @param now     decides which missed facts are ready to come back
 */
export function generateRound({ level, kind, record = {}, tricky = [], skills = null, rng = Math.random, now = Date.now() }) {
  const prefix = `${level.id}-${kind}`;
  if (kind === 'innings') return build(mixedSlots(skills, { allowTrueFalse: false, rng }), rng, prefix);

  if (kind === 'bosstune') {
    const weak = record.weak?.length ? record.weak : skillsOf(level.world).slice(-2);
    const list = Array.from({ length: 10 }, (_, i) => weak[i % weak.length]);
    return build(mixedSlots(list, { allowTrueFalse: false, rng }), rng, prefix);
  }

  const missed = (record.missed ?? []).slice(0, 3);

  // Missed facts that have rested long enough go first.
  const due = shuffle(tricky.filter((f) => isDue(f, now)), rng);

  if (level.kind === 'mixed') {
    const own = skillsOf(level.world);
    if (kind === 'tuneup' || kind === 'reteach') {
      const pool = missed.length ? missed.map((f) => f.skill) : own.slice(4, 7);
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
    // From World 2 the two extra questions are the harder skills of earlier worlds.
    const older = Array.from({ length: level.world - 1 }, (_, i) => skillsOf(i + 1).slice(-4)).flat();
    const extras = shuffle(older.length ? older : own, rng).slice(0, 2);
    const list = [...own, ...extras];
    // The long practice match in World 10 goes round its skills until it is full.
    if (kind === 'goal') while (list.length < (level.goalSize ?? 0)) list.push(own[list.length % own.length]);
    const slots = mixedSlots(list, { allowTrueFalse: kind === 'practice', rng });
    if (kind === 'practice') {
      // Bring back up to two tricky facts, never next to each other.
      const spots = [3, 6];
      [...due, ...shuffle(tricky.filter((f) => !due.includes(f)), rng)].slice(0, 2).forEach((f, i) => {
        slots[spots[i]] = { skill: f.skill, fact: f, factKey: keyOf(f), format: 'straight', difficulty: 2 };
      });
    }
    return build(slots, rng, prefix);
  }

  const skill = skillOf(level);
  const count = ROUND_SIZE[kind];
  let formats = Array(5).fill('straight');
  if (count !== 5) formats = placeFormats(formatsFor(skill, kind), rng);
  // Place value sums all look alike, so its lessons practise each idea a different way.
  else if (skill === 4 && kind !== 'tuneup') formats = ['straight', 'choice', 'missing', 'picture', 'straight'];
  const slots = PACING[count].map((difficulty, i) => ({ skill, difficulty, format: formats[i] }));
  if (kind === 'tuneup') {
    missed.forEach((f, i) => {
      slots[i + 1] = { skill: f.skill ?? skill, fact: f, factKey: keyOf(f), format: 'straight', difficulty: 2 };
    });
  }
  if (kind === 'practice' && level.world > 1) {
    // Two questions look back, so old tricks stay fresh: missed facts first, then earlier levels.
    const earlier = levelsOf(level.world).slice(0, level.num - 1).map(skillOf);
    [3, 6].forEach((spot, i) => {
      const f = due[i];
      if (f) slots[spot] = { skill: f.skill, fact: f, factKey: keyOf(f), format: 'straight', difficulty: 2 };
      else if (earlier.length) slots[spot] = { skill: shuffle(earlier, rng)[0], format: 'straight', difficulty: 2 };
    });
  }
  return build(slots, rng, prefix);
}

const DAY = 24 * 60 * 60 * 1000;
const REST_DAYS = [1, 3, 7]; // after a miss, then after each time he gets it right

export function isDue(fact, now) {
  const seen = Date.parse(fact.lastSeenAt ?? '');
  return Number.isFinite(seen) && now - seen >= (REST_DAYS[fact.fastCorrectStreak ?? 0] ?? 7) * DAY;
}

function keyOf(f) {
  if (f.v) return topicKey(f);
  return f.skill === 4 ? `place:${f.n}` : makeFactKey(f.op, f.a, f.b);
}
