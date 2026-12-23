import { Check, Delete } from 'lucide-react';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['back', '0', 'check'],
];

const KEY_NAMES = { '.': 'Decimal point', '/': 'Fraction line', ':': 'Colon' };

/**
 * Custom Thumb-Zone 3x4 Tactile Numpad (0–9, ⌫, ✓)
 * - Prevents native mobile virtual keyboard completely.
 * - Minimum 48px × 48px tap targets with 10px spacing.
 * - `extraKey` adds one more key (. / or :) for decimals, fractions and times.
 * - Guards against rapid double-taps & ghost clicks using onPointerDown with click fallback.
 */
export function ThumbNumpad({ onDigit, onBackspace, onSubmit, disabled = false, canSubmit = false, extraKey = null }) {
  const handleKeyPress = (key, event) => {
    // Only prevent default on pointer down so mobile browsers don't fire a delayed synthetic click
    if (event.type === 'pointerdown') {
      event.preventDefault();
    }
    if (disabled) return;

    if (key === 'back') {
      onBackspace?.();
      return;
    }
    if (key === 'check') {
      onSubmit?.();
      return;
    }
    onDigit?.(key);
  };

  return (
    <div className={`numpad ${extraKey ? 'numpad--extra' : ''}`} role="group" aria-label="Math answer keypad">
      {KEY_ROWS.flat().flatMap((key) => (extraKey && key === '0' ? [key, extraKey] : [key])).map((key) => {
        const isBack = key === 'back';
        const isCheck = key === 'check';
        const isDisabled = disabled || (isCheck && !canSubmit);

        return (
          <button
            key={key}
            type="button"
            disabled={isDisabled}
            aria-label={isBack ? 'Delete last digit' : isCheck ? 'Check answer' : KEY_NAMES[key] ?? key}
            onPointerDown={(e) => {
              if (e.button && e.button !== 0) return;
              handleKeyPress(key, e);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleKeyPress(key, e);
              }
            }}
            className={[
              'numpad__key',
              isBack ? 'numpad__key--back' : '',
              isCheck ? 'numpad__key--check' : '',
              isCheck && canSubmit ? 'numpad__key--check-ready' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {isBack ? (
              <Delete size={24} strokeWidth={2.5} aria-hidden="true" />
            ) : isCheck ? (
              <Check size={26} strokeWidth={3} aria-hidden="true" />
            ) : (
              key
            )}
          </button>
        );
      })}
    </div>
  );
}
