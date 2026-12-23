/** World 10: Champions Cup. Choosing the method, two-step stories, estimating, and mixes of every world. */
import { hop } from '../conceptKit.js';
import { fmt, steps } from './kit.js';

const OPS = [
  { roll: (R, d) => [R.int(3, 6 + 3 * d), R.int(3, 9)], text: (a, b) => `${a} boxes have ${b} balls each. How many balls?`, right: '×', do: (a, b) => a * b, why: 'Equal groups means multiply.' },
  { roll: (R, d) => { const b = R.int(3, 9); return [b * R.int(3, 6 + 2 * d), b]; }, text: (a, b) => `${a} players make teams of ${b}. How many teams?`, right: '÷', do: (a, b) => a / b, why: 'Making equal teams means divide.' },
  { roll: (R, d) => { const a = R.int(30, 60 * d); return [a, R.int(11, a - 5)]; }, text: (a, b) => `A stand has ${a} seats. ${b} are filled. How many are empty?`, right: '−', do: (a, b) => a - b, why: 'Finding what is left means take away.' },
  { roll: (R, d) => [R.int(12, 50 * d), R.int(12, 50 * d)], text: (a, b) => `Gully scores ${a} runs today and ${b} tomorrow. How many runs in all?`, right: '+', do: (a, b) => a + b, why: 'Joining two amounts means add.' },
  { roll: (R, d) => { const b = R.int(12, 40 * d); return [b + R.int(5, 40), b]; }, text: (a, b) => `One team has ${a} runs. The other has ${b}. How many more does the first team have?`, right: '−', do: (a, b) => a - b, why: '"How many more" means find the difference.' },
];
const pickOp = (R, d) => { const i = R.int(0, OPS.length - 1); return [i, ...OPS[i].roll(R, d)]; };

const STORIES = [
  { roll: (R, d) => { const k = R.int(2, 3 + d); const p = R.int(4, 5 + d * 5); return [Math.ceil((k * p + 5) / 50) * 50, k, p]; }, text: (n, k, p) => `You have ₹${n}. You buy ${k} pens at ₹${p} each. How much is left?`, ask: '₹?', a: (n, k, p) => n - k * p, mid: (n, k, p) => k * p, work: (n, k, p) => `${k} × ${p} = ${k * p}. ${n} − ${k * p} = ${n - k * p}.`, first: 'Find what the pens cost.' },
  { roll: (R, d) => { const c = R.int(2, 6); const total = c * R.int(2, 4 + d * 2); const a = R.int(2, 9); return total % a === 0 && total > a && a !== c ? [a, total / a, c] : null; }, text: (a, b, c) => `${a} packs have ${b} balls each. ${c} teams share them all equally. How many does each team get?`, a: (a, b, c) => (a * b) / c, mid: (a, b) => a * b, work: (a, b, c) => `${a} × ${b} = ${a * b}. ${a * b} ÷ ${c} = ${(a * b) / c}.`, first: 'Find how many balls there are in all.' },
  { roll: (R, d) => { const a = R.int(10, 40 * d); const b = R.int(10, 40 * d); return [a + b + R.int(5, 40), a, b]; }, text: (t, a, b) => `The target is ${t}. Two batters make ${a} and ${b}. How many runs are still needed?`, a: (t, a, b) => t - a - b, mid: (t, a, b) => a + b, work: (t, a, b) => `${a} + ${b} = ${a + b}. ${t} − ${a + b} = ${t - a - b}.`, first: 'Find how many runs they have made.' },
  { roll: (R, d) => [R.int(2, 4 + d), R.int(5, 9 + d * 4), R.int(5, 20 * d)], text: (k, p, b) => `${k} tickets cost ₹${p} each. A snack costs ₹${b}. How much in all?`, ask: '₹?', a: (k, p, b) => k * p + b, mid: (k, p) => k * p, work: (k, p, b) => `${k} × ${p} = ${k * p}. ${k * p} + ${b} = ${k * p + b}.`, first: 'Find what the tickets cost.' },
];
export const WORLD_10 = [
  {
    title: 'Read the Pitch', skillText: 'Which sum does the story need?', pace: 12,
    explain: 'Ask him to tell the story in his own words and draw it. Do not hunt for one word like "more".',
    types: {
      choose: { w: 3, key: 'op', roll: pickOp, ask: (i, a, b) => ({ text: `${OPS[i].text(a, b)} Which sum fits?`, options: ['+', '−', '×', '÷'].map((s) => `${a} ${s} ${b}`), keep: true, answer: `${a} ${OPS[i].right} ${b}`, help: ['Picture it. Are you joining, taking away, making equal groups or sharing?', steps('+ joins', '− takes away or compares', '× makes equal groups', '÷ shares equally'), `${OPS[i].why} So it is ${a} ${OPS[i].right} ${b}.`] }) },
      solve: { w: 4, key: 'op', roll: pickOp, ask: (i, a, b) => { const t = OPS[i].do(a, b); return { text: OPS[i].text(a, b), answer: t, wrong: [a + b, Math.abs(a - b), a * b].filter((x) => x !== t), help: ['Picture the story first. Then pick +, −, × or ÷.', steps('+ joins', '− takes away or compares', '× makes equal groups', '÷ shares equally'), `${OPS[i].why} ${a} ${OPS[i].right} ${b} = ${t}.`] }; } },
    },
    first: [
      { title: 'See the story', text: 'Before you touch the numbers, close your eyes and picture it.', visual: steps('Joining: +', 'Taking away or comparing: −', 'Equal groups: ×', 'Sharing equally: ÷') },
      { title: 'Do not trust one word', text: '"Ravi has 8 more than Anu. Ravi has 20. How many does Anu have?" It says "more", but you take away!', visual: { type: 'line', stops: [20, 12], jumps: ['−8'] } },
      { title: 'Your turn', text: 'Tap the stories that need ×.', play: { type: 'pick', options: ['5 boxes, 6 balls in each', '30 balls shared by 5', '4 rows of 9 seats', '12 fans, 5 go home'], right: ['5 boxes, 6 balls in each', '4 rows of 9 seats'] }, done: 'Both have equal groups.' },
    ],
    again: [{ title: 'Try smaller numbers', text: 'If a story is hard, use tiny numbers. 6 players in teams of 2? That is 3 teams, so you divide.', play: { type: 'deal', total: 6, groups: 3 }, done: 'Now use the real numbers.' }],
  },
  {
    title: 'Two-Step Shots', skillText: 'Stories with two steps', pace: 22, long: true,
    explain: 'Ask "what can we find first?" Write that answer down. Then use it for the second step.',
    types: {
      story: { roll: (R, d) => { const i = R.int(0, STORIES.length - 1); const v = STORIES[i].roll(R, d); return v ? [i, ...v] : null; }, ask: (i, ...v) => { const s = STORIES[i]; const t = s.a(...v); return { text: s.text(...v), ask: s.ask, answer: t, wrong: [s.mid(...v), t + 10, t + 1].filter((x) => x !== t), help: [s.first, steps(s.first.replace(/\.$/, ''), 'Write it down', 'Now do the second step'), s.work(...v)] }; } },
    },
    first: [
      { title: 'One step at a time', text: 'You have ₹50. You buy 3 pens at ₹8. How much is left?', play: { type: 'reveal', items: ['Step 1: 3 × 8 = 24', 'Step 2: 50 − 24 = 26'] }, done: '₹26 is left.' },
      { title: 'Do not stop early', text: '24 is not the answer. It is only the first step. Read the question again at the end.', visual: steps('What can I find first?', 'Write it down', 'What does the question want?') },
      { title: 'Another one', text: '4 packs of 6 balls, shared by 3 teams.', play: { type: 'reveal', items: ['Step 1: 4 × 6 = 24 balls', 'Step 2: 24 ÷ 3 = 8 each'] }, done: 'Each team gets 8.' },
    ],
    again: [{ title: 'Draw the bar', text: 'The target is 100. You have 45 and 30. Hop through it.', play: hop([0, 45, 75, 100]), done: 'The last hop is 25. That is what you need.' }],
  },
  {
    title: 'Rough Guess', skillText: 'Estimate sensibly', pace: 11,
    explain: 'Round each number to a friendly one first. A quick guess also shows when an exact answer is wrong.',
    types: {
      add: { w: 2, roll: (R, d) => { const u = d === 1 ? 10 : 100; const near = () => R.int(2, 8) * u + R.pick([-1, 1]) * R.int(1, u / 10 + 1); return [near(), near(), u]; }, ask: (a, b, u) => { const x = Math.round(a / u) * u; const y = Math.round(b / u) * u; return { text: `${a} + ${b} is close to which number?`, options: [x + y, x + y + 3 * u, x + y - 3 * u > 0 ? x + y - 3 * u : x + y + 5 * u, x + y + 6 * u].map(fmt), answer: fmt(x + y), help: [`Round both to the nearest ${u}.`, steps(`Round ${a}`, `Round ${b}`, 'Add the easy numbers'), `${x} + ${y} = ${x + y}.`] }; } },
      times: { w: 3, roll: (R, d) => { const u = d === 1 ? 10 : 100; return [R.int(2, 9) * u + R.pick([-1, 1]) * R.int(1, d === 1 ? 2 : 4), R.int(3, 9)]; }, ask: (a, b) => { const u = a > 95 ? 100 : 10; const x = Math.round(a / u) * u; return { text: `What is the best guess for ${a} × ${b}?`, options: [x * b, x * b * 10, (x * b) / 10, x * b * 2].map(fmt), answer: fmt(x * b), help: [`${a} is nearly a friendly number. Which one?`, steps(`Round ${a}`, `Multiply by ${b}`), `${a} is about ${x}. ${x} × ${b} = ${x * b}.`] }; } },
      share: { w: 2, roll: (R, d) => { const b = R.int(2, 6) * 10 - 1; const q = R.int(2, 3 + d * 2); return d === 1 ? [q * (b + 1) + R.int(1, 4), b] : [q * 10 * (b + 1) + R.int(3, 15), b]; }, ask: (a, b) => { const y = b + 1; const u = a > 950 ? 100 : 10; const x = Math.round(a / y) * y; const t = x / y; return { text: `What is the best guess for ${fmt(a)} ÷ ${b}?`, options: [t, t * 10, t * 3, t + (u === 10 && t < 10 ? 20 : 45)].map(fmt), answer: fmt(t), help: [`${b} is nearly ${y}.`, steps(`Use ${y} for ${b}`, `Find a number near ${fmt(a)} that ${y} fits into`), `${x} ÷ ${y} = ${t}.`] }; } },
    },
    first: [
      { title: 'Friendly numbers', text: '49 + 32 is hard to see. 50 + 30 is easy. So it is close to 80.', visual: { type: 'line', stops: [40, 49, 50], jumps: ['9', '1'] } },
      { title: 'Big times sums', text: '198 × 5.', play: { type: 'reveal', items: ['198 is nearly 200', '200 × 5 = 1000', 'So about 1000'] }, done: 'The real answer is 990. Great guess!' },
      { title: 'Catch mistakes', text: 'Someone says 612 ÷ 19 = 300. 600 ÷ 20 is only 30. So that must be wrong.', visual: { type: 'big', value: '30', label: 'a rough guess' } },
    ],
    again: [{ title: 'Round to help', text: 'Tap the numbers you would use for 98 × 4.', play: { type: 'pick', options: ['100 × 4', '90 × 4', '98 × 10'], right: ['100 × 4'] }, done: '400. The real answer is 392.' }],
  },
  {
    title: 'Number Mix', skillText: 'Worlds 1 to 4 together', pace: 16, mix: [5, 6, 7, 8, 15, 17, 24, 26, 28, 33, 35, 36, 37, 38],
    first: [
      { title: 'Sums from everywhere', text: 'Adding, tables, sharing and number clues are all mixed. Read each one first.', visual: steps('What kind of question is it?', 'Which trick fits?', 'Does the answer make sense?') },
      { title: 'Clue words', text: '"Together again" means LCM. "Left over" means remainder. Tap the LCM one.', play: { type: 'pick', options: ['Bells ring together again', 'Balls left over', 'Shared equally'], right: ['Bells ring together again'] }, done: 'Find the clue, then start.' },
    ],
    again: [{ title: 'Who goes first?', text: 'In a long sum: brackets, then × and ÷, then + and −.', visual: steps('Brackets', '× and ÷', '+ and −') }],
  },
  {
    title: 'Parts Mix', skillText: 'Worlds 5 and 6 together', pace: 16, mix: [43, 44, 45, 47, 48, 53, 54, 55, 56, 57, 58],
    first: [
      { title: 'Three names for one amount', text: 'A half is 1/2, 0.5 and 50%. Change to the one that is easiest.', visual: { type: 'strip', rows: [{ items: ['1/2', '1/4', '1/5'] }, { items: ['0.5', '0.25', '0.2'] }, { items: ['50%', '25%', '20%'] }] } },
      { title: 'Find the match', text: 'Tap everything equal to 3/4.', play: { type: 'pick', options: ['0.75', '34%', '6/8', '75%', '0.34'], right: ['0.75', '6/8', '75%'] }, done: 'Same amount, different names.' },
    ],
    again: [{ title: 'Put them in one form', text: 'To compare 0.6 and 1/2, make both decimals. 0.6 and 0.5.', visual: { type: 'bars', rows: [[6, 10], [5, 10]], labels: ['0.6', '0.5'] } }],
  },
  {
    title: 'Measure Mix', skillText: 'Worlds 7 and 8 together', pace: 16, mix: [62, 63, 65, 66, 67, 73, 74, 75, 76, 77, 78],
    first: [
      { title: 'Match the units', text: 'Change everything to the same unit before you calculate.', visual: steps('3 h 20 min = 200 min', '1 m 20 cm = 120 cm', '2 kg = 2000 g') },
      { title: 'Around or inside?', text: 'Fence is perimeter. Tiles are area. Filling a box is volume. Tap the area jobs.', play: { type: 'pick', options: ['Paint a wall', 'Fence a park', 'Fill a tank', 'Lay a carpet'], right: ['Paint a wall', 'Lay a carpet'] }, done: 'Area covers a surface.' },
    ],
    again: [{ title: 'Draw it', text: 'A quick drawing with numbers on it makes most of these easy.', visual: { type: 'rect', w: 6, h: 4, labels: ['6 m', '4 m'] } }],
  },
  {
    title: 'Captain Mix', skillText: 'World 9 together', pace: 18, mix: [81, 82, 83, 84, 85, 86, 87, 88],
    first: [
      { title: 'What do you know?', text: 'Write what the story tells you. Then write what it wants.', visual: steps('I know...', 'I want...', 'Which trick joins them?') },
      { title: 'One first', text: 'For prices, speed and interest, finding "one" first nearly always helps.', play: { type: 'reveal', items: ['One pen', 'One hour', 'One year'] }, done: 'Then multiply for many.' },
    ],
    again: [{ title: 'Go backwards', text: 'If the average of 4 numbers is 15, the total is 60. Three of them make 42. So the last is 18.', play: hop([0, 42, 60]), done: 'The last hop is 18.' }],
  },
  {
    title: 'Everything Mix', skillText: 'All the worlds together', pace: 17, mix: [8, 17, 25, 28, 36, 38, 46, 47, 48, 54, 56, 58, 63, 65, 67, 74, 77, 78, 82, 83, 85, 88],
    first: [
      { title: 'You know all of this', text: 'Nothing here is new. Take a breath, read slowly and pick your trick.', visual: { type: 'big', value: '9', label: 'worlds of tricks in your bag' } },
      { title: 'A captain checks', text: 'Do these after every answer.', play: { type: 'reveal', items: ['Did I answer the question?', 'Is the unit right?', 'Is the size sensible?'] }, done: 'That is how champions play.' },
    ],
    again: [{ title: 'Start with what you see', text: 'Stuck? Use Hint, draw a picture, or try smaller numbers first.', visual: steps('Draw it', 'Try small numbers', 'Use the trick') }],
  },
];
