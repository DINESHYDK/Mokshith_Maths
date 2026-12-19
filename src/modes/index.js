import { Flame, Sparkles, Timer } from 'lucide-react';
import { Quick10Mode } from './Quick10Mode.jsx';
import { Blitz60Mode } from './Blitz60Mode.jsx';
import { TrueFalseMode } from './TrueFalseMode.jsx';

/**
 * Plug-and-Play Game Mode Registry.
 * Add future modes (Make-10 Sprint, Missing Number Detective, Table Boss) here
 * without modifying existing modes.
 */
export const GAME_MODES = [
  {
    id: 'quick-10',
    title: 'Quick 10',
    subtitle: 'Race your ghost',
    icon: Timer,
    hoverLime: true,
    component: Quick10Mode,
  },
  {
    id: 'blitz',
    title: '60s Blitz',
    subtitle: 'Combo flame',
    icon: Flame,
    hoverLime: false,
    component: Blitz60Mode,
  },
  {
    id: 'true-false',
    title: 'True / False',
    subtitle: 'Low-energy flash',
    icon: Sparkles,
    hoverLime: false,
    component: TrueFalseMode,
  },
];

export function getGameModeById(id) {
  return GAME_MODES.find((m) => m.id === id) ?? null;
}
