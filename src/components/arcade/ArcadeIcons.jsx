import { Check, Timer, X } from 'lucide-react';

const Line = ({ size = 40, width = 4, children }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

/** One picture for each ready-made match. */
export function MatchIcon({ id, size = 40 }) {
  if (id === 'ten') return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#B4232C" />
      <path d="M12 9c6 8 6 22 0 30M36 9c-6 8-6 22 0 30" fill="none" stroke="#FFE3D8" strokeWidth="2.5" strokeDasharray="2 4" strokeLinecap="round" />
      <text x="24" y="31" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="19" fill="#fff">10</text>
    </svg>
  );
  if (id === 'sprint') return <Timer size={size} strokeWidth={2.4} aria-hidden="true" />;
  if (id === 'wickets') return <Line size={size} width={5}><path d="M12 44V14M24 44V14M36 44V14M10 9h13M25 9h13" /></Line>;
  if (id === 'tf') return <span className="ak-tf"><Check size={size * 0.7} strokeWidth={3.4} aria-hidden="true" /><X size={size * 0.6} strokeWidth={3.4} aria-hidden="true" /></span>;
  if (id === 'nets') return <Line size={size} width={3}><path d="M4 42V10h40v32M4 20h40M4 31h40M14 10v32M24 10v32M34 10v32" /></Line>;
  return null;
}
