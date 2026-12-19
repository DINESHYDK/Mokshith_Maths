/**
 * Pure Instant-Match Input Evaluator, Forgiving Daily Streak (Freeze Shield),
 * and Micro-Win Celebration Picker.
 */

/**
 * Evaluate typed digits against the correct numeric answer.
 * - 'empty': no input yet
 * - 'match': exact match — auto-accept immediately (no Enter key required!)
 * - 'partial': valid prefix so far (e.g., typed "5" for answer "56")
 * - 'mismatch': cannot match answer (gentle shake + mental-math hint!)
 */
export function evaluateInstantMatch(typedInput, correctAnswer) {
  const cleanTyped = String(typedInput ?? '').trim();
  const target = String(correctAnswer);

  if (cleanTyped.length === 0) return 'empty';
  if (cleanTyped === target) return 'match';

  // Accept leading zeros only if they match length? Better: disallow diverging prefix immediately
  if (target.startsWith(cleanTyped) && cleanTyped.length < target.length) {
    return 'partial';
  }

  return 'mismatch';
}

/**
 * Compute day difference between two YYYY-MM-DD strings.
 */
function diffCalendarDays(prevDateStr, nextDateStr) {
  const [py, pm, pd] = prevDateStr.split('-').map(Number);
  const [ny, nm, nd] = nextDateStr.split('-').map(Number);
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const nextUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((nextUtc - prevUtc) / (1000 * 60 * 60 * 24));
}

/**
 * Update daily streak with an automatic 1-day Freeze Shield.
 * Missing 1 busy school day uses the shield instead of wiping the streak to 0!
 */
export function updateDailyStreak(streakState, todayDateStr) {
  const prev = streakState ?? {
    current: 0,
    longest: 0,
    lastPlayedDate: null,
    freezeShieldAvailable: true,
    freezeUsedDate: null,
  };

  if (!prev.lastPlayedDate) {
    return {
      current: 1,
      longest: Math.max(1, prev.longest),
      lastPlayedDate: todayDateStr,
      freezeShieldAvailable: true,
      freezeUsedDate: null,
      shieldSavedStreak: false,
    };
  }

  const gapDays = diffCalendarDays(prev.lastPlayedDate, todayDateStr);

  // Same day play (or clock edge): keep streak
  if (gapDays <= 0) {
    return { ...prev, shieldSavedStreak: false };
  }

  // Consecutive day: increment and recharge shield
  if (gapDays === 1) {
    const current = prev.current + 1;
    return {
      current,
      longest: Math.max(current, prev.longest),
      lastPlayedDate: todayDateStr,
      freezeShieldAvailable: true,
      freezeUsedDate: prev.freezeUsedDate,
      shieldSavedStreak: false,
    };
  }

  // Missed exactly 1 day (gap of 2 calendar days): auto-use Freeze Shield!
  if (gapDays === 2 && prev.freezeShieldAvailable) {
    const current = prev.current + 1;
    return {
      current,
      longest: Math.max(current, prev.longest),
      lastPlayedDate: todayDateStr,
      freezeShieldAvailable: false,
      freezeUsedDate: todayDateStr,
      shieldSavedStreak: true,
    };
  }

  // Missed > 1 day or shield already spent: gentle fresh start
  return {
    current: 1,
    longest: Math.max(1, prev.longest),
    lastPlayedDate: todayDateStr,
    freezeShieldAvailable: true,
    freezeUsedDate: null,
    shieldSavedStreak: false,
  };
}

/**
 * Always highlight a real, encouraging personal micro-win at round summary.
 */
export function pickMicroWin({
  totalDurationMs = 0,
  previousBestMs = null,
  maxCombo = 0,
  opStats = {},
  nemesisDefeatedCount = 0,
  accuracy = 0,
}) {
  if (nemesisDefeatedCount > 0) {
    return nemesisDefeatedCount === 1
      ? 'NEMESIS DEFEATED!'
      : `${nemesisDefeatedCount} NEMESIS FACTS DEFEATED!`;
  }

  if (previousBestMs !== null && totalDurationMs > 0 && totalDurationMs < previousBestMs) {
    const savedSec = ((previousBestMs - totalDurationMs) / 1000).toFixed(1);
    return `${savedSec}s faster than your best!`;
  }

  const perfectOp = Object.entries(opStats).find(
    ([, stats]) => stats.total >= 2 && stats.correct === stats.total
  );
  if (perfectOp) {
    const names = { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication' };
    return `100% on ${names[perfectOp[0]] ?? perfectOp[0]}!`;
  }

  if (maxCombo >= 4) {
    return `Longest streak: ${maxCombo}!`;
  }

  if (accuracy >= 0.9) {
    return 'Super sharp focus!';
  }

  return 'Every round makes your brain faster!';
}
