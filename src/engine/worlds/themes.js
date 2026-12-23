/**
 * The 10 worlds and their theme colors (design.md Section 9).
 * `boss.won` is what he reads the first time he beats that boss.
 * `color` is the bright accent, `ink` is the readable text color on top of it.
 */
export const WORLDS = [
  { num: 1, id: 'gully-lane', title: 'Gully Lane', scene: 'Morning street', topic: 'Adding and taking away', color: '#B8F26A', ink: '#182606',
    built: true, boss: { name: 'Captain Carry', won: 'And Gully grew! She is a baby ball now, with her very first bat.' } },
  { num: 2, id: 'table-nets', title: 'Table Nets', scene: 'Practice nets', topic: 'Times tables', color: '#7DD3FC', ink: '#082336',
    built: true, boss: { name: 'the Times Titan', won: 'And Gully grew! She is a toddler now.' } },
  { num: 3, id: 'fair-share', title: 'Fair Share Ground', scene: 'Sunset ground', topic: 'Sharing and dividing', color: '#FB923C', ink: '#3A1703',
    built: true, boss: { name: 'the Splitter', say: 'I never share the last ball!', won: 'And Gully grew! She is a little kid now.' } },
  { num: 4, id: 'number-detectives', title: 'Number Detectives', scene: 'Detective night', topic: 'Secrets of numbers', color: '#C4A1FF', ink: '#240F45',
    built: true, boss: { name: 'the Prime Phantom', say: 'You will never crack my numbers!', won: 'And Gully grew! She is a Street Rookie now.' } },
  { num: 5, id: 'fraction-park', title: 'Fraction Park', scene: 'Picnic park', topic: 'Fractions', color: '#F9A8D4', ink: '#4A0E2E',
    built: true, boss: { name: 'the Slice Spinner', say: 'I take the biggest slice. Always!', won: 'And Gully grew! She is a Street Star now.' } },
  { num: 6, id: 'decimal-dash', title: 'Decimal Dash', scene: 'Electric scoreboard', topic: 'Decimals and percent', color: '#FDE047', ink: '#2B2100',
    built: true, boss: { name: 'Dotty Decimal', say: 'I moved the dot again. Hee hee!', won: 'And Gully grew! She is a Net Star now.' } },
  { num: 7, id: 'measure-market', title: 'Measure Market', scene: 'Busy market', topic: 'Clocks, money and measures', color: '#2DD4BF', ink: '#042F2A',
    built: true, boss: { name: 'the Tick-Tock Tweaker', say: 'I changed all the clocks!', won: 'And Gully grew! She is a Power Hitter now.' } },
  { num: 8, id: 'shape-stadium', title: 'Shape Stadium', scene: 'Giant stadium', topic: 'Shapes and angles', color: '#818CF8', ink: '#10134A',
    built: true, boss: { name: 'Angle Ace', say: 'You cannot see all my angles!', won: 'And Gully grew! She is a Captain now.' } },
  { num: 9, id: 'captains-maths', title: "Captain's Maths", scene: "Captain's clubhouse", topic: 'Everyday maths', color: '#D8A07A', ink: '#351A08',
    built: true, boss: { name: 'the Moneybag Marauder', say: 'Every rupee in this town is mine!', won: 'And Gully grew! She is a Stadium Legend now.' } },
  { num: 10, id: 'champions-cup', title: 'Champions Cup', scene: 'Floodlit final', topic: 'Everything together', color: '#FFF3C4', ink: '#3B2A00',
    built: true, boss: { name: 'the Grand Googly', say: 'Nobody has ever read my googly!', won: 'You and Gully won the Champions Cup!' } },
];
