/** One simple line picture for each world. */
const ART = [
  <path key="a" d="M20 56V18M32 56V18M44 56V18M17 14h30M10 57h44" />,
  <path key="a" d="M8 56V12h48v44M8 26h48M8 40h48M20 12v44M32 12v44M44 12v44" strokeWidth="3" />,
  <g key="a"><circle cx="32" cy="32" r="22" /><path d="M32 10v44M13 21l38 22M13 43l38-22" /></g>,
  <g key="a"><circle cx="27" cy="27" r="17" /><path d="M40 40l15 15M23 22l5-3v16" /></g>,
  <g key="a"><path d="M30 34V12a22 22 0 1 0 22 22z" fill="currentColor" stroke="none" opacity="0.9" /><path d="M37 27V8a19 19 0 0 1 19 19z" /></g>,
  <g key="a"><rect x="6" y="14" width="52" height="34" rx="6" /><path d="M16 24h8v14h-8zM32 38h.1M40 24h8M40 24v6h8v8h-8M20 48v8M44 48v8" strokeWidth="3.5" /></g>,
  <g key="a"><circle cx="32" cy="32" r="23" /><path d="M32 17v15l10 7" /></g>,
  <g key="a"><path d="M23 9l16 27H7z" /><rect x="33" y="33" width="22" height="22" rx="2" /></g>,
  <g key="a"><path d="M10 40a22 22 0 0 1 44 0zM4 42h56" /><path d="M32 18v-5M27 32h10" /></g>,
  <path key="a" d="M18 10h28v14a14 14 0 0 1-28 0zM18 14H8c0 10 4 14 11 14M46 14h10c0 10-4 14-11 14M32 38v10M21 54h22" />,
];

export function WorldArt({ num, size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ART[num - 1]}
    </svg>
  );
}
