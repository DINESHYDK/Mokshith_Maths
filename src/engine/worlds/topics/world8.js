/** World 8: Shape Stadium. Shapes, angles, perimeter, area and volume. */
import { hop } from '../conceptKit.js';
import { dec, range, steps } from './kit.js';

const SHAPES = [['Triangle', 3], ['Square', 4], ['Pentagon', 5], ['Hexagon', 6], ['Heptagon', 7], ['Octagon', 8]];
const poly = (sides) => ({ type: 'poly', sides });
const rect = (w, h, more) => ({ type: 'rect', w, h, ...more });
const angle = (deg, label) => ({ type: 'angle', deg, label });
const KINDS = ['Acute', 'Right', 'Obtuse', 'Straight'];
const kindOf = (d) => (d < 90 ? 'Acute' : d === 90 ? 'Right' : d < 180 ? 'Obtuse' : 'Straight');
const others = (list, x) => list.filter((o) => o !== x);

const DESCRIBE = [
  ['4 equal sides and 4 right angles', 'Square', ['Rectangle', 'Triangle', 'Circle']],
  ['4 right angles, but only the opposite sides are equal', 'Rectangle', ['Square', 'Triangle', 'Pentagon']],
  ['3 sides and 3 corners', 'Triangle', ['Square', 'Pentagon', 'Circle']],
  ['no sides and no corners', 'Circle', ['Square', 'Triangle', 'Hexagon']],
  ['4 equal sides, but no right angles', 'Rhombus', ['Square', 'Rectangle', 'Triangle']],
  ['only one pair of parallel sides', 'Trapezium', ['Square', 'Rectangle', 'Rhombus']],
];
const PARTS = [
  ['Which line goes from the centre to the edge of a circle?', 'Radius', ['Diameter', 'Chord', 'Circumference']],
  ['What is the longest chord of a circle?', 'Diameter', ['Radius', 'Circumference', 'Centre']],
  ['What do we call the distance all the way around a circle?', 'Circumference', ['Radius', 'Diameter', 'Chord']],
  ['What do we call a line that joins two points on a circle?', 'Chord', ['Radius', 'Centre', 'Circumference']],
];

const partner = (total, name) => ({
  w: 3, roll: (R, d) => [d === 1 ? R.int(1, total / 10 - 1) * 10 : d === 2 ? R.int(1, total / 5 - 1) * 5 : R.int(11, total - 11)],
  ask: (a) => ({ text: `What is the ${name} of ${a}°?`, ask: '?°', answer: total - a, visual: { type: 'split', total, a }, wrong: [Math.abs((total === 90 ? 180 : 90) - a), total - a + 10, total - a - 1], help: [`${name === 'complement' ? 'Complementary' : 'Supplementary'} angles make ${total}° together.`, { type: 'split', total, a }, `${total} − ${a} = ${total - a}.`] }),
});
/** Shapes next to each other, each with its name. */
const side = (...items) => ({ type: 'side', items });

export const WORLD_8 = [
  {
    title: 'Shape Spotter', skillText: 'Know plane figures', pace: 8,
    explain: 'Go on a shape hunt at home. Count the sides first, then check the corners.',
    types: {
      sides: { w: 2, roll: (R) => [...R.pick(SHAPES), R.int(0, 1)], ask: (name, n, corner) => ({ text: `How many ${corner ? 'corners' : 'sides'} does ${/^[HO]/.test(name) && name !== 'Hexagon' && name !== 'Heptagon' ? 'an' : 'a'} ${name.toLowerCase()} have?`, answer: n, help: ['Sides and corners are always the same number.', { type: 'strip', rows: [{ items: ['Tri 3', 'Quad 4', 'Penta 5'] }, { items: ['Hexa 6', 'Hepta 7', 'Octa 8'] }] }, `A ${name.toLowerCase()} has ${n} sides and ${n} corners.`] }) },
      name: { w: 2, roll: (R) => { const [n, s] = R.pick(SHAPES); return [n, s, ...R.some(others(SHAPES.map(([x]) => x), n), 3)]; }, ask: (n, s, ...bad) => ({ text: 'What is this shape called?', visual: poly(s), options: [n, ...bad], answer: n, help: ['Count the sides.', poly(s), `It has ${s} sides. So it is a ${n.toLowerCase()}.`] }) },
      describe: { w: 3, roll: (R) => [R.int(0, DESCRIBE.length - 1)], ask: (i) => ({ text: `I have ${DESCRIBE[i][0]}. What am I?`, options: [DESCRIBE[i][1], ...DESCRIBE[i][2]], answer: DESCRIBE[i][1], help: ['Draw what it says, one part at a time.', steps('How many sides?', 'Are they equal?', 'Are the corners square?'), `${DESCRIBE[i][1]}. It has ${DESCRIBE[i][0]}.`] }) },
    },
    first: [
      { title: 'Count the sides', text: 'Penta means 5. A pentagon has 5 sides and 5 corners.', visual: poly(5) },
      { title: 'Square or rectangle?', text: 'Both have 4 square corners. A square has 4 equal sides too.', visual: side({ type: 'poly', sides: 4, name: 'square' }, { ...rect(4, 2), name: 'rectangle' }) },
      { title: 'Turned shapes', text: 'A square is still a square when you turn it. Its sides did not change.', visual: { type: 'poly', sides: 4, turn: 45 } },
      { title: 'Line them up', text: 'Tap from fewest sides to most.', play: { type: 'order', items: ['Triangle', 'Square', 'Pentagon', 'Hexagon', 'Octagon'] }, done: '3, 4, 5, 6, 8.' },
    ],
    again: [{ title: 'Find the 4-sided ones', text: 'Tap every shape with 4 sides.', play: { type: 'pick', options: ['Square', 'Triangle', 'Rectangle', 'Rhombus', 'Pentagon', 'Trapezium'], right: ['Square', 'Rectangle', 'Rhombus', 'Trapezium'] }, done: 'They are all quadrilaterals.' }],
  },
  {
    title: 'Angle Alley', skillText: 'Lines and types of angles', pace: 8,
    explain: 'Fold paper to make a square corner. Compare every angle with it. Smaller is acute, bigger is obtuse.',
    types: {
      number: { w: 3, key: 'ang', roll: (R, d) => [d === 1 ? R.pick([90, 180, 30, 45, 120, 150, 60]) : d === 2 ? R.int(10, 170) : R.pick([85, 88, 89, 91, 92, 95, 179, 175, 90, 100, 80])], ask: (d) => ({ text: `What kind of angle is ${d}°?`, options: KINDS, keep: true, answer: kindOf(d), help: ['Compare it with 90°, a square corner.', angle(d), d === 90 ? '90° is exactly a square corner. It is a right angle.' : d === 180 ? '180° is a flat line. It is a straight angle.' : `${d} is ${d < 90 ? 'less than 90' : 'more than 90 and less than 180'}. It is ${kindOf(d).toLowerCase()}.`] }) },
      see: { w: 3, key: 'ang', roll: (R, d) => [d === 3 ? R.pick([70, 75, 105, 110, 90, 65, 115]) : R.pick([25, 35, 50, 90, 120, 140, 155, 180])], ask: (d) => ({ text: 'What kind of angle is this?', visual: angle(d), options: KINDS, keep: true, answer: kindOf(d), help: ['Would a square corner fit exactly inside it?', angle(d), `It is ${d}°. That is ${kindOf(d).toLowerCase()}.`] }) },
      lines: { w: 2, roll: (R) => [R.int(0, 2), R.int(0, 1)], ask: (i, see) => { const [kind, name, say] = [['parallel', 'Parallel', 'never meet'], ['cross', 'Intersecting', 'cross at a point, but not in a square corner'], ['perp', 'Perpendicular', 'meet in a square corner']][i]; return { text: see ? 'What kind of lines are these?' : `What do we call lines that ${say}?`, visual: see ? { type: 'lines', kind } : null, options: ['Parallel', 'Intersecting', 'Perpendicular'], answer: name, help: ['Do they meet? If they do, is it a square corner?', { type: 'lines', kind }, `${name} lines ${say}.`] }; } },
    },
    first: [
      { title: 'The square corner', text: 'A right angle is 90°. Look at the corner of a book.', visual: angle(90) },
      { title: 'Open it up', text: 'Open the angle until it is a right angle.', play: { type: 'open', from: 30, to: 90 }, done: 'Before 90° it was acute. Now it is right.' },
      { title: 'Bigger and bigger', text: 'More than 90° is obtuse. A flat line is 180°. That is a straight angle.', visual: side({ ...angle(125), name: 'obtuse' }, { ...angle(180), name: 'straight' }) },
      { title: 'Lines', text: 'Parallel lines never meet, like railway tracks. Perpendicular lines meet at 90°.', visual: side({ type: 'lines', kind: 'parallel', name: 'parallel' }, { type: 'lines', kind: 'perp', name: 'perpendicular' }) },
    ],
    again: [{ title: 'Sort them', text: 'Tap all the acute angles.', play: { type: 'pick', options: ['30°', '90°', '75°', '100°', '45°', '160°'], right: ['30°', '75°', '45°'] }, done: 'All less than 90°.' }],
  },
  {
    title: 'Angle Partners', skillText: 'Pairs that make 90° or 180°', pace: 10,
    explain: 'C comes before S, and 90 comes before 180. Complementary is 90. Supplementary is 180.',
    types: {
      comp: partner(90, 'complement'),
      supp: partner(180, 'supplement'),
      same: { roll: (R, d) => (d < 3 ? null : [R.pick([90, 180])]), ask: (t) => ({ text: `Two equal angles make ${t}° together. How big is each one?`, ask: '?°', answer: t / 2, help: [`Share ${t} equally between 2.`, { type: 'split', total: t, a: t / 2 }, `${t} ÷ 2 = ${t / 2}.`] }) },
    },
    first: [
      { title: 'Partners that make 90°', text: 'Complementary angles fill a square corner. 30° needs 60°.', visual: { type: 'split', total: 90, a: 30, show: true } },
      { title: 'Partners that make 180°', text: 'Supplementary angles make a flat line. 110° needs 70°.', visual: { type: 'split', total: 180, a: 110, show: true } },
      { title: 'Never mix them up', text: 'C comes before S. 90 comes before 180.', visual: steps('C: complementary, 90°', 'S: supplementary, 180°') },
      { title: 'Count up', text: 'What does 65° need to make 90°?', play: hop([65, 70, 90]), done: '5 and 20 make 25. So 25°.' },
    ],
    again: [{ title: 'Find the partners', text: 'Tap every pair that makes 180°.', play: { type: 'pick', options: ['100° and 80°', '45° and 45°', '120° and 60°', '30° and 60°'], right: ['100° and 80°', '120° and 60°'] }, done: 'The other two make 90°.' }],
  },
  {
    title: 'Three and Four', skillText: 'Triangles and quadrilaterals', pace: 14, long: true,
    explain: 'Tear off the three corners of a paper triangle and put them together. They make a straight line, 180°.',
    types: {
      third: { w: 4, roll: (R, d) => { const u = d === 1 ? 10 : d === 2 ? 5 : 1; const a = R.int(20 / u, 100 / u) * u; const b = R.int(20 / u, 70 / u) * u; return a + b < 170 ? [a, b] : null; }, ask: (a, b) => ({ text: `Two angles of a triangle are ${a}° and ${b}°. What is the third?`, ask: '?°', answer: 180 - a - b, visual: null, wrong: [360 - a - b, a + b, 190 - a - b], help: ['The three angles of a triangle make 180°.', { type: 'tri', angles: [`${a}°`, `${b}°`, '?'] }, `${a} + ${b} = ${a + b}. 180 − ${a + b} = ${180 - a - b}.`] }) },
      fourth: { w: 3, roll: (R, d) => { const u = d < 3 ? 10 : 5; const v = [90, R.int(60 / u, 110 / u) * u, R.int(60 / u, 120 / u) * u]; const s = v[0] + v[1] + v[2]; return s < 330 && s > 210 ? v : null; }, ask: (a, b, c) => ({ text: `Three angles of a four-sided shape are ${a}°, ${b}° and ${c}°. What is the fourth?`, ask: '?°', answer: 360 - a - b - c, wrong: [a + b + c - 180, 370 - a - b - c, a + b + c], help: ['The four angles make 360°.', steps('Add the three angles', 'Take the total from 360'), `${a} + ${b} = ${a + b}. ${a + b} + ${c} = ${a + b + c}. 360 − ${a + b + c} = ${360 - a - b - c}.`] }) },
      kind: { w: 3, roll: (R) => { const a = R.int(3, 12); const b = R.int(3, 12); const c = R.int(3, 12); const k = R.int(0, 2); const v = k === 0 ? [a, a, a] : k === 1 ? [a, a, b] : [a, b, c].sort((x, y) => x - y); if (k && new Set(v).size !== k + 1) return null; const s = [...v].sort((x, y) => x - y); return s[0] + s[1] > s[2] ? v : null; }, ask: (...v) => { const n = new Set(v).size; const name = ['Equilateral', 'Isosceles', 'Scalene'][n - 1]; return { text: `A triangle has sides of ${v[0]} cm, ${v[1]} cm and ${v[2]} cm. What kind is it?`, options: ['Equilateral', 'Isosceles', 'Scalene'], answer: name, help: ['How many sides are equal?', { type: 'strip', rows: [{ items: ['3 equal', '2 equal', '0 equal'] }, { items: ['Equilateral', 'Isosceles', 'Scalene'] }] }, `${['All 3 sides are equal', '2 sides are equal', 'No sides are equal'][n - 1]}. It is ${name.toLowerCase()}.`] }; } },
    },
    first: [
      { title: 'Three kinds of triangle', text: 'Look at the sides. 3 equal: equilateral. 2 equal: isosceles. None equal: scalene.', visual: side(...['equilateral', 'isosceles', 'scalene'].map((kind) => ({ type: 'triangle', kind, name: kind }))) },
      { title: 'Triangle angles make 180°', text: 'If two are 50° and 60°, find the third.', play: { type: 'reveal', items: ['50 + 60 = 110', '180 − 110 = 70', 'The third is 70°'] }, done: 'Always 180° for a triangle.' },
      { title: 'Four sides make 360°', text: 'Cut a four-sided shape into 2 triangles. 180 + 180 = 360.', visual: rect(5, 3, { cut: true }) },
    ],
    again: [{ title: 'A straight line helps', text: 'The three corners fit on a straight line. From 50° and 60° up to 180°.', play: hop([0, 50, 110, 180]), done: 'The last hop is 70°.' }],
  },
  {
    title: 'Circle Centre', skillText: 'The parts of a circle', pace: 9,
    explain: 'Use a plate. The diameter goes right across through the centre. The radius is half of it.',
    types: {
      dia: { w: 4, roll: (R, d) => [d === 1 ? R.int(2, 10) : d === 2 ? R.int(11, 30) : R.int(5, 25) + 0.5], ask: (r) => ({ text: `The radius is ${r} cm. What is the diameter?`, visual: { type: 'circle', r: `${r} cm` }, ask: '? cm', answer: dec(r * 2), keys: '.', wrong: [dec(r / 2), dec(r + 2), dec(r * 3)], help: ['The diameter is two radii.', { type: 'circle', r: `${r} cm` }, `${r} × 2 = ${dec(r * 2)}.`] }) },
      rad: { w: 4, roll: (R, d) => [d === 1 ? 2 * R.int(2, 10) : d === 2 ? 2 * R.int(11, 40) : 2 * R.int(3, 25) + 1], ask: (x) => ({ text: `The diameter is ${x} cm. What is the radius?`, visual: { type: 'circle', d: `${x} cm` }, ask: '? cm', answer: dec(x / 2), keys: '.', wrong: [dec(x * 2), dec(x / 2 + 1), dec(x - 2)], help: ['The radius is half of the diameter.', { type: 'circle', d: `${x} cm` }, `${x} ÷ 2 = ${dec(x / 2)}.`] }) },
      parts: { w: 2, roll: (R) => [R.int(0, 3)], ask: (i) => ({ text: PARTS[i][0], options: [PARTS[i][1], ...PARTS[i][2]], answer: PARTS[i][1], help: ['Picture a cycle wheel. Spokes go from the middle to the edge.', { type: 'circle', r: 'radius' }, `It is the ${PARTS[i][1].toLowerCase()}.`] }) },
    },
    first: [
      { title: 'Radius', text: 'From the centre to the edge. Like a spoke on a cycle wheel.', visual: { type: 'circle', r: 'radius' } },
      { title: 'Diameter', text: 'Right across, through the centre. It is two radii.', visual: { type: 'circle', d: 'diameter' } },
      { title: 'Double or halve', text: 'Radius to diameter: double. Diameter to radius: halve.', play: { type: 'reveal', items: ['Radius 4 cm: diameter 8 cm', 'Diameter 15 cm: radius 7.5 cm'] }, done: 'The diameter is always the bigger one.' },
      { title: 'Chord and circumference', text: 'A chord joins two points on the edge. The circumference is the way all around.', visual: { type: 'circle', chord: true } },
    ],
    again: [{ title: 'Two spokes', text: 'Radius 6 cm. Walk across the circle.', play: hop([0, 6, 12]), done: '6 + 6 = 12. The diameter is 12 cm.' }],
  },
  {
    title: 'Around the Boundary', skillText: 'Find the perimeter', pace: 14, long: true,
    explain: 'Walk around the edge of a table and add every side. A rectangle has two long sides and two short sides.',
    types: {
      square: { w: 2, roll: (R, d) => [R.int(2, d * 10)], ask: (s) => ({ text: `What is the perimeter of a square with ${s} cm sides?`, ask: '? cm', visual: rect(s, s, { labels: [`${s} cm`, null] }), answer: 4 * s, wrong: [s * s === 4 * s ? s + 4 : s * s, 2 * s, 3 * s], help: ['A square has 4 equal sides. Walk around all of them.', rect(s, s, { labels: [`${s} cm`, `${s} cm`] }), `4 × ${s} = ${4 * s}.`] }) },
      rect: { w: 4, roll: (R, d) => { const [a, b] = R.some(range(2, d * 10), 2).sort((x, y) => y - x); return [a, b]; }, ask: (l, w) => ({ text: `A rectangle is ${l} cm by ${w} cm. What is its perimeter?`, ask: '? cm', visual: rect(l, w, { labels: [`${l} cm`, `${w} cm`] }), answer: 2 * (l + w), wrong: [l + w, l * w === 2 * (l + w) ? 2 * l : l * w, 2 * l + w], help: ['Two long sides and two short sides. Add all four.', rect(l, w, { labels: [`${l} cm`, `${w} cm`] }), `${l} + ${w} = ${l + w}. ${l + w} × 2 = ${2 * (l + w)}.`] }) },
      width: { w: 2, roll: (R, d) => { if (d === 1) return null; const [a, b] = R.some(range(3, d * 8), 2).sort((x, y) => y - x); return [a, b]; }, ask: (l, w) => ({ text: `A rectangle's perimeter is ${2 * (l + w)} cm. Its length is ${l} cm. What is its width?`, ask: '? cm', answer: w, wrong: [2 * (l + w) - l, 2 * w, l + w], help: ['Half of the perimeter is one length and one width.', rect(l, w, { labels: [`${l} cm`, '?'] }), `${2 * (l + w)} ÷ 2 = ${l + w}. ${l + w} − ${l} = ${w}.`] }) },
      fence: { w: 1, roll: (R, d) => [R.int(3, 6 + d * 4) * 5, R.int(1, 3)], ask: (s, k) => ({ text: `A square field has ${s} m sides. You run around it ${k === 1 ? 'once' : `${k} times`}. How far do you run?`, ask: '? m', answer: 4 * s * k, wrong: [s * k, 2 * s * k, 4 * s * (k + 1)], help: ['Find one round first.', rect(s, s, { labels: [`${s} m`, null] }), `4 × ${s} = ${4 * s}.${k > 1 ? ` ${4 * s} × ${k} = ${4 * s * k}.` : ''}`] }) },
    },
    first: [
      { title: 'Walk around the edge', text: 'Perimeter is the distance around a shape. Tap each side to walk it.', play: { type: 'walk', w: 8, h: 3 }, done: '8 + 3 + 8 + 3 = 22 cm.' },
      { title: 'A quicker way', text: 'Add one long and one short side. Then double it. 8 + 3 = 11, and 11 × 2 = 22.', visual: rect(8, 3, { labels: ['8 cm', '3 cm'] }) },
      { title: 'Squares', text: 'All 4 sides are the same. So do side × 4.', visual: rect(5, 5, { labels: ['5 cm', null] }) },
      { title: 'Find a missing side', text: 'Perimeter 30, length 9. Half of 30 is 15. Then 15 − 9 = 6.', visual: rect(9, 6, { labels: ['9 cm', '6 cm'] }) },
    ],
    again: [{ title: 'Fence means around', text: 'A 5 m by 4 m garden needs a fence. Walk around it.', play: { type: 'walk', w: 5, h: 4 }, done: '18 m of fence.' }],
  },
  {
    title: 'Cover the Pitch', skillText: 'Find the area', pace: 13, long: true,
    explain: 'Draw it on squared paper. Count the squares in one row, then multiply by the number of rows.',
    types: {
      rect: { w: 4, roll: (R, d) => (d === 1 ? [R.int(3, 8), R.int(2, 5)] : d === 2 ? [R.int(6, 12), R.int(3, 9)] : [R.int(11, 25), R.int(4, 12)]), ask: (l, w) => ({ text: `A rectangle is ${l} cm by ${w} cm. What is its area?`, ask: '? sq cm', visual: rect(l, w, { labels: [`${l} cm`, `${w} cm`] }), answer: l * w, wrong: [2 * (l + w) === l * w ? l + w : 2 * (l + w), l * w + l, l * w - w], help: ['How many squares in one row? How many rows?', rect(l, w, { labels: [`${l} cm`, `${w} cm`], grid: l * w <= 72 }), `${l} × ${w} = ${l * w}.`] }) },
      square: { w: 2, roll: (R, d) => [R.int(2, 4 + d * 3)], ask: (s) => ({ text: `What is the area of a square with ${s} m sides?`, ask: '? sq m', visual: rect(s, s, { labels: [`${s} m`, null] }), answer: s * s, wrong: [4 * s === s * s ? s + 4 : 4 * s, 2 * s + 1, s * s + s], help: ['Rows and columns are the same.', rect(s, s, { labels: [`${s} m`, `${s} m`], grid: s < 9 }), `${s} × ${s} = ${s * s}.`] }) },
      width: { w: 2, roll: (R, d) => (d === 1 ? null : [R.int(5, 6 + d * 2), R.int(2, 9)]), ask: (l, w) => ({ text: `A rectangle's area is ${l * w} sq cm. Its length is ${l} cm. What is its width?`, ask: '? cm', answer: w, wrong: [l * w - l, w + l, w * 2], help: [`${l} times what makes ${l * w}?`, rect(l, w, { labels: [`${l} cm`, '?'] }), `${l * w} ÷ ${l} = ${w}.`] }) },
    },
    first: [
      { title: 'Cover it with squares', text: 'Area is how many squares cover a shape. Lay the rows.', play: { type: 'rows', each: 6, groups: 4 }, done: '4 rows of 6 make 24. The area is 24 sq cm.' },
      { title: 'Length × width', text: 'You do not need to count them all. 6 × 4 = 24.', visual: rect(6, 4, { labels: ['6 cm', '4 cm'], grid: true }) },
      { title: 'Around or inside?', text: 'Tap the jobs that need area.', play: { type: 'pick', options: ['Tiles for a floor', 'Fence for a garden', 'Paint for a wall', 'Lace around a cloth'], right: ['Tiles for a floor', 'Paint for a wall'] }, done: 'Area is inside. Perimeter is around.' },
    ],
    again: [{ title: 'Turn the pitch', text: 'Does the area change when you turn it?', play: { type: 'turn', rows: 4, cols: 7 }, done: 'Still 28 squares.' }],
  },
  {
    title: 'Fill the Box', skillText: 'Volume of cubes and boxes', pace: 17, long: true,
    explain: 'Build it with blocks or sugar cubes. Count one layer, then multiply by the number of layers.',
    types: {
      cube: { w: 2, roll: (R, d) => [R.int(2, 2 + d * 2)], ask: (s) => ({ text: `What is the volume of a cube with ${s} cm sides?`, ask: '? cubic cm', visual: { type: 'cuboid', l: s, w: s, h: s, labels: [`${s} cm`, `${s} cm`, `${s} cm`] }, answer: s ** 3, wrong: [s * 3, s * s, s ** 3 + s], help: ['Find one layer. Then multiply by the layers.', { type: 'cuboid', l: s, w: s, h: s, labels: [`${s} cm`, `${s} cm`, `${s} cm`] }, `${s} × ${s} = ${s * s} in one layer. ${s * s} × ${s} = ${s ** 3}.`] }) },
      box: { w: 4, roll: (R, d) => [R.int(3, 4 + d * 2), R.int(2, 2 + d * 2), R.int(2, 1 + d * 2)], ask: (l, w, h) => ({ text: `A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`, ask: '? cubic cm', answer: l * w * h, wrong: [l + w + h, l * w, l * w * h + l * w], help: ['Length × width is one layer. How many layers?', { type: 'cuboid', l, w, h, labels: [`${l} cm`, `${w} cm`, `${h} cm`] }, `${l} × ${w} = ${l * w} in one layer. ${l * w} × ${h} = ${l * w * h}.`] }) },
      pack: { w: 1, roll: (R, d) => (d === 1 ? null : [R.int(2, 4), R.int(1, 3), R.int(1, 2)]), ask: (a, b, c) => ({ text: `How many 2 cm cubes fit in a box of ${a * 2} cm by ${b * 2} cm by ${c * 2} cm?`, answer: a * b * c, wrong: [a * b * c * 8, a * b * c * 4, a + b + c === a * b * c ? a * b * c + 1 : a + b + c], help: ['How many cubes fit along each side?', { type: 'cuboid', l: a, w: b, h: c, labels: [`${a * 2} cm`, `${b * 2} cm`, `${c * 2} cm`] }, `${a} along, ${b} across and ${c} up. ${a} × ${b} = ${a * b}. ${a * b} × ${c} = ${a * b * c}.`] }) },
    },
    first: [
      { title: 'Filling a box', text: 'Volume is how many small cubes fill a box.', visual: { type: 'cuboid', l: 5, w: 4, h: 2, labels: ['5', '4', '2'] } },
      { title: 'One layer first', text: 'The bottom layer is 5 × 4. Lay it out.', play: { type: 'rows', each: 5, groups: 4 }, done: '20 cubes in one layer.' },
      { title: 'Then the layers', text: 'The box is 2 cubes high. So there are 2 layers of 20.', play: hop([0, 20, 40]), done: '5 × 4 × 2 = 40 cubic cm.' },
      { title: 'Cubes', text: 'A 3 cm cube is 3 × 3 × 3 = 27. It is not 3 × 3 = 9.', visual: { type: 'cuboid', l: 3, w: 3, h: 3, labels: ['3 cm', '3 cm', '3 cm'] } },
    ],
    again: [{ title: 'Stack it up', text: 'One layer has 6 cubes. Stack 4 layers.', play: hop([0, 6, 12, 18, 24]), done: '6 × 4 = 24 cubes.' }],
  },
];
