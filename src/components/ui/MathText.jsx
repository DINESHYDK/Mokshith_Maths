/** Stops a short sum like 7 × 6 from splitting across two lines. */
const keepSums = (text) => text.replace(/(\d) ([×+−÷]) (?=\d)/g, '$1\u00a0$2\u00a0');

/**
 * Text with fractions drawn one number over the other.
 * `slot` takes the place of the ? in a sum, even inside a fraction.
 */
export function MathText({ children, slot = null }) {
  const fill = (part) => (slot && part.includes('?') ? <>{part.split('?')[0]}{slot}{part.split('?')[1]}</> : part);
  return keepSums(String(children)).split(/((?:\d+|\?)\/(?:\d+|\?))/).map((part, i) => {
    if (i % 2 === 0) return <span key={i}>{fill(part)}</span>;
    const [top, bottom] = part.split('/');
    return (
      <span key={i} className="mfrac">
        <span>{fill(top)}</span>
        <span className="sr-only"> over </span>
        <span>{fill(bottom)}</span>
      </span>
    );
  });
}
