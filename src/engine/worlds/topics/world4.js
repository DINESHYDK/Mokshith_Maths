/** World 4: Number Detectives. Big numbers, rounding, Roman numerals, factors and primes. */
import { hop } from '../conceptKit.js';
import { YES_NO, fmt, gcd, lcm, range, steps, sum } from './kit.js';

const PLACE = [[100000, 'lakh'], [10000, 'ten thousands'], [1000, 'thousands'], [100, 'hundreds'], [10, 'tens'], [1, 'ones']];
const digitAt = (n, p) => Math.floor(n / p) % 10;
const factors = (n) => range(1, n).filter((f) => n % f === 0);
const isPrime = (n) => factors(n).length === 2;
const PRIMES = range(2, 99).filter(isPrime);
const pairs = (n) => factors(n).filter((f) => f * f <= n).map((f) => `${f} × ${n / f}`);

const ROMAN = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = (n) => { let out = ''; for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; } return out; };
const badRoman = (n) => { let out = ''; for (const [v, s] of [[100, 'C'], [50, 'L'], [10, 'X'], [5, 'V'], [1, 'I']]) while (n >= v) { out += s; n -= v; } return out; };
const romanParts = (n) => { const out = []; for (const [v, s] of ROMAN) while (n >= v) { out.push([s, v]); n -= v; } return out; };
const ROMAN_KEY = { type: 'strip', rows: [{ items: ['I 1', 'V 5', 'X 10', 'L 50', 'C 100'] }, { items: ['IV 4', 'IX 9', 'XL 40', 'XC 90'] }] };

const RULE = { 2: 'the last digit is even', 3: 'its digits add up to a number in the 3 times table', 5: 'it ends in 0 or 5', 9: 'its digits add up to a number in the 9 times table', 10: 'it ends in 0' };
const why = (n, b) => (b === 3 || b === 9 ? `${String(n).split('').join(' + ')} = ${sum(String(n).split('').map(Number))}.` : `${n} ends in ${n % 10}.`);

export const WORLD_4 = [
  {
    title: 'Mega Scores', skillText: 'Numbers up to lakhs', pace: 14,
    explain: 'Draw boxes for lakh, ten thousand, thousand, hundred, ten and one. Write each digit in its own box and 0 in the empty ones.',
    types: {
      build: { w: 3, roll: (R, d) => { const top = 2 + d; const p = R.some(range(0, top), 2).sort((x, y) => y - x); return [R.int(1, 9), 10 ** p[0], R.int(1, 9), 10 ** p[1]]; }, ask: (a, p, b, r) => { const name = (x) => PLACE.find(([v]) => v === x)[1]; const t = a * p + b * r; return { text: `${a} ${name(p)} + ${b} ${name(r)}`, answer: t, wrong: [a * 10 + b, t * 10, a * p + b], help: ['Put each digit in its own house. Fill the empty houses with 0.', { type: 'places', names: true, n: t, hide: true }, `${fmt(a * p)} + ${fmt(b * r)} = ${fmt(t)}.`] }; } },
      worth: { w: 3, roll: (R, d) => { const n = R.int(10 ** (2 + d), 10 ** (3 + d) - 1); const digits = String(n).split(''); const i = R.int(0, digits.length - 1); return new Set(digits).size === digits.length && digits[i] !== '0' ? [n, Number(digits[i])] : null; }, ask: (n, x) => { const p = 10 ** (String(n).length - 1 - String(n).indexOf(x)); return { text: `What is the ${x} worth in ${fmt(n)}?`, answer: x * p, wrong: [x, x * p * 10, p === 1 ? x * 100 : (x * p) / 10], help: [`Which house does the ${x} live in?`, { type: 'places', names: true, n }, `The ${x} is in the ${PLACE.find(([v]) => v === p)[1]} house. It is worth ${fmt(x * p)}.`] }; } },
      sumUp: { w: 2, roll: (R, d) => [R.int(1, 9) * 10 ** (2 + d), R.int(1, 9) * 10 ** (1 + d) + R.int(1, 9) * 10], ask: (a, b) => ({ eq: `${fmt(a)} + ${fmt(b)} = ?`, answer: a + b, wrong: [a + b * 10, a * 10 + b, a + b / 10], help: ['Line the digits up from the right. Each one keeps its house.', { type: 'places', names: true, n: a }, `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.`] }) },
    },
    first: [
      { title: 'More houses', text: 'After hundreds come thousands, ten thousands and lakhs.', visual: { type: 'places', names: true, n: 342000 } },
      { title: 'Reading with commas', text: '3,42,000 is 3 lakh, 42 thousand. Commas show where to breathe.', play: { type: 'reveal', items: ['3 lakh', '42 thousand', '000 means nothing more'] }, done: 'Three lakh forty-two thousand.' },
      { title: 'Empty houses need a 0', text: '4 thousands and 5 tens is 4050. The hundreds and ones are empty.', visual: { type: 'places', names: true, n: 4050 } },
      { title: 'What is it worth?', text: 'In 27,360 the 7 is in the thousands house. It is worth 7,000.', visual: { type: 'places', names: true, n: 27360 } },
    ],
    again: [{ title: 'Put them in order', text: 'Tap the places from smallest to biggest.', play: { type: 'order', items: ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'lakhs'] }, done: 'Each house is 10 times bigger than the one before.' }],
  },
  {
    title: 'Scoreboard Order', skillText: 'Compare and order numbers', pace: 10,
    explain: 'Write the numbers one under the other. More digits means bigger. If they have the same number of digits, compare from the left.',
    types: {
      bigger: { w: 2, roll: (R, d) => { const n = R.int(10 ** (1 + d), 10 ** (2 + d) - 1); const m = Number(String(n).split('').sort(() => R.int(0, 1) - 0.5).join('')); return n !== m && m >= 10 ** (1 + d) ? [n, m] : null; }, ask: (a, b) => ({ text: 'Which number is bigger?', options: [fmt(a), fmt(b)], answer: fmt(Math.max(a, b)), help: ['Compare the first digit from the left. If they match, look at the next one.', { type: 'strip', rows: [{ items: String(a).split('') }, { items: String(b).split('') }] }, `${fmt(Math.max(a, b))} is bigger than ${fmt(Math.min(a, b))}.`] }) },
      smallest: { w: 2, roll: (R, d) => { const s = R.some(range(1, 9), 3); const make = (o) => Number([s[o[0]], d > 1 ? 0 : '', s[o[1]], s[o[2]]].join('')); return [make([0, 1, 2]), make([0, 2, 1]), make([1, 0, 2])]; }, ask: (...v) => ({ text: 'Which number is the smallest?', options: v.map(fmt), answer: fmt(Math.min(...v)), help: ['Find the smallest first digit. If two match, compare the next digit.', { type: 'strip', rows: v.map((n) => ({ items: String(n).split('') })) }, `In order: ${[...v].sort((x, y) => x - y).map(fmt).join(', ')}.`] }) },
      make: { w: 3, roll: (R, d) => { const s = R.some(range(d === 3 ? 0 : 1, 9), d === 1 ? 3 : 4); return Math.max(...s) ? s : null; }, ask: (...s) => { const big = [...s].sort((x, y) => y - x).join(''); return { text: `What is the largest number you can make with ${s.join(', ')}?`, answer: big, help: ['Put the biggest digit in the first house.', { type: 'strip', rows: [{ items: s }] }, `From biggest to smallest: ${[...s].sort((x, y) => y - x).join(', ')}. That makes ${fmt(big)}.`] }; } },
    },
    first: [
      { title: 'Count the digits', text: '1,002 beats 998. It has more digits, so it is bigger.', visual: { type: 'strip', rows: [{ items: ['1', '0', '0', '2'] }, { items: ['', '9', '9', '8'] }] } },
      { title: 'Same length? Go left to right', text: '452 and 425 both start with 4. Next, 5 beats 2. So 452 is bigger.', visual: { type: 'strip', rows: [{ items: [4, 5, 2], on: [1] }, { items: [4, 2, 5], on: [1] }] } },
      { title: 'Your turn', text: 'Tap the scores from smallest to biggest.', play: { type: 'order', items: ['7,081', '7,108', '7,801'] }, done: 'You compared the hundreds. 0, then 1, then 8.' },
    ],
    again: [{ title: 'Build the biggest', text: 'Use 3, 0, 9 and 5. Tap the digits from biggest to smallest.', play: { type: 'order', items: ['9', '5', '3', '0'] }, done: '9,530 is the biggest number.' }],
  },
  {
    title: 'Round It', skillText: 'Round to 10, 100 and 1,000', pace: 10,
    explain: 'Ask which friendly number is closer. If it is exactly halfway, go up.',
    types: {
      round: { roll: (R, d) => { const to = R.pick(d === 1 ? [10] : d === 2 ? [10, 100] : [100, 1000]); const n = R.int(to + 1, to * (d === 1 ? 9 : 10) + to); return n % to ? [n, to] : null; }, ask: (n, to) => { const down = Math.floor(n / to) * to; const answer = Math.round(n / to) * to; const next = digitAt(n, to / 10); return { text: `Round ${fmt(n)} to the nearest ${fmt(to)}`, answer, wrong: [answer === down ? down + to : down, answer + to, answer + to / 10], help: [`Look at the digit just after the ${PLACE.find(([v]) => v === to)[1]}. 5 or more goes up.`, { type: 'line', stops: [fmt(down), fmt(n), fmt(down + to)], jumps: ['?', '?'] }, `The next digit is ${next}. ${next >= 5 ? 'Go up' : 'Stay down'}. ${fmt(n)} rounds to ${fmt(answer)}.`] }; } },
    },
    first: [
      { title: 'Friendly numbers', text: '47 sits between 40 and 50. It is closer to 50.', visual: { type: 'line', stops: [40, 47, 50], jumps: ['7 away', '3 away'] } },
      { title: 'Look next door', text: 'Rounding to 10? Look at the ones. 5 or more goes up. 4 or less stays.', play: { type: 'pick', options: ['43', '47', '45', '41'], right: ['47', '45'] }, done: '45 and 47 go up to 50.' },
      { title: 'Rounding to 100', text: 'Look at the tens. In 362 the tens digit is 6. So go up to 400.', visual: { type: 'line', stops: [300, 362, 400], jumps: ['62', '38'] } },
    ],
    again: [{ title: 'Which end is closer?', text: 'Walk from 362 to 400, then see how far 300 is.', play: hop([362, 400]), done: 'Only 38. But 300 is 62 away. So 400.' }],
  },
  {
    title: 'Roman Code', skillText: 'Read and write Roman numerals', pace: 12,
    explain: 'Look at an old clock or a book chapter together. A smaller letter in front is taken away. After, it is added.',
    types: {
      read: { w: 4, roll: (R, d) => [d === 1 ? R.int(2, 20) : d === 2 ? R.int(14, 49) : R.int(40, 100)], ask: (n) => ({ text: 'What number is this?', eq: `${roman(n)} = ?`, answer: n, wrong: [n + 2, n + 10, n - 1], help: ['Break it into parts. Is a small letter in front of a bigger one?', ROMAN_KEY, `${romanParts(n).map(([s, v]) => `${s} is ${v}`).join(', ')}. Together that is ${n}.`] }) },
      write: { w: 3, roll: (R, d) => [d === 1 ? R.int(4, 20) : d === 2 ? R.int(14, 49) : R.int(40, 99)], ask: (n) => { const wrong = [...new Set([badRoman(n), roman(n + 1), roman(Math.max(1, n - 2)), roman(n + 10), roman(n + 5)])].filter((o) => o !== roman(n)).slice(0, 3); return { text: `Which is ${n} in Roman numerals?`, options: [roman(n), ...wrong], answer: roman(n), help: ['Build the tens first, then the ones.', ROMAN_KEY, `${romanParts(n).map(([s, v]) => `${v} is ${s}`).join(', ')}. So ${n} is ${roman(n)}.`] }; } },
    },
    first: [
      { title: 'A secret code', text: 'Long ago, people wrote numbers with letters.', visual: { type: 'strip', rows: [{ items: ['I', 'V', 'X', 'L', 'C'], on: [0, 1, 2, 3, 4] }, { items: [1, 5, 10, 50, 100] }] } },
      { title: 'After means add', text: 'VII is 5 and 1 and 1. That is 7.', visual: { type: 'strip', rows: [{ items: ['V', 'I', 'I'] }, { items: ['5', '1', '1'] }] } },
      { title: 'Before means take away', text: 'IV is 1 before 5. So it is 4. IX is 1 before 10. So it is 9.', play: { type: 'pick', options: ['IV', 'VI', 'IX', 'XI'], right: ['IV', 'IX'] }, done: 'Those two take away.' },
      { title: 'Tens, then ones', text: '49 is 40 and 9. That is XL and IX: XLIX.', visual: { type: 'big', value: 'XLIX', label: '49' } },
    ],
    again: [{ title: 'Line them up', text: 'Tap from smallest to biggest.', play: { type: 'order', items: ['IV', 'V', 'IX', 'X', 'XL', 'L'] }, done: '4, 5, 9, 10, 40, 50.' }],
  },
  {
    title: 'Divide Detective', skillText: 'Odd, even and divide clues', pace: 10,
    explain: 'For 2, 5 and 10 look at the last digit. For 3 and 9 add up all the digits.',
    types: {
      even: { roll: (R, d) => [R.int(11, d === 1 ? 99 : 999)], ask: (n) => ({ text: `Is ${n} even?`, options: YES_NO, keep: true, answer: n % 2 ? 'No' : 'Yes', help: ['Look only at the last digit.', { type: 'strip', rows: [{ label: 'Even', items: [0, 2, 4, 6, 8] }, { label: 'Odd', items: [1, 3, 5, 7, 9] }] }, `${n} ends in ${n % 10}. So it is ${n % 2 ? 'odd' : 'even'}.`] }) },
      can: { w: 3, roll: (R, d) => { const b = R.pick(d === 1 ? [2, 5, 10] : d === 2 ? [3, 5] : [3, 9]); const n = R.int(20, d === 1 ? 99 : 300); return [R.int(0, 1) ? n - (n % b) : n, b]; }, ask: (n, b) => ({ text: `Can ${n} be divided by ${b} with nothing left?`, options: YES_NO, keep: true, answer: n % b ? 'No' : 'Yes', help: [`A number divides by ${b} if ${RULE[b]}.`, steps(b === 3 || b === 9 ? 'Add the digits' : 'Look at the last digit', `Use the rule for ${b}`), `${why(n, b)} ${n % b ? 'That does not fit' : 'That fits'} the rule for ${b}.`] }) },
      which: { w: 3, roll: (R, d) => { const b = d === 1 ? 5 : d === 2 ? 3 : 9; const good = b * R.int(4, 40); const bad = [1, 2, 3].map((k) => good + k * (b === 5 ? 4 : b === 3 ? 4 : 5)); return [b, good, ...bad.slice(0, 3)].every((x, i) => i < 2 || x % b) ? [b, good, ...bad] : null; }, ask: (b, good, ...bad) => ({ text: `Which number divides by ${b} with nothing left?`, options: [good, ...bad], answer: good, help: [`Look for the one where ${RULE[b]}.`, steps(b === 5 ? 'Look at the last digit' : 'Add the digits of each one', `Check the rule for ${b}`), `${why(good, b)} So ${good} divides by ${b}.`] }) },
    },
    first: [
      { title: 'Even or odd?', text: 'Even numbers end in 0, 2, 4, 6 or 8. Tap all the even ones.', play: { type: 'pick', options: ['38', '71', '50', '93', '26', '15'], right: ['38', '50', '26'] }, done: 'You only needed the last digit.' },
      { title: 'Clues for 5 and 10', text: 'Ends in 0 or 5? It divides by 5. Ends in 0? It divides by 10 too.', visual: { type: 'strip', rows: [{ label: '5', items: [35, 40, 45] }, { label: '10', items: [40, 50, 60] }] } },
      { title: 'The clue for 3', text: 'Add the digits. For 126: 1 + 2 + 6 = 9. 9 is in the 3 times table, so 126 divides by 3.', visual: steps('126', '1 + 2 + 6 = 9', '9 is in the 3 table. Yes!') },
      { title: 'The clue for 9', text: 'Same idea. For 135: 1 + 3 + 5 = 9. So 135 divides by 9.', play: { type: 'pick', options: ['27', '35', '81', '44'], right: ['27', '81'] }, done: '2 + 7 = 9 and 8 + 1 = 9.' },
    ],
    again: [{ title: 'Do not trust the last digit', text: '13 ends in 3, but it does not divide by 3. 1 + 3 = 4, and 4 is not in the 3 table.', visual: { type: 'skip', step: 3, to: 15 } }],
  },
  {
    title: 'Factor Hunt', skillText: 'Factors and multiples', pace: 13, long: true,
    explain: 'Factors are the numbers that fit into it. Find them in pairs. Multiples are its times table.',
    types: {
      multiple: { w: 2, roll: (R, d) => [R.int(2 + d, 6 + 2 * d), R.int(2, 9)], ask: (n, k) => ({ text: `What is multiple number ${k} of ${n}?`, answer: n * k, wrong: [n + k, n * k + n, n * k - n], help: [`Count up in ${n}s, ${k} times.`, { type: 'strip', rows: [{ items: [n, n * 2, n * 3, '...'] }] }, `${n} × ${k} = ${n * k}.`] }) },
      count: { w: 2, roll: (R, d) => [R.pick(d === 1 ? [6, 8, 10, 14, 15] : d === 2 ? [12, 16, 18, 20, 21, 27] : [24, 28, 30, 32, 36, 40])], ask: (n) => ({ text: `How many factors does ${n} have?`, answer: factors(n).length, wrong: [factors(n).length - 1, factors(n).length - 2, factors(n).length + 1], help: [`Find pairs that multiply to ${n}. Start with 1 × ${n}.`, steps(`Start: 1 × ${n}`, 'Try 2, then 3, then 4...', 'Count every number once'), `${pairs(n).join(', ')}. The factors are ${factors(n).join(', ')}. That is ${factors(n).length}.`] }) },
      largest: { w: 2, roll: (R, d) => { const n = R.int(10, 20 + d * 15); return isPrime(n) ? null : [n]; }, ask: (n) => ({ text: `What is the largest factor of ${n}, except ${n}?`, answer: factors(n).at(-2), wrong: [factors(n)[1], n], help: ['Find the smallest number bigger than 1 that fits. Then see its partner.', steps('Does 2 fit? Then 3? Then 5?', 'Divide by the first one that fits'), `${factors(n)[1]} fits first. ${n} ÷ ${factors(n)[1]} = ${factors(n).at(-2)}.`] }) },
      which: { roll: (R) => { const n = R.pick([12, 18, 20, 24, 30, 36, 40]); const f = R.pick(factors(n).slice(1, -1)); const bad = R.some(range(3, n).filter((x) => n % x), 3); return [n, f, ...bad]; }, ask: (n, f, ...bad) => ({ text: `Which one is a factor of ${n}?`, options: [f, ...bad], answer: f, help: [`Which number divides ${n} with nothing left?`, steps('Take each number', `Does it fit into ${n}?`), `${n} ÷ ${f} = ${n / f}. Nothing is left.`] }) },
    },
    first: [
      { title: 'Factors fit inside', text: 'Tap every number that fits into 12 with nothing left.', play: { type: 'pick', options: ['1', '2', '3', '4', '5', '6', '8', '12'], right: ['1', '2', '3', '4', '6', '12'] }, done: '12 has 6 factors.' },
      { title: 'They come in pairs', text: 'Find them two at a time, so you never miss one.', visual: steps('1 × 12', '2 × 6', '3 × 4') },
      { title: 'Multiples are the table', text: 'The multiples of 6 are 6, 12, 18, 24 and so on. They never end.', visual: { type: 'skip', step: 6, to: 36 } },
      { title: 'Do not mix them up', text: 'Factors are few and small. Multiples are many and big.', visual: { type: 'strip', rows: [{ label: 'Factors of 6', items: [1, 2, 3, 6] }, { label: 'Multiples of 6', items: [6, 12, 18, '...'] }] } },
    ],
    again: [{ title: 'Make rectangles', text: '18 balls can stand in 3 rows of 6. So 3 and 6 are factors. Turn it!', play: { type: 'turn', rows: 3, cols: 6 }, done: '3 × 6 and 6 × 3. One pair, two factors.' }],
  },
  {
    title: 'Prime Suspects', skillText: 'Prime numbers', pace: 11,
    explain: 'A prime has only two factors, 1 and itself. Try dividing by 2, 3, 5 and 7. If none fit, a number below 100 is prime.',
    types: {
      is: { w: 3, roll: (R, d) => [R.pick(d === 1 ? range(2, 20) : d === 2 ? range(21, 49).filter((n) => n % 2) : [51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 81, 83, 87, 89, 91, 93, 97])], ask: (n) => { const f = factors(n)[1]; return { text: `Is ${n} a prime number?`, options: YES_NO, keep: true, answer: isPrime(n) ? 'Yes' : 'No', help: ['Does 2, 3, 5 or 7 fit into it with nothing left?', steps('Try 2', 'Try 3: add the digits', 'Try 5', 'Try 7'), isPrime(n) ? `Only 1 and ${n} fit into ${n}. It is prime.` : `${f} × ${n / f} = ${n}. So it is not prime.`] }; } },
      next: { w: 2, roll: (R, d) => [R.pick(d === 1 ? [2, 3, 5, 7, 11, 13] : d === 2 ? [17, 19, 23, 29, 31] : [37, 41, 43, 47, 53, 61, 67, 73, 79])], ask: (n) => { const next = PRIMES.find((p) => p > n); return { text: `What is the next prime after ${n}?`, answer: next, wrong: [n + 1, n + 2, next + 2, next + 3], help: ['Check the next numbers one by one. Skip the even ones.', steps('Go to the next odd number', 'Does 3, 5 or 7 fit?', 'If not, you found it'), `The next number after ${n} with only two factors is ${next}.`] }; } },
      which: { w: 2, roll: (R, d) => { const lo = d === 1 ? 2 : d === 2 ? 11 : 41; const hi = d === 1 ? 20 : d === 2 ? 50 : 99; const inside = range(Math.max(lo, 4), hi); return [R.pick(inside.filter(isPrime)), ...R.some(inside.filter((n) => !isPrime(n) && (d === 1 || n % 2)), 3)]; }, ask: (p, ...bad) => ({ text: 'Which one is a prime number?', options: [p, ...bad], answer: p, help: ['Cross out any number that 2, 3, 5 or 7 fits into.', steps('Cross out even numbers', 'Cross out the 3 table', 'Cross out 5s and 7s'), `Only 1 and ${p} fit into ${p}. The others have more factors.`] }) },
    },
    first: [
      { title: 'Two factors only', text: 'A prime number has exactly two factors: 1 and itself. 7 is prime. Only 1 × 7 works.', visual: { type: 'array', rows: 1, cols: 7 } },
      { title: 'Not prime', text: '6 can make a rectangle, 2 × 3. So it has more factors. We call it composite.', visual: { type: 'array', rows: 2, cols: 3 } },
      { title: 'Catch the primes', text: 'Tap the four primes.', play: { type: 'pick', options: ['2', '3', '4', '5', '6', '7', '8', '9'], right: ['2', '3', '5', '7'] }, done: '2, 3, 5 and 7 are your tools for finding more.' },
      { title: 'Two sneaky ones', text: '1 is not prime. It has only one factor. 51 is not prime either. 3 × 17 = 51.', visual: steps('5 + 1 = 6', '6 is in the 3 table', 'So 3 fits into 51') },
    ],
    again: [{ title: 'Cross them out', text: 'From 21 to 29, tap every number that 2, 3, 5 or 7 fits into.', play: { type: 'pick', options: ['21', '22', '23', '24', '25', '26', '27', '28', '29'], right: ['21', '22', '24', '25', '26', '27', '28'] }, done: '23 and 29 are left. They are prime.' }],
  },
  {
    title: 'Common Clues', skillText: 'LCM and HCF', pace: 18, long: true,
    explain: 'HCF: list the factors of both and pick the biggest one they share. LCM: list both tables and pick the first number they share.',
    types: {
      hcf: { w: 3, roll: (R, d) => { const g = R.int(2, 3 + d * 2); const [x, y] = R.some([1, 2, 3, 4, 5], 2); return gcd(x, y) === 1 ? [g * Math.min(x, y), g * Math.max(x, y)] : null; }, ask: (a, b) => ({ text: `What is the HCF of ${a} and ${b}?`, answer: gcd(a, b), wrong: [lcm(a, b), 1, gcd(a, b) * 2], help: ['Find the biggest number that fits into both.', { type: 'strip', rows: [{ label: a, items: factors(a) }, { label: b, items: factors(b) }] }, `${gcd(a, b)} fits into both, and nothing bigger does.`] }) },
      lcm: { w: 3, roll: (R, d) => { const [a, b] = R.some(range(2, d === 1 ? 6 : d === 2 ? 10 : 18), 2).sort((x, y) => x - y); return lcm(a, b) <= (d === 1 ? 30 : d === 2 ? 60 : 90) && lcm(a, b) / a <= 9 ? [a, b] : null; }, ask: (a, b) => { const l = lcm(a, b); return { text: `What is the LCM of ${a} and ${b}?`, answer: l, wrong: [gcd(a, b), a * b === l ? l + b : a * b, l + a], help: [`Count up in ${b}s. Stop at the first one that ${a} fits into.`, { type: 'strip', rows: [{ label: a, items: range(1, 4).map((k) => a * k) }, { label: b, items: range(1, 4).map((k) => b * k) }] }, `${b} × ${l / b} = ${l} and ${a} × ${l / a} = ${l}. It is the first number in both tables.`] }; } },
      bells: { roll: (R, d) => { const [a, b] = R.some([3, 4, 5, 6, 8, 10, 12], 2).sort((x, y) => x - y); return lcm(a, b) <= 20 + d * 20 ? [a, b] : null; }, ask: (a, b) => { const l = lcm(a, b); return { text: `Two bells ring together now. One rings every ${a} minutes, the other every ${b}. When do they next ring together?`, ask: '? min', answer: l, wrong: [a + b, gcd(a, b), l * 2], help: ['"Together again" means the first number in both tables. That is the LCM.', { type: 'strip', rows: [{ label: a, items: range(1, 4).map((k) => a * k) }, { label: b, items: range(1, 4).map((k) => b * k) }] }, `${a} × ${l / a} = ${l} and ${b} × ${l / b} = ${l}. So after ${l} minutes.`] }; } },
    },
    first: [
      { title: 'HCF: the biggest shared factor', text: 'Look at the factors of 8 and 12. Tap the ones that are in both lists.', play: { type: 'pick', options: ['1', '2', '3', '4', '6', '8'], right: ['1', '2', '4'] }, done: 'The biggest shared one is 4. So the HCF is 4.' },
      { title: 'LCM: the first shared multiple', text: 'Count in 4s and in 6s. The first number in both lists is 12.', visual: { type: 'strip', rows: [{ label: '4', items: [4, 8, 12, 16], on: [2] }, { label: '6', items: [6, 12, 18, 24], on: [1] }] } },
      { title: 'Which one is it?', text: 'HCF is small. It fits inside both numbers. LCM is big. Both numbers fit inside it.', visual: steps('HCF of 4 and 6 is 2', 'LCM of 4 and 6 is 12') },
      { title: 'Story clue', text: '"When will they happen together again?" means LCM.', visual: { type: 'line', stops: [0, 6, 12, 18, 24], jumps: ['6', '6', '6', '6'] } },
    ],
    again: [{ title: 'Use the bigger table', text: 'For the LCM of 8 and 10, count in 10s. Stop when 8 fits.', play: hop([10, 20, 30, 40]), done: '8 × 5 = 40. The LCM is 40.' }],
  },
];
