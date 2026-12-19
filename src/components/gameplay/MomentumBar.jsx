import { Flame } from 'lucide-react';

/**
 * Momentum & Combo Bar
 * Shows round progress in electric lime/green and ignites a yellow combo badge on streaks.
 */
export function MomentumBar({ current = 0, total = 10, combo = 0, phase = 'warmup' }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (current / total) * 100)) : 0;
  const multiplier = combo >= 6 ? '3×' : combo >= 3 ? '2×' : null;

  return (
    <div className="momentum">
      <div className="momentum__meta">
        <span className="momentum__count">
          Q {Math.min(current + 1, total)} / {total}
        </span>
        <span className={`momentum__phase momentum__phase--${phase}`}>
          {phase === 'warmup'
            ? 'Easy Start'
            : phase === 'placement'
              ? 'Warm-Up'
              : phase === 'finisher'
                ? 'Finish Strong'
                : 'Challenge'}
        </span>
        <span className={`momentum__combo ${combo >= 3 ? 'momentum__combo--hot' : ''}`}>
          <Flame size={14} strokeWidth={2.6} aria-hidden="true" />
          {multiplier ? `${multiplier} • ` : ''}
          {combo}
        </span>
      </div>

      <div
        className="momentum__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label="Round progress"
      >
        <div className="momentum__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
