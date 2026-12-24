/** Every playable level, and the one place that knows which world makes which question. */
import { WORLD_1_LEVELS, followsRule, makeSumQuestion } from './world1.js';
import { WORLD_2_LEVELS, followsTableRule, makeTimesQuestion } from './world2.js';
import { TOPIC_LEVELS, topicOf } from './topics/index.js';
import { makeTopicQuestion } from './topics/kit.js';

const BY_WORLD = { 1: WORLD_1_LEVELS, 2: WORLD_2_LEVELS, ...TOPIC_LEVELS };

/** Levels of a world. Worlds that are not built yet have none. */
export const levelsOf = (world) => BY_WORLD[world] ?? [];

/** Skill numbers never repeat between worlds: World 1 has 1-10, World 2 has 11-20, and so on. */
export const skillOf = (level) => (level.world - 1) * 10 + level.num;
export const skillsOf = (world) => levelsOf(world).filter((l) => !l.kind).map(skillOf);
export const worldOfSkill = (skill) => Math.floor((skill - 1) / 10) + 1;

/** The first skill whose number rule fits a plain sum. Null if none does. Used to sort old Arcade misses. */
export const skillOfSum = (fact) =>
  (fact.op === 'mul'
    ? [11, 12, 13, 14, 15, 16, 17, 18].find((s) => followsTableRule(s, fact))
    : [1, 2, 3, 5, 6, 7, 8].find((s) => followsRule(s, fact))) ?? null;

/** Boss match size and goal: 80% to win. World 10 has one long innings, the others have 3. */
export function bossMatch(level) {
  const size = level.inningsSize;
  const innings = level.rounds.length;
  return { size, innings, total: size * innings, goal: Math.ceil(size * innings * 0.8) };
}

/**
 * Build one question. Pass `fact` to bring back a specific fact he missed.
 * format: straight | missing | picture | story | truefalse | choice
 */
export function makeQuestion({ skill, format = 'straight', difficulty = 2, fact = null, exclude = new Set(), rng = Math.random, id = 'q' }) {
  const topic = topicOf(skill);
  if (topic?.mix) {
    // A mix borrows a skill from an earlier world, and the question keeps that skill's number.
    const from = topic.mix[Math.floor(rng() * topic.mix.length)];
    const kept = worldOfSkill(from) > 2 ? format : 'straight';
    return makeQuestion({ skill: from, format: kept, difficulty, exclude, rng, id });
  }
  if (topic) return makeTopicQuestion(topic, { skill, format, difficulty, fact, exclude, rng, id });
  const make = worldOfSkill(skill) === 1 ? makeSumQuestion : makeTimesQuestion;
  return make({ skill, format, difficulty, fact, exclude, rng, id });
}
