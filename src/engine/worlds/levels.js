/** Every playable level, and the one place that knows which world makes which question. */
import { WORLD_1_LEVELS, makeSumQuestion } from './world1.js';
import { WORLD_2_LEVELS, makeTimesQuestion } from './world2.js';

const BY_WORLD = { 1: WORLD_1_LEVELS, 2: WORLD_2_LEVELS };

/** Levels of a world. Worlds that are not built yet have none. */
export const levelsOf = (world) => BY_WORLD[world] ?? [];

/** Skill numbers never repeat between worlds: World 1 has 1-8, World 2 has 11-18. */
export const skillOf = (level) => (level.world - 1) * 10 + level.num;
export const skillsOf = (world) => levelsOf(world).filter((l) => !l.kind).map(skillOf);
export const worldOfSkill = (skill) => Math.floor((skill - 1) / 10) + 1;

/** Boss match size and goal: 3 innings, and 80% to win. */
export function bossMatch(level) {
  const size = level.inningsSize;
  return { size, total: size * 3, goal: Math.ceil(size * 3 * 0.8) };
}

/**
 * Build one question. Pass `fact` to bring back a specific fact he missed.
 * format: straight | missing | picture | story | truefalse | choice
 */
export function makeQuestion({ skill, format = 'straight', difficulty = 2, fact = null, exclude = new Set(), rng = Math.random, id = 'q' }) {
  const make = worldOfSkill(skill) === 1 ? makeSumQuestion : makeTimesQuestion;
  return make({ skill, format, difficulty, fact, exclude, rng, id });
}
