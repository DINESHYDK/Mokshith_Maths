/** World 3: Fair Share Ground. Division, remainders and the order of operations. */
import { hop } from '../conceptKit.js';
import { range, steps } from './kit.js';

const divHelp = (t, b) => [
  `Think of the ${b} times table. ${b} times what makes ${t}?`,
  { type: 'skip', step: b, to: t },
  `${b} × ${t / b} = ${t}. So ${t} ÷ ${b} = ${t / b}.`,
];
const quotient = (R, d) => (d === 1 ? R.pick([2, 3, 4, 5, 10]) : d === 2 ? R.pick([5, 6, 7]) : R.pick([7, 8, 9]));
const rollTable = (tables) => (R, d) => {
  const b = R.pick(tables);
  return [b * quotient(R, d), b];
};
const tables = (list) => ({
  divide: { w: 4, key: 'div', roll: rollTable(list), ask: (t, b) => ({ eq: `${t} ÷ ${b} = ?`, answer: t / b, help: divHelp(t, b) }) },
  share: {
    key: 'div', roll: rollTable(list),
    ask: (t, b) => ({ text: `${t} balls are shared equally between ${b} teams. How many balls does each team get?`, answer: t / b, help: [`Sharing equally means divide. Try ${t} ÷ ${b}.`, { type: 'skip', step: b, to: t }, divHelp(t, b)[2]] }),
  },
  teams: {
    key: 'div', roll: rollTable(list),
    ask: (t, b) => ({ text: `${t} players make teams of ${b}. How many teams are there?`, answer: t / b, help: [`How many ${b}s fit in ${t}? Try ${t} ÷ ${b}.`, { type: 'skip', step: b, to: t }, divHelp(t, b)[2]] }),
  },
  back: {
    w: 2, key: 'div', roll: rollTable(list),
    ask: (t, b) => ({ text: 'Which number is missing?', eq: `${b} × ? = ${t}`, answer: t / b, help: [`Count up in ${b}s until you reach ${t}.`, { type: 'skip', step: b, to: t }, `${b} × ${t / b} = ${t}. The missing number is ${t / b}.`] }),
  },
});

const parts = (q) => String(q).split('').map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter(Boolean);
/** Big division: split into friendly parts, one for each digit of the answer. */
const bigDivide = (t, b) => {
  const q = t / b;
  const bits = parts(q).map((p) => p * b);
  return {
    eq: `${t} ÷ ${b} = ?`,
    answer: q,
    wrong: [String(q).replace('0', ''), q + 10, q - 10, q + 1, q + 2].filter(Number),
    help: [
      bits.length > 1 ? `Split ${t} into ${bits.join(' and ')}. Divide each part by ${b}.` : `Hide the zero. Divide, then put the zero back.`,
      steps(bits.length > 1 ? `Split ${t} into ${bits.join(' + ')}` : `Look at ${t}`, `Divide each part by ${b}`, 'Add the answers'),
      `${bits.map((x) => `${x} ÷ ${b} = ${x / b}`).join('. ')}.${bits.length > 1 ? ` ${parts(q).join(' + ')} = ${q}.` : ''}`,
    ],
  };
};
const noCarry = (t, b) => String(t).split('').every((d) => d % b === 0);

const order = (eq, answer, first, then, wrong) => ({
  eq: `${eq} = ?`, answer, wrong: [wrong],
  help: [`Do ${first} first.`, steps('Brackets first', 'Then × and ÷', 'Then + and −'), then],
});

export const WORLD_3 = [
  {
    title: 'Share It Out', skillText: 'Divide by 2, 5 and 10', pace: 7, types: tables([2, 5, 10]),
    explain: 'Use real coins. Share them one by one into equal piles, then count one pile.',
    first: [
      { title: 'Sharing means dividing', text: 'Share 12 balls between 3 teams. Give one to each team every time.', play: { type: 'deal', total: 12, groups: 3 }, done: 'Each team has 4. So 12 ÷ 3 = 4.' },
      { title: 'The sign for sharing', text: '÷ means share equally. 10 ÷ 2 is 10 balls for 2 teams. Each gets 5.', visual: { type: 'groups', groups: 2, each: 5, eq: '10 ÷ 2 = 5' } },
      { title: 'Use the table backwards', text: 'For 35 ÷ 5, ask: 5 times what makes 35? Count in 5s.', play: hop([0, 5, 10, 15, 20, 25, 30, 35]), done: 'That was 7 hops. So 35 ÷ 5 = 7.' },
      { title: 'Your trick', text: 'You know these tables already.', visual: steps('Look at the number after ÷', 'Think of its times table', 'Find how many fit') },
    ],
    again: [
      { title: 'Dividing by 2 is half', text: 'Split 14 into two equal groups.', play: { type: 'deal', total: 14, groups: 2 }, done: 'Half of 14 is 7. So 14 ÷ 2 = 7.' },
      { title: 'Dividing by 10', text: '90 is 9 tens. So 90 ÷ 10 = 9.', visual: { type: 'blocks', numbers: [90], counts: true } },
    ],
  },
  {
    title: 'Smaller Shares', skillText: 'Divide by 3, 4 and 6', pace: 9, types: tables([3, 4, 6]),
    explain: 'Ask it backwards: 4 times what makes 28? Counting up in 4s on fingers is fine.',
    first: [
      { title: 'How many fit?', text: 'Teams of 4. How many teams can 20 players make?', play: { type: 'rows', each: 4, groups: 5 }, done: '5 teams. So 20 ÷ 4 = 5.' },
      { title: 'Dividing by 4', text: 'Halve it, then halve it again. 28 becomes 14, then 7.', visual: { type: 'line', stops: [28, 14, 7], jumps: ['half', 'half'] } },
      { title: 'Think backwards', text: 'For 54 ÷ 6, think 6 × ? = 54. You know 6 × 9 = 54. So the answer is 9.', visual: { type: 'skip', step: 6, to: 54 } },
    ],
    again: [{ title: 'Start from a fact you know', text: '6 × 5 = 30 is easy. How many more 6s reach 42?', play: hop([30, 36, 42]), done: '2 more. 5 and 2 make 7. So 42 ÷ 6 = 7.' }],
  },
  {
    title: 'Tough Shares', skillText: 'Divide by 7, 8 and 9', pace: 11, types: tables([7, 8, 9]),
    explain: 'Start from times 5 or times 10, which he knows, then count on or back.',
    first: [
      { title: 'Start from times 5', text: 'For 56 ÷ 8, you know 8 × 5 = 40. Now count on in 8s.', play: hop([40, 48, 56]), done: '2 more. 5 and 2 make 7. So 56 ÷ 8 = 7.' },
      { title: 'Or start from times 10', text: 'For 81 ÷ 9, you know 9 × 10 = 90. That is one 9 too many.', play: hop([90, 81], '−'), done: 'So 81 ÷ 9 = 9.' },
      { title: 'Check it', text: 'Multiply back. If 63 ÷ 7 = 9, then 9 × 7 must be 63. It is!', visual: steps('Divide', 'Multiply back', 'Same number? You are right!') },
    ],
    again: [{ title: 'Line them up', text: 'Bring out rows of 7 until you have 21.', play: { type: 'rows', each: 7, groups: 3 }, done: '3 rows. So 21 ÷ 7 = 3.' }],
  },
  {
    title: 'Fact Families', skillText: 'Times and divide together', pace: 10,
    explain: 'Write the three numbers on paper, such as 5, 6 and 30. Make two times sums and two divide sums with them.',
    types: {
      times: { w: 2, roll: (R, d) => [R.int(d + 1, 9), quotient(R, d)], ask: (a, b) => ({ text: 'Which number is missing?', eq: `${a} × ? = ${a * b}`, answer: b, help: [`Turn it around. What is ${a * b} ÷ ${a}?`, { type: 'skip', step: a, to: a * b }, `${a * b} ÷ ${a} = ${b}. So the missing number is ${b}.`] }) },
      total: { w: 2, roll: (R, d) => [R.int(2, d === 1 ? 5 : 9), quotient(R, d)], ask: (b, q) => ({ text: 'Which number is missing?', eq: `? ÷ ${b} = ${q}`, answer: b * q, wrong: [b * q + b, b * q - b, b + q], help: [`Go backwards. Each team got ${q}, and there were ${b} teams. Multiply.`, { type: 'groups', groups: Math.min(b, 9), each: q }, `${q} × ${b} = ${q * b}. The missing number is ${q * b}.`] }) },
      by: { w: 2, roll: (R, d) => [R.int(2, d === 1 ? 5 : 9), quotient(R, d)], ask: (b, q) => ({ text: 'Which number is missing?', eq: `${b * q} ÷ ? = ${q}`, answer: b, wrong: [b + 1, b - 1, b * q - q], help: [`${q} times what makes ${b * q}?`, { type: 'skip', step: q, to: b * q }, `${q} × ${b} = ${b * q}. The missing number is ${b}.`] }) },
      divide: { w: 2, roll: rollTable(range(3, 9)), ask: (t, b) => ({ eq: `${t} ÷ ${b} = ?`, answer: t / b, help: divHelp(t, b) }) },
    },
    first: [
      { title: 'One family, four facts', text: '5, 6 and 30 belong together. Tap to see all their facts.', play: { type: 'reveal', items: ['5 × 6 = 30', '6 × 5 = 30', '30 ÷ 5 = 6', '30 ÷ 6 = 5'] }, done: 'Three numbers make four facts.' },
      { title: 'Missing the big number', text: '? ÷ 4 = 8. The big number comes first in a divide. So multiply: 8 × 4 = 32.', visual: { type: 'groups', groups: 4, each: 8, eq: '32 ÷ 4 = 8' } },
      { title: 'Missing a small number', text: '72 ÷ ? = 9. Ask: 9 times what makes 72? The answer is 8.', visual: { type: 'skip', step: 9, to: 72 } },
    ],
    again: [{ title: 'Big or small?', text: 'Tap every sum where the missing number is the big one.', play: { type: 'pick', options: ['? ÷ 3 = 5', '3 × ? = 15', '? ÷ 7 = 2', '20 ÷ ? = 4'], right: ['? ÷ 3 = 5', '? ÷ 7 = 2'] }, done: 'To find the big number, multiply.' }],
  },
  {
    title: 'Left Over', skillText: 'Find the remainder', pace: 12, long: true,
    explain: 'Use coins. Make equal piles until you cannot make another one. What is left is the remainder.',
    types: {
      remainder: { w: 4, key: 'rem', roll: (R, d) => { const b = R.int(d === 1 ? 2 : 3, d === 1 ? 5 : 9); return [b * R.int(2, d === 3 ? 9 : 5) + R.int(1, b - 1), b]; }, ask: (t, b) => ({ text: `What is the remainder of ${t} ÷ ${b}?`, answer: t % b, wrong: [Math.floor(t / b), b - (t % b)], help: [`Which number in the ${b} times table is just below ${t}? How much is left?`, { type: 'skip', step: b, to: t - (t % b) }, `${b} × ${Math.floor(t / b)} = ${t - (t % b)}. ${t} − ${t - (t % b)} = ${t % b}. So ${t % b} is left over.`] }) },
      boxes: { w: 2, key: 'rem', roll: (R, d) => { const b = R.int(3, d === 1 ? 5 : 8); return [b * R.int(2, d === 3 ? 8 : 5) + R.int(1, b - 1), b]; }, ask: (t, b) => ({ text: `${t} balls go into boxes of ${b}. How many balls are left over?`, answer: t % b, wrong: [Math.floor(t / b), b - (t % b)], help: [`Fill as many boxes of ${b} as you can. What is left?`, { type: 'skip', step: b, to: t - (t % b) }, `${b} × ${Math.floor(t / b)} = ${t - (t % b)}. ${t} − ${t - (t % b)} = ${t % b}. So ${t % b} left over.`] }) },
    },
    first: [
      { title: 'Not always equal', text: 'Share 14 balls between 4 teams.', play: { type: 'deal', total: 14, groups: 4 }, done: 'Each team has 3, and 2 are left over. 2 is the remainder.' },
      { title: 'Find the closest number', text: 'For 29 ÷ 4, count in 4s and stop before you go past 29.', visual: { type: 'skip', step: 4, to: 28 } },
      { title: 'See what is left', text: '28 is the closest. 29 is 1 more. So the remainder is 1.', play: hop([28, 29]), done: '29 − 28 = 1.' },
      { title: 'A safety check', text: 'The remainder must be smaller than the number you divide by. If not, one more group fits.', visual: steps('Find the closest table number', 'Take it away', 'Is it small enough?') },
    ],
    again: [{ title: 'Make rows', text: 'You have 17 balls. Bring out rows of 5.', play: { type: 'rows', each: 5, groups: 3 }, done: '15 used. 17 − 15 = 2 left over.' }],
  },
  {
    title: 'Long Innings', skillText: 'Divide 2-digit numbers', pace: 18, long: true,
    explain: 'Paper is fine. Share the tens first. Swap any ten that is left for 10 ones, then share the ones.',
    types: {
      two: { roll: (R, d) => { for (let i = 0; i < 99; i += 1) { const b = R.int(2, d === 3 ? 9 : 5); const q = R.int(11, Math.floor(99 / b)); if (b * q < 100 && q > 10 && (noCarry(b * q, b) ? d === 1 : d > 1)) return [b * q, b]; } return [48, 4]; }, ask: bigDivide },
    },
    first: [
      { title: 'Tens first, then ones', text: '48 ÷ 4: share 4 tens, then 8 ones.', play: { type: 'reveal', items: ['40 ÷ 4 = 10', '8 ÷ 4 = 2', '10 + 2 = 12'] }, done: 'So 48 ÷ 4 = 12.' },
      { title: 'When a ten is left', text: '72 ÷ 3: 7 tens do not share equally by 3. Use 60 and 12 instead.', visual: { type: 'box', cols: [60, 12], rows: ['÷ 3'] } },
      { title: 'Join the answers', text: '60 ÷ 3 = 20 and 12 ÷ 3 = 4. Join them.', play: hop([20, 24]), done: 'So 72 ÷ 3 = 24.' },
    ],
    again: [{ title: 'Take away big chunks', text: '96 ÷ 8: ten 8s make 80. Then 16 is left, which is two 8s.', play: hop([0, 80, 96]), done: '10 and 2 make 12. So 96 ÷ 8 = 12.' }],
  },
  {
    title: 'Test Match', skillText: 'Divide 3-digit numbers', pace: 25, long: true,
    explain: 'Paper is fine. Share hundreds, then tens, then ones. Say each step out loud, and write a 0 when nothing fits.',
    types: {
      three: { roll: (R, d) => { for (let i = 0; i < 400; i += 1) { const b = R.int(2, d === 1 ? 4 : 9); const q = R.int(Math.ceil(101 / b), Math.floor(999 / b)); const zero = /^\d0\d$/.test(q); if (d === 1 ? noCarry(b * q, b) && !zero : d === 2 ? !zero && !noCarry(b * q, b) : zero || b > 5) return [b * q, b]; } return [248, 2]; }, ask: bigDivide },
    },
    first: [
      { title: 'Three jumps', text: '248 ÷ 2: hundreds, tens, ones.', play: { type: 'reveal', items: ['200 ÷ 2 = 100', '40 ÷ 2 = 20', '8 ÷ 2 = 4', '100 + 20 + 4 = 124'] }, done: 'So 248 ÷ 2 = 124.' },
      { title: 'When hundreds are too small', text: '432 ÷ 6: 4 hundreds are not enough for 6. Use 420 and 12.', visual: { type: 'box', cols: [420, 12], rows: ['÷ 6'] } },
      { title: 'Watch the zero', text: '816 ÷ 8 is 800 ÷ 8 = 100 and 16 ÷ 8 = 2. That is 102, not 12!', visual: { type: 'big', value: '102', label: 'the 0 keeps the tens house' } },
    ],
    again: [{ title: 'Guess first', text: '315 ÷ 5 is near 300 ÷ 5 = 60. The answer must be close to 60.', play: hop([60, 63]), done: '15 ÷ 5 = 3 more. So 315 ÷ 5 = 63.' }],
  },
  {
    title: 'Batting Order', skillText: 'Which part comes first?', pace: 15, long: true,
    explain: 'Circle the brackets first. Then circle × and ÷. Do the circled parts before any adding or taking away.',
    types: {
      addTimes: { w: 2, roll: (R, d) => [R.int(2, d * 9), R.int(2, 4 + d), R.int(2, 9)], ask: (a, b, c) => order(`${a} + ${b} × ${c}`, a + b * c, `${b} × ${c}`, `${b} × ${c} = ${b * c}. ${a} + ${b * c} = ${a + b * c}.`, (a + b) * c) },
      takeShare: { w: 2, roll: (R, d) => { const c = R.int(2, 9); const q = R.int(2, 3 + d); return [q + R.int(5, d * 15), c * q, c]; }, ask: (a, b, c) => order(`${a} − ${b} ÷ ${c}`, a - b / c, `${b} ÷ ${c}`, `${b} ÷ ${c} = ${b / c}. ${a} − ${b / c} = ${a - b / c}.`, a - b / c + 1) },
      bracket: { w: 2, roll: (R, d) => [R.int(2, 3 + 2 * d), R.int(2, 3 + d), R.int(2, 6)], ask: (a, b, c) => order(`(${a} + ${b}) × ${c}`, (a + b) * c, `the brackets, ${a} + ${b},`, `${a} + ${b} = ${a + b}. ${a + b} × ${c} = ${(a + b) * c}.`, a + b * c) },
      long: { w: 2, roll: (R, d) => (d < 3 ? null : [R.int(4, 9), R.int(2, 6), R.int(2, 5), R.int(2, 9)]), ask: (a, b, c, e) => order(`(${a} + ${b}) × ${c} − ${e}`, (a + b) * c - e, `the brackets, ${a} + ${b},`, `${a} + ${b} = ${a + b}. ${a + b} × ${c} = ${(a + b) * c}. ${(a + b) * c} − ${e} = ${(a + b) * c - e}.`, a + b * c - e) },
    },
    first: [
      { title: 'Who bats first?', text: 'In a long sum, × and ÷ go before + and −. Look at 2 + 3 × 4.', play: { type: 'reveal', items: ['3 × 4 = 12 bats first', '2 + 12 = 14'] }, done: '14, not 20!' },
      { title: 'Brackets are captains', text: 'Brackets always go first. (2 + 3) × 4 is 5 × 4 = 20.', visual: steps('Brackets', '× and ÷', '+ and −') },
      { title: 'Spot what goes first', text: 'Tap every sum where you multiply first.', play: { type: 'pick', options: ['5 + 2 × 3', '(5 + 2) × 3', '9 − 2 × 4', '(9 − 2) × 4'], right: ['5 + 2 × 3', '9 − 2 × 4'] }, done: 'Brackets change the order.' },
    ],
    again: [{ title: 'Think of a story', text: 'You have ₹2. You get 3 notes of ₹4. That is 2 + 3 × 4. Do the notes first: 12. Then add 2.', visual: steps('3 × 4 = 12', '2 + 12 = 14') }],
  },
];
