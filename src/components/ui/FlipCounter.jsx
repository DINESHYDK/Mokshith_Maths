/**
 * 7-Tile Live Rolling Flip-Counter
 * Styled per design.md Section 5A & 6.2 with staggered entrance and bounce digit roll.
 */
export function FlipCounter({ value = 0, digits = 7, label = 'Total problems solved' }) {
  const safeValue = Math.max(0, Math.floor(Number(value) || 0));
  const padded = String(safeValue).padStart(digits, '0').slice(-digits);

  return (
    <div className="flip-counter" role="status" aria-live="polite" aria-label={`${label}: ${safeValue}`}>
      {padded.split('').map((digit, index) => (
        <div
          key={index}
          className="flip-counter__tile"
          style={{ '--tile-index': index }}
          aria-hidden="true"
        >
          {/* Key includes digit so React re-triggers the bounce roll when that tile changes */}
          <span key={`${index}-${digit}`} className="flip-counter__digit">
            {digit}
          </span>
        </div>
      ))}
    </div>
  );
}
