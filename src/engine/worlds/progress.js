/**
 * Goal-based progress: which round comes next, stars, and what happens after a miss.
 * Pure module. Records live in profile.worldProgress[levelId].
 */
import { bossMatch, levelsOf, skillOf } from './levels.js';
import { WORLDS } from './themes.js';
import { dealInnings, measurePace, planBoss } from './rounds.js';

export function getRecord(worldProgress, levelId) {
  return { stars: 0, queue: null, goalMisses: 0, missed: [], plays: 0, ...(worldProgress?.[levelId] ?? {}) };
}

/** 80% opens the next level, 90% is two stars, 100% is three. */
export function starsFor(correct, total) {
  if (!total || correct / total < 0.8) return 0;
  if (correct === total) return 3;
  return correct / total >= 0.9 ? 2 : 1;
}

/** Opens every built level without marking any as played. Only playtest profiles have this. */
export const UNLOCK_ALL = { unlockAll: true };

export function getWorldLevelStatus(level, worldProgress) {
  if (getRecord(worldProgress, level.id).stars > 0) return 'completed';
  if (worldProgress?.unlockAll) return 'current';
  if (level.num === 1) return isWorldOpen(worldProgress, level.world) ? 'current' : 'locked';
  const prev = levelsOf(level.world)[level.num - 2];
  return getRecord(worldProgress, prev.id).stars > 0 ? 'current' : 'locked';
}

/** Stars in one world, or in all of them. */
export const getWorldStars = (worldProgress, world = null) =>
  (world ? levelsOf(world) : WORLDS.flatMap((w) => levelsOf(w.num))).reduce((sum, l) => sum + getRecord(worldProgress, l.id).stars, 0);

/** A world is cleared once its boss is beaten. */
export function isWorldCleared(worldProgress, world) {
  const boss = levelsOf(world).at(-1);
  return Boolean(boss) && getRecord(worldProgress, boss.id).stars > 0;
}

export const isWorldOpen = (worldProgress, world) =>
  levelsOf(world).length > 0 && (world === 1 || Boolean(worldProgress?.unlockAll) || isWorldCleared(worldProgress, world - 1));

/** The map starts at the first open world he has not cleared, or the newest one if he cleared them all. */
export function getCurrentWorld(worldProgress) {
  const open = WORLDS.filter((w) => isWorldOpen(worldProgress, w.num));
  return (open.find((w) => !isWorldCleared(worldProgress, w.num)) ?? open.at(-1)).num;
}

/** Gully's growth stage: she grows when a world's boss is beaten. */
export const getGullyStage = (worldProgress) =>
  Math.min(WORLDS.length, 1 + (WORLDS.findLast((w) => isWorldCleared(worldProgress, w.num))?.num ?? 0));

/** Her stage inside one world. Until its boss is beaten she is at that world's stage. */
export const getStageInWorld = (worldProgress, world) =>
  isWorldCleared(worldProgress, world) ? getGullyStage(worldProgress) : world;

/** Rounds still to play. A cleared level goes straight back to its goal match. */
export function getQueue(level, record) {
  if (record.queue?.length) return record.queue;
  if (record.stars > 0) return level.kind === 'boss' ? [...level.rounds] : ['goal'];
  return [...level.rounds];
}

const bySkill = (worldProgress, world, field) =>
  Object.fromEntries(
    levelsOf(world).filter((l) => !l.kind).map((l) => [skillOf(l), worldProgress?.[l.id]?.[field] ?? undefined])
  );

export const getStarsBySkill = (worldProgress, world) => bySkill(worldProgress, world, 'stars');
export const getPaceBySkill = (worldProgress, world) => bySkill(worldProgress, world, 'paceMs');

/** Current boss match, or a fresh one weighted by his stars. */
export function getBossRun(level, record, worldProgress) {
  return (
    record.boss ?? {
      innings: dealInnings(planBoss(getStarsBySkill(worldProgress, level.world), level), level.rounds.length),
      played: 0,
      correct: 0,
      beatClock: true,
      wrong: {},
    }
  );
}

/**
 * Apply one finished round to a level's record.
 * `extra` rounds (practice on a cleared level) never change the path.
 */
export function finishRound({ level, record, kind, extra = false, results, beatClock = false, bossRun = null }) {
  const total = results.length;
  const correct = results.filter((r) => r.correctFirstTry).length;
  const next = { ...record, plays: (record.plays ?? 0) + 1 };
  const base = { kind, correct, total, stars: 0, newStars: 0, suggestHelp: false };

  if (!level.kind && (kind === 'practice' || kind === 'goal')) {
    const pace = measurePace(results.filter((r) => level.mix || r.skill === skillOf(level)));
    if (pace) next.paceMs = record.paceMs ? Math.round((record.paceMs + pace) / 2) : pace;
  }
  if (extra) return { record: next, outcome: { ...base, type: 'extra' } };

  const queue = getQueue(level, record).slice(1);
  const wasCleared = record.stars > 0;
  next.queue = queue;

  if (kind === 'innings') {
    const wrong = { ...bossRun.wrong };
    for (const r of results) if (!r.correctFirstTry) wrong[r.skill] = (wrong[r.skill] ?? 0) + 1;
    const run = {
      ...bossRun,
      played: bossRun.played + 1,
      correct: bossRun.correct + correct,
      beatClock: bossRun.beatClock && beatClock,
      wrong,
    };
    if (run.played < level.rounds.length) {
      next.boss = run;
      return { record: next, outcome: { ...base, type: 'innings', played: run.played, runCorrect: run.correct, beatClock } };
    }

    next.boss = null;
    const stars = starsFor(run.correct, bossMatch(level).total);
    const outcome = { ...base, correct: run.correct, total: bossMatch(level).total, stars, beatClock: run.beatClock };
    if (stars > 0) {
      next.queue = [];
      next.weak = [];
      next.goalMisses = 0;
      next.stars = Math.max(record.stars, stars);
      // The clock only ever decides the trophy, never the win.
      next.speedTrophy = Boolean(record.speedTrophy || run.beatClock);
      return {
        record: next,
        outcome: { ...outcome, type: 'bossWon', firstClear: record.stars === 0, newStars: next.stars - record.stars, newTrophy: run.beatClock && !record.speedTrophy },
      };
    }
    next.weak = Object.entries(wrong)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 2)
      .map(([s]) => Number(s));
    next.goalMisses = record.goalMisses + 1;
    next.queue = wasCleared ? [] : ['bosstune', ...level.rounds];
    return { record: next, outcome: { ...outcome, type: 'bossLost', weak: next.weak, suggestHelp: next.goalMisses >= 2 } };
  }

  if (kind !== 'goal') return { record: next, outcome: { ...base, type: 'next' } };

  const stars = starsFor(correct, total);
  if (stars > 0) {
    next.queue = [];
    next.missed = [];
    next.goalMisses = 0;
    next.stars = Math.max(record.stars, stars);
    return {
      record: next,
      outcome: { ...base, type: 'cleared', stars, newStars: next.stars - record.stars, firstClear: !wasCleared },
    };
  }

  next.missed = results.filter((r) => !r.correctFirstTry).map((r) => r.fact);
  next.goalMisses = record.goalMisses + 1;
  const suggestHelp = next.goalMisses >= 2;
  if (correct >= total * 0.6) {
    next.queue = ['tuneup', 'goal'];
    return { record: next, outcome: { ...base, type: 'close', suggestHelp } };
  }
  next.queue = ['reteach', 'practice', 'goal'];
  return { record: next, outcome: { ...base, type: 'anotherWay', suggestHelp } };
}
