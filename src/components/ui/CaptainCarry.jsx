import idle from '../../assets/rivals/captain-carry-idle.webp';
import './CaptainCarry.css';

/** Gully's friendly rival and the World 1 boss. See docs/CHARACTER.md. */
export function CaptainCarry({ size, className = '' }) {
  return <img src={idle} alt="" draggable="false" className={`captain ${className}`} style={{ width: size, height: size }} />;
}
