import { AlarmClock, ChartPie, CircleDot, Coins, Divide, Ghost, Tornado, Triangle, X } from 'lucide-react';
import { WORLDS } from '../../engine/index.js';
import { CaptainCarry } from './CaptainCarry.jsx';

/** Stand-ins until each boss has its own picture. */
const BADGES = { 2: X, 3: Divide, 4: Ghost, 5: ChartPie, 6: CircleDot, 7: AlarmClock, 8: Triangle, 9: Coins, 10: Tornado };

/** The boss of a world. A world without boss art yet shows a badge in the world's color. */
export function Rival({ world, size }) {
  if (world === 1) return <CaptainCarry size={size} />;
  const Badge = BADGES[world];
  const { color, ink } = WORLDS[world - 1];
  return (
    <span className="rival-badge" style={{ width: size, height: size, background: color, color: ink }} aria-hidden="true">
      <Badge size={size * 0.56} strokeWidth={world === 2 || world === 3 ? 4 : 2.5} />
    </span>
  );
}
