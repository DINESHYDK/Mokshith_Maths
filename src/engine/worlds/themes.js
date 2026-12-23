/**
 * The 10 worlds and their theme colors (design.md Section 9).
 * `boss.loses` is what the boss says the first time he is beaten.
 * `color` is the bright accent, `ink` is the readable text color on top of it.
 */
export const WORLDS = [
  { num: 1, id: 'gully-lane', title: 'Gully Lane', scene: 'Morning street', topic: 'Adding and taking away', color: '#B8F26A', ink: '#182606',
    built: true, boss: { name: 'Captain Carry', loses: 'Well played, little ball!' } },
  { num: 2, id: 'table-nets', title: 'Table Nets', scene: 'Practice nets', topic: 'Times tables', color: '#7DD3FC', ink: '#082336',
    built: true, boss: { name: 'the Times Titan', loses: 'Your tables are stronger than mine!' } },
  { num: 3, id: 'fair-share', title: 'Fair Share Ground', scene: 'Sunset ground', topic: 'Sharing and dividing', color: '#FB923C', ink: '#3A1703',
    built: true, boss: { name: 'the Splitter', say: 'I never share the last ball!', loses: 'Fine. You can have the last ball!' } },
  { num: 4, id: 'number-detectives', title: 'Number Detectives', scene: 'Detective night', topic: 'Secrets of numbers', color: '#C4A1FF', ink: '#240F45',
    built: true, boss: { name: 'the Prime Phantom', say: 'You will never crack my numbers!', loses: 'You cracked all my numbers!' } },
  { num: 5, id: 'fraction-park', title: 'Fraction Park', scene: 'Picnic park', topic: 'Fractions', color: '#F9A8D4', ink: '#4A0E2E',
    built: true, boss: { name: 'the Slice Spinner', say: 'I take the biggest slice. Always!', loses: 'You earned the biggest slice!' } },
  { num: 6, id: 'decimal-dash', title: 'Decimal Dash', scene: 'Electric scoreboard', topic: 'Decimals and percent', color: '#FDE047', ink: '#2B2100',
    built: true, boss: { name: 'Dotty Decimal', say: 'I moved the dot again. Hee hee!', loses: 'Okay, the dot stays there. Hee hee!' } },
  { num: 7, id: 'measure-market', title: 'Measure Market', scene: 'Busy market', topic: 'Clocks, money and measures', color: '#2DD4BF', ink: '#042F2A',
    built: true, boss: { name: 'the Tick-Tock Tweaker', say: 'I changed all the clocks!', loses: 'You beat me on time!' } },
  { num: 8, id: 'shape-stadium', title: 'Shape Stadium', scene: 'Giant stadium', topic: 'Shapes and angles', color: '#818CF8', ink: '#10134A',
    built: true, boss: { name: 'Angle Ace', say: 'You cannot see all my angles!', loses: 'You saw all my angles!' } },
  { num: 9, id: 'captains-maths', title: "Captain's Maths", scene: "Captain's clubhouse", topic: 'Everyday maths', color: '#D8A07A', ink: '#351A08',
    built: true, boss: { name: 'the Moneybag Marauder', say: 'Every rupee in this town is mine!', loses: 'You counted every rupee!' } },
  { num: 10, id: 'champions-cup', title: 'Champions Cup', scene: 'Floodlit final', topic: 'Everything together', color: '#FFF3C4', ink: '#3B2A00',
    built: true, boss: { name: 'the Grand Googly', say: 'Nobody has ever read my googly!', loses: 'You read my googly! Bravo!' } },
];

/** Gully's 10 growth stages, and what is new at each one (docs/CHARACTER.md). */
export const GULLY_STAGES = [
  { name: 'Newborn', kit: [] },
  { name: 'Baby', kit: ['First bat', 'Blue booties'] },
  { name: 'Toddler', kit: ['First shoes', 'First tooth'] },
  { name: 'Little Kid', kit: ['Blue headband', 'Smooth felt'] },
  { name: 'Street Rookie', kit: ['Backwards cap', 'Wristbands'] },
  { name: 'Street Star', kit: ['Shoulder bat', 'Cool smile'] },
  { name: 'Net Star', kit: ['Batting gloves', 'Leg pads'] },
  { name: 'Power Hitter', kit: ['Helmet', 'Big swing'] },
  { name: 'Captain', kit: ['Smart blazer', 'Gold armband'] },
  { name: 'Stadium Legend', kit: ['Golden bat', 'Gold headband'] },
];
