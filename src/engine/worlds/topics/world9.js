/** World 9: Captain's Maths. Averages, unitary method, ratio, speed, profit and interest. */
import { hop } from '../conceptKit.js';
import { dec, fmt, gcd, range, steps, sum } from './kit.js';

const THINGS = [['pen', 'pens'], ['ball', 'balls'], ['cap', 'caps'], ['book', 'books']];

export const WORLD_9 = [
  {
    title: 'Batting Average', skillText: 'Find the average', pace: 15,
    explain: 'Make piles of coins for each score. Move coins until all the piles are equal. That height is the average.',
    types: {
      find: { w: 5, roll: (R, d) => { const k = d === 1 ? 2 : d === 2 ? 3 : 4; const avg = R.int(4, 6 + d * 8); const v = Array.from({ length: k - 1 }, () => Math.max(1, avg + R.int(-3 * d, 3 * d))); const last = avg * k - sum(v); return last > 0 ? [...v, last] : null; }, ask: (...v) => { const s = sum(v); return { text: `What is the average of ${v.slice(0, -1).join(', ')} and ${v.at(-1)}?`, answer: s / v.length, wrong: [s, Math.round(s / 2), s / v.length + 2].filter((x) => x !== s / v.length), help: [`Add them all. Then share equally by ${v.length}.`, { type: 'towers', items: v }, `${v.join(' + ')} = ${s}. ${s} ÷ ${v.length} = ${s / v.length}.`] }; } },
      total: { w: 2, roll: (R, d) => [R.int(3, 3 + d), R.int(5, 10 + d * 10)], ask: (k, a) => ({ text: `The average of ${k} scores is ${a}. What is the total?`, answer: k * a, wrong: [k + a, k * a + a, k * a - a], help: ['Pretend every score was the average.', steps(`${k} scores`, `Each one is ${a}`, 'Multiply'), `${k} × ${a} = ${k * a}.`] }) },
    },
    first: [
      { title: 'Make it fair', text: 'Scores of 4 and 6. Move one run across and both are 5. The average is 5.', visual: { type: 'side', sign: '→', items: [{ type: 'towers', items: [4, 6], name: 'Before' }, { type: 'towers', items: [5, 5], name: 'Made fair' }] } },
      { title: 'Add, then share', text: 'For 10, 20 and 30:', play: { type: 'reveal', items: ['10 + 20 + 30 = 60', 'There are 3 scores', '60 ÷ 3 = 20'] }, done: 'The average is 20.' },
      { title: 'Count the scores', text: 'Do not always divide by 2. Four scores? Divide by 4.', visual: { type: 'towers', items: [3, 5, 6, 2], eq: '16 ÷ 4 = 4' } },
      { title: 'Go backwards', text: 'If 5 scores have an average of 12, the total is 5 × 12 = 60.', visual: { type: 'big', value: '60', label: 'runs in total' } },
    ],
    again: [{ title: 'Deal it out', text: 'Scores of 3, 7 and 2 make 12. Share 12 between 3 matches.', play: { type: 'deal', total: 12, groups: 3 }, done: '4 in each match. The average is 4.' }],
  },
  {
    title: 'One First', skillText: 'Find one, then find many', pace: 15,
    explain: 'Ask "what about just one?" first. Once he knows one, he can find any number.',
    types: {
      one: { w: 2, roll: (R, d) => [R.int(2, 3 + d * 2), R.int(3, 5 + d * 5), R.int(0, 3)], ask: (k, p, i) => ({ text: `${k} ${THINGS[i][1]} cost ₹${k * p}. How much is one ${THINGS[i][0]}?`, ask: '₹?', answer: p, wrong: [k * p - k, p + 1, p + 2], help: ['Share the price equally.', steps(`₹${k * p} for ${k}`, `Divide by ${k}`), `${k * p} ÷ ${k} = ${p}.`] }) },
      many: { w: 4, roll: (R, d) => { const [k, m] = R.some(range(2, 5 + d * 2), 2); return [k, R.int(3, 5 + d * 5), m, R.int(0, 3)]; }, ask: (k, p, m, i) => ({ text: `${k} ${THINGS[i][1]} cost ₹${k * p}. How much do ${m} cost?`, ask: '₹?', answer: m * p, wrong: [k * p + m, m * p + p, k * p * m === m * p ? m * p + 1 : k * p * m], help: ['Find the price of one first.', steps(`Find one: ${k * p} ÷ ${k}`, `Then find ${m}`), `${k * p} ÷ ${k} = ${p}. ${p} × ${m} = ${p * m}.`] }) },
      workers: { w: 1, roll: (R, d) => (d < 3 ? null : R.pick([[6, 4, 3], [4, 6, 8], [5, 6, 3], [2, 12, 4], [3, 8, 6], [8, 3, 4], [6, 5, 10], [4, 9, 6]])), ask: (a, t, b) => ({ text: `${a} workers take ${t} days. How many days do ${b} workers take?`, answer: (a * t) / b, wrong: [(t * b) / a, t, t + b].map(Math.round), help: [`One worker would do all of it alone. How many days is that? ${b > a ? 'More workers need fewer days.' : 'Fewer workers need more days.'}`, steps(`One worker: ${a} × ${t} days`, `Share by ${b} workers`), `${a} × ${t} = ${a * t}. ${a * t} ÷ ${b} = ${(a * t) / b}.`] }) },
    },
    first: [
      { title: 'What about one?', text: '4 balls cost ₹80. Share it to find one ball.', play: { type: 'reveal', items: ['80 ÷ 4 = 20', 'One ball is ₹20', '7 balls: 20 × 7 = 140'] }, done: '7 balls cost ₹140.' },
      { title: 'One first, then many', text: 'Divide to find one. Multiply to find many.', visual: steps('Divide: find one', 'Multiply: find many') },
      { title: 'Watch out for workers', text: 'More workers take less time. 6 workers take 4 days. That is 24 days of work. 3 workers take 24 ÷ 3 = 8 days.', visual: { type: 'array', rows: 6, cols: 4, note: '6 workers × 4 days = 24 days of work' } },
    ],
    again: [{ title: 'Hop by ones', text: 'One cap is ₹15. Hop to 4 caps.', play: hop([0, 15, 30, 45, 60]), done: '4 caps cost ₹60.' }],
  },
  {
    title: 'Ratio Rally', skillText: 'Write and simplify ratios', pace: 16, long: true,
    explain: 'Mix lemonade: 2 cups of juice to 3 cups of water is 2:3. Double both and it tastes the same.',
    types: {
      simplify: { w: 4, roll: (R, d) => { const [a, b] = R.some(range(1, 3 + d * 2), 2); return gcd(a, b) === 1 ? [a, b, R.int(2, 1 + d * 2)] : null; }, ask: (a, b, k) => ({ text: `There are ${a * k} bats and ${b * k} balls. Write bats to balls in simplest form.`, answer: `${a}:${b}`, keys: ':', wrong: [`${b}:${a}`, `${a}:${b + 1}`, `${a + 1}:${b}`, `${a}:${a + b}`], help: ['Bats come first. Which number divides both?', a * k + b * k <= 20 ? { type: 'balls', groups: [a * k, b * k], sign: ':' } : steps(`${a * k} : ${b * k}`, `Divide both by ${k}`), `${a * k} ÷ ${k} = ${a}. ${b * k} ÷ ${k} = ${b}. So it is ${a}:${b}.`] }) },
      share: { w: 3, roll: (R, d) => { const [a, b] = R.some(range(1, 2 + d * 2), 2).sort((x, y) => x - y); return gcd(a, b) === 1 ? [a, b, R.int(2, 4 + d * 4), R.int(0, 1)] : null; }, ask: (a, b, k, big) => { const x = big ? b : a; return { text: `Share ₹${(a + b) * k} in the ratio ${a}:${b}. What is the ${big ? 'bigger' : 'smaller'} share?`, ask: '₹?', answer: x * k, wrong: [(big ? a : b) * k, k, x * k + k], help: [`Add the parts: ${a} + ${b}. Find one part first.`, { type: 'bars', rows: [[a + b, a + b, a]], note: `All ${a + b} parts together are ₹${(a + b) * k}.` }, `${a} + ${b} = ${a + b} parts. ${(a + b) * k} ÷ ${a + b} = ${k}. ${k} × ${x} = ${x * k}.`] }; } },
    },
    first: [
      { title: 'Comparing two things', text: '4 bats and 6 balls. We write 4:6. Say "4 to 6".', visual: { type: 'balls', groups: [4, 6], sign: ':', eq: '4:6', note: 'Green for bats, blue for balls' } },
      { title: 'Make it simpler', text: 'Divide both by the same number. 4:6 becomes 2:3.', play: { type: 'reveal', items: ['4 ÷ 2 = 2', '6 ÷ 2 = 3', '2:3'] }, done: 'For every 2 bats there are 3 balls.' },
      { title: 'Order matters', text: 'Bats to balls is 2:3. Balls to bats is 3:2. Read the words slowly.', visual: { type: 'balls', groups: [2, 3], sign: ':', eq: '2:3', note: 'Green for bats, blue for balls' } },
      { title: 'Sharing in a ratio', text: 'Share ₹60 as 2:3. That is 5 parts. One part is ₹12. The shares are ₹24 and ₹36.', visual: { type: 'bars', rows: [[5, 5, 2]], cell: '₹12', eq: '₹24 and ₹36' } },
    ],
    again: [{ title: 'Match them', text: 'Tap every ratio equal to 1:2.', play: { type: 'pick', options: ['2:4', '3:5', '5:10', '4:2', '6:12'], right: ['2:4', '5:10', '6:12'] }, done: 'The second is always double.' }],
  },
  {
    title: 'Fair Match', skillText: 'Solve proportions', pace: 14,
    explain: 'Two ratios are equal when both numbers were multiplied by the same number. Find that number first.',
    types: {
      last: { w: 3, roll: (R, d) => { const [a, b] = R.some(range(1, 3 + d * 2), 2); return [a, b, R.int(2, 2 + d * 2)]; }, ask: (a, b, k) => ({ text: 'Which number is missing?', eq: `${a}:${b} = ${a * k}:?`, answer: b * k, wrong: [b + a * k - a, b * k + b, b * k + 1], help: [`${a} was multiplied to make ${a * k}. Do the same to ${b}.`, { type: 'strip', rows: [{ items: [a, b] }, { items: [a * k, '?'] }] }, `${a} × ${k} = ${a * k}. So ${b} × ${k} = ${b * k}.`] }) },
      first: { w: 3, roll: (R, d) => { const [a, b] = R.some(range(1, 3 + d * 2), 2); return [a, b, R.int(2, 2 + d * 2)]; }, ask: (a, b, k) => ({ text: 'Which number is missing?', eq: `${a}:${b} = ?:${b * k}`, answer: a * k, wrong: [a + b * k - b, a * k + a, a * k + 1], help: [`${b} was multiplied to make ${b * k}. Do the same to ${a}.`, { type: 'strip', rows: [{ items: [a, b] }, { items: ['?', b * k] }] }, `${b} × ${k} = ${b * k}. So ${a} × ${k} = ${a * k}.`] }) },
      cross: { w: 2, roll: (R, d) => { if (d < 3) return null; const [a, b] = R.some(range(2, 6), 2); const [j, k] = R.some(range(2, 5), 2); return gcd(a, b) === 1 && gcd(j, k) === 1 ? [a * j, b * j, a * k, b * k] : null; }, ask: (a, b, c, e) => ({ text: 'Which number is missing?', eq: `${a}:${b} = ${c}:?`, answer: e, wrong: [b + c - a, e + b, e + 1], help: ['Multiply across. The two products are equal.', { type: 'strip', rows: [{ items: [a, b] }, { items: [c, '?'] }] }, `${b} × ${c} = ${b * c}. ${b * c} ÷ ${a} = ${e}.`] }) },
    },
    first: [
      { title: 'Two equal ratios', text: '1:2 and 4:8 are the same. Both numbers were multiplied by 4.', visual: { type: 'strip', rows: [{ label: '1:2', items: [1, 2] }, { label: '× 4', items: [4, 8] }] } },
      { title: 'Find the jump', text: 'For 3:5 = ?:20:', play: { type: 'reveal', items: ['5 × 4 = 20', 'So multiply 3 by 4 too', '3 × 4 = 12'] }, done: '3:5 = 12:20.' },
      { title: 'When it does not jump nicely', text: 'For 6:9 = 10:? multiply across. 9 × 10 = 90. Then 90 ÷ 6 = 15.', visual: { type: 'strip', rows: [{ items: [6, 9] }, { items: [10, 15] }] } },
    ],
    again: [{ title: 'Multiply, never add', text: '1:2 is not the same as 4:5, even though you added 3 to both. Double is double: 4:8.', visual: { type: 'balls', groups: [4, 8], sign: ':', eq: '4:8 = 1:2' } }],
  },
  {
    title: 'Run Rate Race', skillText: 'Speed, distance and time', pace: 15, long: true,
    explain: 'Speed is how far you go in one hour. Think "one hour first", then the rest follows.',
    types: {
      speed: { w: 3, roll: (R, d) => [(d === 1 ? R.int(2, 9) * 10 : R.int(4, 14) * 5), R.int(2, 2 + d)], ask: (s, t) => ({ text: `A bus goes ${s * t} km in ${t} hours. What is its speed?`, ask: '? km/h', answer: s, wrong: [s * t * t, s + 10, s * t - t], help: ['How far does it go in one hour?', { type: 'bars', rows: [[1, t]], note: `The whole bar is ${s * t} km. One part is 1 hour.` }, `${s * t} ÷ ${t} = ${s}.`] }) },
      far: { w: 3, roll: (R, d) => [(d === 1 ? R.int(2, 9) * 10 : R.int(4, 14) * 5), d === 3 ? R.int(1, 4) + 0.5 : R.int(2, 5)], ask: (s, t) => ({ text: `A car drives at ${s} km/h for ${t} hours. How far does it go?`, ask: '? km', answer: dec(s * t), keys: '.', wrong: [s + t, s * t + s, s * t - 10].map(dec), help: ['It goes the same distance every hour.', steps(`1 hour: ${s} km`, `${t} hours: ?`), t % 1 ? `${s} × ${Math.floor(t)} = ${s * Math.floor(t)}. Half an hour is ${dec(s / 2)}. Together that is ${dec(s * t)}.` : `${s} × ${t} = ${s * t}.`] }) },
      long: { w: 3, roll: (R, d) => [R.int(2, 8) * 10, d === 3 ? R.int(1, 4) + 0.5 : R.int(2, 4 + d)], ask: (s, t) => ({ text: `A train goes ${s * t} km at ${s} km/h. How many hours does it take?`, ask: '? hours', answer: dec(t), keys: '.', wrong: [t + 1, t * 2, s].map(dec), help: [`How many ${s}s fit into ${s * t}?`, steps(`1 hour: ${s} km`, `2 hours: ${s * 2} km`, `When do you reach ${s * t} km?`), `${s * t} ÷ ${s} = ${dec(t)}.`] }) },
    },
    first: [
      { title: 'Speed is for one hour', text: '60 km in 2 hours is 30 km each hour. We write 30 km/h.', visual: { type: 'line', stops: ['0 km', '30 km', '60 km'], jumps: ['1 hour', '1 hour'] } },
      { title: 'How far?', text: 'Drive at 40 km/h for 3 hours.', play: hop([0, 40, 80, 120]), done: '40 × 3 = 120 km.' },
      { title: 'How long?', text: '150 km at 60 km/h. Two hours is 120 km. 30 km more is half an hour. So 2.5 hours.', visual: { type: 'line', stops: ['0', '60', '120', '150'], jumps: ['1 h', '1 h', '0.5 h'] } },
      { title: 'Three little rules', text: 'They all come from "one hour first".', visual: steps('Distance = speed × time', 'Speed = distance ÷ time', 'Time = distance ÷ speed') },
    ],
    again: [{ title: 'Multiply or divide?', text: 'Tap the questions where you multiply.', play: { type: 'pick', options: ['Speed and time. How far?', 'Distance and time. How fast?', 'Distance and speed. How long?'], right: ['Speed and time. How far?'] }, done: 'Only distance needs × here.' }],
  },
  {
    title: 'Shop Smart', skillText: 'Profit and loss', pace: 12,
    explain: 'Compare what the shopkeeper paid with what he got. More is profit. Less is loss.',
    types: {
      which: { w: 2, roll: (R, d) => { const a = R.int(3, 10 * d) * 5; const b = a + R.pick([-1, 1]) * R.int(1, 2 * d) * 5; return b > 0 ? [a, b] : null; }, ask: (a, b) => ({ text: `You buy a bat for ₹${a} and sell it for ₹${b}. What happens?`, options: [`₹${Math.abs(b - a)} profit`, `₹${Math.abs(b - a)} loss`, `₹${a + b} profit`], answer: `₹${Math.abs(b - a)} ${b > a ? 'profit' : 'loss'}`, help: ['Did you sell it for more or for less?', steps('Sold for more: profit', 'Sold for less: loss'), `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(b - a)}. You sold it for ${b > a ? 'more' : 'less'}. That is ₹${Math.abs(b - a)} ${b > a ? 'profit' : 'loss'}.`] }) },
      profit: { w: 2, roll: (R, d) => { const a = R.int(10, 60 * d); return [a, a + R.int(3, 20 * d)]; }, ask: (a, b) => ({ text: `Buy for ₹${a}, sell for ₹${b}. How much profit?`, ask: '₹?', answer: b - a, wrong: [a + b, b - a + 10, b], help: [`How much more is ${b} than ${a}?`, { type: 'line', stops: [a, b], jumps: ['?'] }, `${b} − ${a} = ${b - a}.`] }) },
      sell: { w: 3, roll: (R, d) => { const c = R.int(4, 15 * d) * 10; return [c, R.int(1, Math.min(9, c / 10 - 1)) * 5, R.int(0, 1)]; }, ask: (c, x, up) => ({ text: `It cost ₹${c}. You made a ${up ? 'profit' : 'loss'} of ₹${x}. What was the selling price?`, ask: '₹?', answer: up ? c + x : c - x, wrong: [up ? c - x : c + x, c, up ? c + x + 10 : c - x - 5], help: [up ? 'Profit means you sold it for more. Add.' : 'Loss means you sold it for less. Take away.', steps(`Cost ₹${c}`, up ? 'Add the profit' : 'Take away the loss'), `${c} ${up ? '+' : '−'} ${x} = ${up ? c + x : c - x}.`] }) },
    },
    first: [
      { title: 'Two prices', text: 'Cost price is what you pay. Selling price is what you get.', visual: steps('Cost price: you pay', 'Selling price: you get') },
      { title: 'Profit', text: 'Buy a ball for ₹50. Sell it for ₹65.', play: hop([50, 60, 65]), done: 'You got ₹15 more. That is profit.' },
      { title: 'Loss', text: 'Buy a cap for ₹120. Sell it for ₹95. You got ₹25 less. That is a loss.', visual: { type: 'line', stops: [120, 95], jumps: ['−25'] } },
    ],
    again: [{ title: 'Spot the profit', text: 'Tap every sale that makes a profit.', play: { type: 'pick', options: ['Buy ₹40, sell ₹55', 'Buy ₹90, sell ₹70', 'Buy ₹15, sell ₹20', 'Buy ₹60, sell ₹59'], right: ['Buy ₹40, sell ₹55', 'Buy ₹15, sell ₹20'] }, done: 'Sold for more than the cost.' }],
  },
  {
    title: 'Percent Profit', skillText: 'Profit and loss percent', pace: 18, long: true,
    explain: 'Find the profit in rupees first. Then ask what part of the cost price it is, out of 100.',
    types: {
      percent: { w: 5, roll: (R, d) => { const c = R.pick(d === 1 ? [100] : d === 2 ? [50, 200, 100] : [40, 60, 80, 120, 150, 250, 400]); const p = R.pick([5, 10, 15, 20, 25, 30, 40, 50]); const x = (c * p) / 100; return Number.isInteger(x) ? [c, x, R.int(0, 1)] : null; }, ask: (c, x, up) => { const p = (x * 100) / c; const s = up ? c + x : c - x; return { text: `Buy for ₹${c}, sell for ₹${s}. What is the ${up ? 'profit' : 'loss'} percent?`, ask: '?%', answer: p, wrong: [x === p ? p + 5 : x, p + 10, Math.round((x * 100) / s) === p ? p + 1 : Math.round((x * 100) / s)], help: [`Find the ${up ? 'profit' : 'loss'} first. Compare it with the cost price.`, steps(`${up ? 'Profit' : 'Loss'} in rupees`, 'Divide by the cost price', 'Multiply by 100'), `${Math.max(c, s)} − ${Math.min(c, s)} = ${x}. ${x}/${c} is ${p}/100. So ${p}%.`] }; } },
      rupees: { w: 2, roll: (R, d) => [R.int(2, 10 * d) * 20, R.pick(d === 1 ? [10, 50] : [5, 10, 20, 25])], ask: (c, p) => ({ text: `A bat costs ₹${c}. You want ${p}% profit. How much profit is that?`, ask: '₹?', answer: dec((c * p) / 100), wrong: [p, (c * p) / 100 + 10, c + p].map(dec), help: ['Find the percent of the cost price.', steps('Find 10% first', 'Then build the rest'), `${p}% of ${c} is ${dec((c * p) / 100)}.`] }) },
    },
    first: [
      { title: 'Out of 100', text: 'Cost ₹100, profit ₹20. That is 20 out of 100, so 20%.', visual: { type: 'grid', shaded: 20 } },
      { title: 'Other prices', text: 'Buy for ₹50, sell for ₹60.', play: { type: 'reveal', items: ['Profit: 60 − 50 = 10', '10 out of 50', 'Same as 20 out of 100', '20%'] }, done: 'Double both to reach 100.' },
      { title: 'Always use the cost', text: 'Compare with what you paid, never with the selling price.', visual: steps('Profit ÷ cost', '× 100', 'That is the percent') },
    ],
    again: [{ title: 'Use 10% steps', text: 'Buy ₹80, sell ₹68. The loss is ₹12. 10% of 80 is 8. 5% is 4. Together 12 is 15%.', play: hop([0, 8, 12]), done: '10% and 5% make 15% loss.' }],
  },
  {
    title: 'Bank On It', skillText: 'Simple interest', pace: 20, long: true,
    explain: 'Interest is like rent for money. Find it for one year first. Then multiply by the years.',
    types: {
      interest: { w: 4, roll: (R, d) => [R.int(1, d * 5) * 100, R.pick(d === 1 ? [5, 10] : [4, 5, 6, 8, 10, 12]), R.int(1, 1 + d)], ask: (p, r, t) => ({ text: `₹${fmt(p)} is kept at ${r}% interest for ${t} year${t === 1 ? '' : 's'}. How much interest?`, ask: '₹?', answer: (p * r * t) / 100, wrong: [p + (p * r * t) / 100, t > 1 ? (p * r) / 100 : (p * r) / 10, r * t], help: ['Find the interest for one year first.', steps(`${r}% of ₹${fmt(p)}`, `Multiply by ${t} year${t === 1 ? '' : 's'}`), `${r}% of ${fmt(p)} is ${(p * r) / 100}. ${(p * r) / 100} × ${t} = ${(p * r * t) / 100}.`] }) },
      total: { w: 3, roll: (R, d) => [R.int(1, d * 5) * 100, R.pick([5, 10]), R.int(1, 1 + d)], ask: (p, r, t) => ({ text: `You borrow ₹${fmt(p)} at ${r}% for ${t} year${t === 1 ? '' : 's'}. How much do you pay back in total?`, ask: '₹?', answer: p + (p * r * t) / 100, wrong: [(p * r * t) / 100, p + (p * r) / 100 === p + (p * r * t) / 100 ? p : p + (p * r) / 100, p + r * t], help: ['Find the interest. Then add the money you borrowed.', steps('Interest for one year', 'Multiply by the years', 'Add the money borrowed'), `Interest: ${(p * r) / 100} × ${t} = ${(p * r * t) / 100}. ${p} + ${(p * r * t) / 100} = ${p + (p * r * t) / 100}.`] }) },
    },
    first: [
      { title: 'Rent for money', text: 'Keep ₹100 in the bank at 5%. After one year the bank gives you ₹5 extra.', visual: { type: 'grid', shaded: 5 } },
      { title: 'Year by year', text: '₹500 at 10% gives ₹50 every year. For 2 years:', play: hop([0, 50, 100]), done: '₹100 interest.' },
      { title: 'Interest or total?', text: 'Interest is only the extra. The total is your money and the extra.', play: { type: 'reveal', items: ['₹1200 at 5% is ₹60 a year', '3 years: ₹180 interest', 'Total: 1200 + 180 = ₹1380'] }, done: 'Read the question to see which one it wants.' },
    ],
    again: [{ title: 'Think of each hundred', text: '₹600 at 5%. Every hundred earns ₹5. Six hundreds earn ₹30 a year.', visual: { type: 'groups', groups: 6, each: 5, eq: '6 × ₹5 = ₹30' } }],
  },
];
