import { getQueue } from '../../engine/index.js';

const NAMES = {
  learn: 'Learn',
  reteach: 'Learn it another way',
  practice: 'Net practice',
  tuneup: 'Quick practice',
  goal: 'Goal match',
  bosstune: 'Boss practice',
};

/** "Net practice 2 of 3" when a level has more than one. */
export function roundName(level, record, kind) {
  if (kind === 'innings' && level.rounds.length === 1) return 'The final';
  if (kind === 'innings') return `Innings ${(record.boss?.played ?? 0) + 1} of 3`;
  if (kind === 'practice' && !(record.stars > 0)) {
    const total = level.rounds.filter((r) => r === 'practice').length;
    const left = getQueue(level, record).filter((r) => r === 'practice').length;
    if (total > 1 && left > 0 && !record.goalMisses) return `${NAMES.practice} ${total - left + 1} of ${total}`;
  }
  return NAMES[kind];
}
