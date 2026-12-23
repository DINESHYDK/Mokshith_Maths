import { X } from 'lucide-react';
import { CaptainCarry } from './CaptainCarry.jsx';

/** The boss of a world. A world without boss art yet shows a badge with its maths sign. */
export function Rival({ world, size }) {
  if (world === 1) return <CaptainCarry size={size} />;
  return (
    <span className="rival-badge" style={{ width: size, height: size }} aria-hidden="true">
      <X size={size * 0.56} strokeWidth={4} />
    </span>
  );
}
