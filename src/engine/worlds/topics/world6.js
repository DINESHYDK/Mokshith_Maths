/** World 6: Decimal Dash. Decimals and percent. */
import { hop } from '../conceptKit.js';
import { dec, range, simple, steps } from './kit.js';

const tenths = (n) => ({ type: 'bars', rows: [[n, 10]] });
/** Bars with a name in front, and a + − or = when they make a sum. */
const named = (rows, labels, more) => ({ type: 'bars', rows, labels, ...more });
const grid = (n) => ({ type: 'grid', shaded: n });
const FRACTIONS = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [3, 25]];
const frac = (R, d) => R.pick(FRACTIONS.slice(d === 1 ? 0 : d === 2 ? 3 : 7, d === 1 ? 5 : d === 2 ? 11 : 16));
/** 2.5 and 1.75 become 2.50 and 1.75. */
const pad = (a, b) => { const l = Math.max(...[a, b].map((x) => (dec(x).split('.')[1] ?? '').length)); return [a.toFixed(l), b.toFixed(l)]; };

const addDots = (a, b, sign) => {
  const [x, y] = pad(a, b);
  const t = sign === '+' ? a + b : a - b;
  return {
    eq: `${dec(a)} ${sign} ${dec(b)} = ?`, answer: dec(t), keys: '.', wrong: [dec(t + 1), dec(t + 0.1), dec(t * 10), dec(t / 10)],
    help: ['Put the points in one straight line. Fill the gaps with 0.', { type: 'stack', rows: [x, `${sign} ${y}`] }, `${x} ${sign} ${y} = ${dec(t)}.`],
  };
};

export const WORLD_6 = [
  {
    title: 'Tenths', skillText: 'The first decimal place', pace: 9,
    explain: 'One rupee is ten 10-paise coins. Three of them are 0.3 of a rupee.',
    types: {
      see: { w: 2, key: 't', roll: (R) => [R.int(1, 9)], ask: (n) => ({ text: 'What decimal is coloured?', visual: tenths(n), answer: dec(n / 10), keys: '.', wrong: [n, dec(n / 100), dec((10 - n) / 10)], help: ['The bar has 10 parts. Each one is 0.1.', tenths(n), `${n} of 10 parts is ${n} tenths. That is ${dec(n / 10)}.`] }) },
      words: { w: 2, roll: (R, d) => [d === 1 ? 0 : R.int(1, 9), R.int(1, 9)], ask: (w, n) => ({ text: w ? `Write ${w} whole${w === 1 ? '' : 's'} and ${n} tenth${n === 1 ? '' : 's'} as a decimal.` : `Write ${n} tenth${n === 1 ? '' : 's'} as a decimal.`, answer: dec(w + n / 10), keys: '.', wrong: [`${w}${n}`, dec(w + n / 100), dec(n + w / 10)], help: ['Wholes go before the point. Tenths go after it.', tenths(n), `${w} before the point and ${n} after it: ${dec(w + n / 10)}.`] }) },
      frac: { w: 2, roll: (R, d) => [d === 1 ? R.int(1, 9) : R.int(11, 49)], ask: (n) => (n % 10 ? { text: 'Write it as a decimal.', eq: `${n}/10 = ?`, answer: dec(n / 10), keys: '.', wrong: [`${n}.10`, dec(n / 100), `${n}`], help: ['Dividing by 10 moves every digit one house right.', tenths(n % 10), `${n} ÷ 10 = ${dec(n / 10)}.`] } : { text: 'Write it as a whole number.', eq: `${n}/10 = ?`, answer: n / 10, help: ['How many tens fit?', steps(`${n} ÷ 10`), `${n} ÷ 10 = ${n / 10}.`] }) },
    },
    first: [
      { title: 'Ten equal parts', text: 'Cut one whole into 10 parts. Each part is one tenth. Colour 3 of them.', play: { type: 'slice', parts: 10, goal: 3 }, done: '3 tenths. We write 0.3.' },
      { title: 'The point', text: 'The point shows where the wholes stop. After it come the tenths.', visual: { type: 'strip', rows: [{ items: ['1', '.', '4'] }, { items: ['1 whole', '', '4 tenths'] }] } },
      { title: 'More than one', text: '1 whole and 4 tenths is 1.4.', visual: { type: 'line', stops: ['1', '1.4', '2'], jumps: ['4 tenths', '6 tenths'] } },
      { title: 'Ten tenths', text: 'After 0.9 comes 1, not 0.10. Ten tenths make one whole!', play: hop([0.7, 0.8, 0.9, 1]), done: '0.7, 0.8, 0.9, 1.' },
    ],
    again: [{ title: 'Think of coins', text: 'A 10-paise coin is 0.1 of a rupee. Seven coins make ₹0.7.', visual: { ...tenths(7), eq: '7 tenths = 0.7' } }],
  },
  {
    title: 'Hundredths', skillText: 'The second decimal place', pace: 11,
    explain: 'A 1-paisa coin is one hundredth of a rupee. 45 paise is ₹0.45, and 6 paise is ₹0.06.',
    types: {
      words: { w: 3, key: 'h', roll: (R, d) => [d === 1 ? R.int(11, 99) : d === 2 ? R.int(1, 9) : R.int(101, 499)], ask: (n) => ({ text: `Write ${n} hundredths as a decimal.`, answer: dec(n / 100), keys: '.', wrong: [dec(n / 10), dec(n / 1000), n], help: ['Hundredths need two places after the point.', grid(n % 100), `${n} ÷ 100 = ${dec(n / 100)}.`] }) },
      see: { w: 2, key: 'h', roll: (R) => [R.int(1, 99)], ask: (n) => ({ text: 'What decimal is coloured?', visual: grid(n), answer: dec(n / 100), keys: '.', wrong: [dec(n / 10), n, dec((100 - n) / 100)], help: ['Each square is one hundredth. A full column is one tenth.', grid(n), `${n} of 100 squares is ${dec(n / 100)}.`] }) },
      worth: { w: 3, roll: (R) => { const s = R.some(range(1, 9), 3); return [Number(`${s[0]}.${s[1]}${s[2]}`), R.int(0, 2)]; }, ask: (n, i) => { const d = String(n).replace('.', '')[i]; const v = dec(d / 10 ** i); return { text: `What is the ${d} worth in ${n}?`, answer: v, keys: '.', wrong: [`${d}`, dec(d / 10), dec(d / 100)], help: ['Is it before the point, in the first place, or in the second place?', { type: 'strip', rows: [{ items: String(n).split(''), on: [i ? i + 1 : 0] }, { items: ['ones', '.', 'tenths', 'hundredths'] }] }, `It is in the ${['ones', 'tenths', 'hundredths'][i]} place. So it is worth ${v}.`] }; } },
    },
    first: [
      { title: 'One hundred squares', text: 'Cut one whole into 100 squares. Each one is a hundredth. 45 squares are 0.45.', visual: { ...grid(45), eq: '0.45' } },
      { title: 'A column is a tenth', text: '10 squares make 1 tenth. So 0.45 is 4 tenths and 5 hundredths.', play: { type: 'reveal', items: ['4 full columns: 0.4', '5 single squares: 0.05', 'Together: 0.45'] }, done: 'First place tenths, second place hundredths.' },
      { title: 'Only a few squares', text: '6 hundredths has no full column. Put 0 in the tenths place: 0.06.', visual: { ...grid(6), eq: '0.06' } },
    ],
    again: [{ title: 'Which is 6 hundredths?', text: 'Tap the right one.', play: { type: 'pick', options: ['0.6', '0.06', '6.00', '0.60'], right: ['0.06'] }, done: '0.6 is 6 tenths. That is 10 times bigger.' }],
  },
  {
    title: 'Decimal Duel', skillText: 'Compare decimals', pace: 10,
    explain: 'Add a zero so both numbers have the same length. 0.5 is 0.50, and that beats 0.45.',
    types: {
      two: { w: 3, roll: (R, d) => { const a = d === 1 ? R.int(1, 9) * 10 : R.int(1, 9) * 10; const b = d === 1 ? R.int(1, 9) * 10 : R.int(11, 99); return a !== b && (d === 1 || b % 10) ? [a / 100, b / 100] : null; }, ask: (a, b) => { const [x, y] = pad(a, b); return { text: 'Which is bigger?', options: [dec(a), dec(b)], answer: dec(Math.max(a, b)), help: ['Give both the same number of places. Then compare.', named([[Math.round(a * 100), 100], [Math.round(b * 100), 100]], [dec(a), dec(b)], { plain: true }), `${x} and ${y}. ${dec(Math.max(a, b))} is bigger.`] }; } },
      three: { w: 3, roll: (R, d) => { const w = R.int(1, 9); const [x, y] = R.some(range(1, 9), 2); return d === 1 ? [w + x / 10, w + y / 10, w + 1 + x / 10].map((n) => Number(dec(n))) : [w + x / 10, w + x / 100, w + 0.1 + y / 100].map((n) => Number(dec(n))); }, ask: (...v) => ({ text: 'Which is the smallest?', options: [...new Set(v.map(dec))], answer: dec(Math.min(...v)), help: ['Compare the wholes. Then the tenths. Then the hundredths.', { type: 'stack', rows: v.map((n) => n.toFixed(2)) }, `In order: ${[...v].sort((p, q) => p - q).map(dec).join(', ')}.`] }) },
    },
    first: [
      { title: 'Compare the tenths', text: '0.7 beats 0.4. 7 tenths is more than 4 tenths.', visual: named([[7, 10], [4, 10]], ['0.7', '0.4']) },
      { title: 'Longer is not bigger', text: 'Is 0.45 bigger than 0.5? No! 0.5 is 0.50. And 50 hundredths beat 45.', visual: named([[50, 100], [45, 100]], ['0.50', '0.45'], { plain: true }) },
      { title: 'Line them up', text: 'Tap from smallest to biggest.', play: { type: 'order', items: ['2.03', '2.13', '2.3'] }, done: 'Look at the tenths: 0, 1, 3.' },
    ],
    again: [{ title: 'Use money', text: '₹0.5 is 50 paise. ₹0.45 is 45 paise. Which would you like?', visual: steps('₹0.5 is 50 paise', '₹0.45 is 45 paise', '0.5 is bigger') }],
  },
  {
    title: 'Line Up the Dots', skillText: 'Add and subtract decimals', pace: 16, long: true,
    explain: 'Write one number under the other with the points in a straight line. Fill gaps with 0, then add as usual.',
    types: {
      add: { w: 3, roll: (R, d) => (d === 1 ? [R.int(1, 5) / 10, R.int(1, 4) / 10] : d === 2 ? [R.int(11, 59) / 10, R.int(11, 39) / 10] : [R.int(11, 69) / 10, R.int(101, 399) / 100]), ask: (a, b) => addDots(a, b, '+') },
      take: { w: 3, roll: (R, d) => { const [a, b] = d === 1 ? [R.int(5, 9) / 10, R.int(1, 4) / 10] : d === 2 ? [R.int(41, 99) / 10, R.int(11, 39) / 10] : [R.int(5, 9), R.int(101, 399) / 100]; return [a, b]; }, ask: (a, b) => addDots(a, b, '−') },
    },
    first: [
      { title: 'Tenths with tenths', text: '0.3 + 0.4 is 3 tenths and 4 tenths. That is 7 tenths, 0.7.', visual: named([[3, 10], [4, 10, 0], [7, 10, 3]], ['0.3', '0.4', '0.7'], { signs: ['', '+', '='] }) },
      { title: 'One straight line', text: 'For 2.5 + 1.75, line up the points. Write 2.5 as 2.50.', visual: { type: 'stack', rows: ['2.50', '+ 1.75', '4.25'] } },
      { title: 'Taking away from a whole', text: '6 has a hidden point. 6 is 6.00.', play: { type: 'reveal', items: ['6.00 − 2.35', '6 − 2 = 4', '4 − 0.35 = 3.65'] }, done: '6 − 2.35 = 3.65.' },
    ],
    again: [{ title: 'Hop to the next whole', text: 'From 2.35 up to 6.', play: hop(['2.35', '2.4', '3', '6'].map(Number)), done: '0.05 and 0.6 and 3. That is 3.65.' }],
  },
  {
    title: 'Moving Dots', skillText: 'Multiply and divide decimals', pace: 15, long: true,
    explain: 'Work it out without the point first. Then guess roughly how big the answer should be and put the point back.',
    types: {
      ten: { w: 3, roll: (R, d) => [R.int(1, d === 1 ? 99 : 999) / (d === 1 ? 10 : 100), R.pick(d === 1 ? [10] : [10, 100])], ask: (a, b) => ({ eq: `${dec(a)} × ${b} = ?`, answer: dec(a * b), keys: '.', wrong: [dec(a * b * 10), dec((a * b) / 10), dec(a)].filter((x) => x !== dec(a * b)).concat(dec(a * b + 1)), help: [`The digits move ${b === 10 ? 'one house' : 'two houses'} left. The number gets bigger.`, steps(`Start with ${dec(a)}`, `Move ${b === 10 ? 'one house' : 'two houses'}`, 'Check that it is bigger'), `${dec(a)} × ${b} = ${dec(a * b)}.`] }) },
      times: { w: 3, roll: (R, d) => [R.int(2, d * 20) / 10, R.int(2, 3 + 2 * d)], ask: (a, b) => { const n = Math.round(a * 10); return { eq: `${dec(a)} × ${b} = ?`, answer: dec(a * b), keys: '.', wrong: [`${n * b}`, dec((n * b) / 100), dec(a * b + 1)], help: [`Do ${n} × ${b} first. Then divide by 10.`, steps(`${n} × ${b}`, 'Put the point back', 'Does the size make sense?'), `${n} × ${b} = ${n * b}. ${dec(a)} has one decimal place, so the answer is ${dec(a * b)}.`] }; } },
      share: { w: 3, roll: (R, d) => { const b = R.pick(d === 1 ? [2, 10] : [2, 3, 4, 5, 6]); const q = R.int(2, d * 15); return b === 10 ? [q, 10] : [(q * b) / 10, b]; }, ask: (a, b) => ({ eq: `${dec(a)} ÷ ${b} = ?`, answer: dec(a / b), keys: '.', wrong: [dec((a / b) * 10), dec(a / b / 10), dec(a / b + 1)], help: [b === 10 ? 'The digits move one house right. The number gets smaller.' : `Think of ${dec(a)} as ${dec(a * 10)} tenths. Share those by ${b}.`, steps('Work in tenths', `Share by ${b}`, 'Put the point back'), b === 10 ? `${dec(a)} ÷ 10 = ${dec(a / b)}.` : `${dec(a * 10)} ÷ ${b} = ${dec((a * 10) / b)}. That is ${dec((a * 10) / b)} tenths, or ${dec(a / b)}.`] }) },
    },
    first: [
      { title: 'Times 10', text: '0.6 × 10. Six tenths, ten times, is 6 wholes.', visual: { type: 'strip', rows: [{ label: '0.6', items: ['0', '.', '6'] }, { label: '× 10', items: ['6', '.', '0'] }] } },
      { title: 'Hide the point', text: 'For 1.2 × 4, think 12 × 4.', play: { type: 'reveal', items: ['12 × 4 = 48', '1 × 4 is about 4', 'So the answer is 4.8, not 48'] }, done: 'A rough guess shows where the point goes.' },
      { title: 'Sharing', text: '7.5 ÷ 3. That is 75 tenths ÷ 3 = 25 tenths. So 2.5.', visual: steps('75 ÷ 3 = 25', '25 tenths', '2.5') },
    ],
    again: [{ title: 'Add it up', text: '1.2 × 4 is 1.2, four times.', play: hop([0, 1.2, 2.4, 3.6, 4.8]), done: '4.8. The hops prove it.' }],
  },
  {
    title: 'Two Names', skillText: 'Fractions and decimals', pace: 13,
    explain: 'Make the bottom of the fraction 10 or 100. Then the top is the decimal. 1/4 is 25/100, so it is 0.25.',
    types: {
      toDec: { w: 3, key: 'two', roll: (R, d) => frac(R, d), ask: (a, b) => { const to = 10 % b ? 100 : 10; const n = (a * to) / b; return { text: 'Write it as a decimal.', eq: `${a}/${b} = ?`, answer: dec(a / b), keys: '.', wrong: [`${a}.${b}`, `0.${b}`, dec(a / b / 10), dec(a / b + 0.1)], help: [`Change the bottom to ${to}.`, named([[a, b], [n, to]], [`${a}/${b}`, `?/${to}`], { signs: ['', '='], plain: to === 100 }), `${a}/${b} = ${n}/${to}. That is ${dec(a / b)}.`] }; } },
      toFrac: { w: 3, key: 'two', roll: (R, d) => frac(R, d), ask: (a, b) => { const to = 10 % b ? 100 : 10; const n = (a * to) / b; return { text: 'Write it as a fraction in simplest form.', eq: `${dec(a / b)} = ?`, answer: `${a}/${b}`, keys: '/', wrong: [`${a}/${b * 2}`, `1/${n}`, `${n}/${to * 10}`], help: [n === a ? `Read it out: ${n} ${to === 10 ? 'tenths' : 'hundredths'}.` : `${dec(a / b)} is ${n}/${to}. Now make it simpler.`, to === 100 ? grid(n) : tenths(n), n === a ? `${n} ${to === 10 ? 'tenths' : 'hundredths'} is ${n}/${to}.` : `${n}/${to} = ${simple(n, to)}.`] }; } },
    },
    first: [
      { title: 'Same amount, two names', text: '1/2 is 5/10. That is 5 tenths, or 0.5.', visual: named([[1, 2], [5, 10]], ['1/2', '5/10'], { signs: ['', '='], eq: '1/2 = 0.5' }) },
      { title: 'Quarters need 100', text: '4 does not fit into 10. But it fits into 100. 1/4 = 25/100 = 0.25.', visual: { ...grid(25), eq: '1/4 = 0.25' } },
      { title: 'And back', text: '0.4 is 4 tenths.', play: { type: 'reveal', items: ['0.4 = 4/10', 'Divide both by 2', '2/5'] }, done: '0.4 = 2/5.' },
      { title: 'Match them', text: 'Tap every name for one half.', play: { type: 'pick', options: ['0.5', '5/10', '0.2', '50/100', '1.2', '2/4'], right: ['0.5', '5/10', '50/100', '2/4'] }, done: 'Four names, one amount.' },
    ],
    again: [{ title: 'Learn these three', text: 'They come up all the time.', visual: { type: 'strip', rows: [{ items: ['1/4', '1/2', '3/4'] }, { items: ['0.25', '0.5', '0.75'] }] } }],
  },
  {
    title: 'Hundred Grid', skillText: 'See percent', pace: 10,
    explain: 'Percent means "out of 100". 25 out of 100 marks is 25%.',
    types: {
      see: { w: 2, roll: (R, d) => [d === 1 ? R.int(1, 9) * 10 : R.int(1, 99)], ask: (n) => ({ text: 'What percent is coloured?', visual: grid(n), ask: '?%', answer: n, wrong: [100 - n, n + 10, n + 5], help: ['There are 100 squares. A full column is 10.', grid(n), `${n} of 100 squares is ${n}%.`] }) },
      frac: { w: 3, roll: (R, d) => frac(R, d), ask: (a, b) => ({ text: `Write ${a}/${b} as a percent.`, ask: '?%', answer: (a * 100) / b, wrong: [b, a * 10, (a * 100) / b + 10], help: ['Make the bottom 100. The top is the percent.', grid((a * 100) / b), `100 ÷ ${b} = ${100 / b}. ${a} × ${100 / b} = ${(a * 100) / b}. So it is ${(a * 100) / b}%.`] }) },
      dec: { w: 3, roll: (R, d) => [d === 1 ? R.int(1, 9) * 10 : d === 2 ? R.int(11, 99) : R.int(1, 9)], ask: (n) => ({ text: `Write ${dec(n / 100)} as a percent.`, ask: '?%', answer: n, wrong: [n % 10 ? n * 10 : n / 10, n + 10, dec(n / 100)], help: ['How many hundredths is it?', grid(n), `${dec(n / 100)} is ${n} hundredths. That is ${n}%.`] }) },
    },
    first: [
      { title: 'Out of 100', text: 'Percent means out of 100. Here 25 of 100 squares are coloured. That is 25%.', visual: { ...grid(25), eq: '25%' } },
      { title: 'Half is 50%', text: 'Half of 100 is 50. So 1/2 = 50%. All of it is 100%.', visual: { ...grid(50), eq: '1/2 = 50%' } },
      { title: 'From a decimal', text: '0.35 is 35 hundredths. That is 35%. And 0.5 is 50 hundredths, so 50%, not 5%.', visual: { type: 'strip', rows: [{ items: ['0.35', '0.5', '0.05'] }, { items: ['35%', '50%', '5%'] }] } },
      { title: 'Match them', text: 'Tap everything equal to 25%.', play: { type: 'pick', options: ['1/4', '0.25', '2.5', '25/100', '1/25', '0.4'], right: ['1/4', '0.25', '25/100'] }, done: 'Three names for the same amount.' },
    ],
    again: [{ title: 'Test marks', text: '3 out of 5 is the same as 60 out of 100. So 3/5 = 60%.', visual: named([[3, 5], [60, 100]], ['3/5', '60%'], { signs: ['', '='], plain: true }) }],
  },
  {
    title: 'Percent Power', skillText: 'Percent of a number', pace: 16, long: true,
    explain: 'Find 10% first by dividing by 10. Then double it for 20%, or halve it for 5%.',
    types: {
      of: { w: 4, roll: (R, d) => (d === 1 ? [R.pick([10, 50]), 10 * R.int(2, 20)] : d === 2 ? [R.pick([20, 25, 30, 40, 75]), 20 * R.int(1, 15)] : [R.pick([5, 15, 35, 45, 60]), 20 * R.int(2, 20)]), ask: (p, n) => { const t = (p * n) / 100; const ten = n / 10; const work = p === 50 ? `Half of ${n} is ${t}.` : p === 25 ? `Half of ${n} is ${n / 2}. Half of ${n / 2} is ${t}.` : p === 75 ? `A quarter is ${n / 4}. ${n / 4} × 3 = ${t}.` : p % 10 === 0 ? `10% is ${ten}.${p > 10 ? ` ${ten} × ${p / 10} = ${t}.` : ''}` : `10% is ${ten}. 5% is ${ten / 2}.${p > 5 ? ` ${(ten * (p - 5)) / 10} + ${ten / 2} = ${t}.` : ''}`; return { text: `What is ${p}% of ${n}?`, answer: dec(t), wrong: [ten, n - p, t + 10, t * 2].map(dec), help: [p === 50 ? '50% is one half.' : p === 25 || p === 75 ? '25% is one quarter.' : 'Find 10% first. Then build the rest.', { ...grid(p), note: `All 100 squares are ${n}.` }, work] }; } },
      off: { w: 2, roll: (R, d) => (d === 1 ? null : [R.pick([10, 20, 25, 50]), 20 * R.int(2, 10 + d * 5)]), ask: (p, n) => { const cut = (p * n) / 100; return { text: `A bat costs ₹${n}. It is ${p}% off. What is the new price?`, ask: '₹?', answer: n - cut, wrong: [cut, n - p, n + cut], help: ['Find the money off. Then take it away from the price.', steps(`Find ${p}% of ₹${n}`, 'Take it away'), `${p}% of ${n} is ${cut}. ${n} − ${cut} = ${n - cut}.`] }; } },
    },
    first: [
      { title: '10% is easy', text: 'Divide by 10. 10% of 250 is 25.', visual: { type: 'bars', rows: [[1, 10]], note: 'The whole bar is 250. One part is 25.' } },
      { title: 'Build the rest', text: 'To find 15% of 80:', play: { type: 'reveal', items: ['10% of 80 is 8', '5% is half of that: 4', '8 + 4 = 12'] }, done: '15% of 80 is 12.' },
      { title: 'Two shortcuts', text: '50% is a half. 25% is a quarter.', visual: named([[1, 2], [1, 4]], ['50%', '25%']) },
      { title: 'Sale time', text: '20% off ₹350. 20% is ₹70. So pay 350 − 70 = ₹280.', visual: steps('Find the part', 'Take it away', 'That is the new price') },
    ],
    again: [{ title: 'Ten equal parts', text: 'Find 30% of 60. Colour 3 of the 10 parts.', play: { type: 'slice', parts: 10, goal: 3 }, done: 'Each part is 6. 3 × 6 = 18.' }],
  },
];
