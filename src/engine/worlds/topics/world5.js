/** World 5: Fraction Park. Fractions from pictures to multiplying and dividing. */
import { hop } from '../conceptKit.js';
import { gcd, lcm, range, simple, steps } from './kit.js';

const pie = (shaded, parts) => ({ type: 'pie', shaded, parts });
const bars = (...rows) => ({ type: 'bars', rows });
/** Bars with their fraction in front. Give your own labels to hide one, such as '?/8'. */
const named = (rows, more) => ({ ...bars(...rows), labels: rows.map(([a, b]) => `${a}/${b}`), ...more });
/** A sum of pies: pies([1, 5], '+', [2, 5], '=', '?') */
const pies = (...items) => ({ type: 'piesum', items });
/** One bar for a whole amount, so he can see what the parts are parts of. */
const wholeBar = (a, b, n) => ({ ...bars([a, b]), note: `The whole bar is ${n}.` });
const val = (f) => { const [a, b] = f.split('/').map(Number); return a / b; };
const properPair = (R, top) => { const b = R.int(2, top); return [R.int(1, b - 1), b]; };

const biggest = (list, nudge, working) => {
  const best = [...list].sort((x, y) => val(y) - val(x))[0];
  return { text: list.length > 2 ? 'Which fraction is the biggest?' : 'Which fraction is bigger?', options: list, answer: best, help: [nudge, named(list.map((f) => f.split('/').map(Number))), working] };
};
const addHelp = (a, b, c, d, sign) => {
  const l = lcm(b, d); const x = (a * l) / b; const y = (c * l) / d; const t = sign === '+' ? x + y : x - y;
  const same = [[a, b, x], [c, d, y]].filter(([, bottom]) => bottom !== l).map(([p, q, r]) => `${p}/${q} = ${r}/${l}. `).join('');
  return [
    b === d ? `The bottoms match. Only ${sign === '+' ? 'add' : 'take away'} the tops.` : `Make both bottoms ${l} first.`,
    pies([a, b], sign, [c, d, 0], '=', '?'),
    `${same}${x} ${sign} ${y} = ${t}. So the answer is ${t}/${l}${gcd(t, l) > 1 ? `, which is ${simple(t, l)}` : ''}.`,
  ];
};
const addType = (sign, roll) => ({
  w: 2, roll,
  ask: (a, b, c, d) => { const t = sign === '+' ? a * d + c * b : a * d - c * b; return { eq: `${a}/${b} ${sign} ${c}/${d} = ?`, answer: simple(t, b * d), wrong: [`${sign === '+' ? a + c : Math.max(1, a - c)}/${b + d}`, `${a + c}/${b * d}`, simple(t + b * d / Math.max(b, d), b * d)], keys: '/', equal: true, help: addHelp(a, b, c, d, sign) }; },
});

export const WORLD_5 = [
  {
    title: 'Half and Quarter', skillText: 'Halves and quarters', pace: 9,
    explain: 'Cut a roti into 2 or 4 equal pieces. The pieces must be the same size, or they are not halves or quarters.',
    types: {
      see: { w: 3, roll: (R) => R.pick([[1, 2], [1, 4], [3, 4], [2, 4]]), ask: (a, b) => ({ text: 'How much of the pizza is coloured?', visual: pie(a, b), options: a === 2 ? ['1/2', '1/4', '3/4'] : ['1/2', '1/4', '3/4'], answer: a === 2 ? '1/2' : `${a}/${b}`, help: ['How many equal slices are there? How many are coloured?', pie(a, b), a === 2 ? '2 of the 4 slices are coloured. That is the same as 1/2.' : `${a} of the ${b} equal slices ${a === 1 ? 'is' : 'are'} coloured. That is ${a}/${b}.`] }) },
      half: { w: 3, roll: (R, d) => [2 * R.int(2, d * 12)], ask: (n) => ({ text: `What is half of ${n}?`, answer: n / 2, wrong: [n * 2, n / 2 + 2, n / 2 - 1], help: ['Share it equally between 2.', wholeBar(1, 2, n), `${n} ÷ 2 = ${n / 2}.`] }) },
      quarter: { w: 3, roll: (R, d) => [4 * R.int(1, d * 6)], ask: (n) => ({ text: `What is a quarter of ${n}?`, answer: n / 4, wrong: [n / 2, n / 4 + 1, n / 4 + 2], help: ['Halve it. Then halve it again.', wholeBar(1, 4, n), `Half of ${n} is ${n / 2}. Half of ${n / 2} is ${n / 4}.`] }) },
      three: { roll: (R, d) => (d < 3 ? null : [4 * R.int(2, 15)]), ask: (n) => ({ text: `What is three quarters of ${n}?`, answer: (n / 4) * 3, wrong: [n / 4, n / 2, n - 3], help: ['Find one quarter first. Then take 3 of them.', wholeBar(3, 4, n), `${n} ÷ 4 = ${n / 4}. ${n / 4} × 3 = ${(n / 4) * 3}.`] }) },
    },
    first: [
      { title: 'Fair cuts', text: 'Cut a pizza into 2 equal slices. Each slice is one half. Tap one half.', play: { type: 'slice', parts: 2, goal: 1 }, done: 'That is 1/2. One of two equal parts.' },
      { title: 'Four friends', text: 'With 4 equal slices, each one is a quarter. Tap one quarter.', play: { type: 'slice', parts: 4, goal: 1 }, done: 'That is 1/4. One of four equal parts.' },
      { title: 'Two quarters', text: 'Now tap two quarters.', play: { type: 'slice', parts: 4, goal: 2 }, done: 'Look! Two quarters are the same as one half.' },
      { title: 'Half of a number', text: 'Half of 18 is 18 ÷ 2 = 9. A quarter means halve it two times.', visual: { type: 'groups', groups: 2, each: 9, eq: '18 ÷ 2 = 9' } },
    ],
    again: [{ title: 'Share it', text: 'Find a quarter of 12. Share 12 balls between 4 friends.', play: { type: 'deal', total: 12, groups: 4 }, done: 'Each friend gets 3. A quarter of 12 is 3.' }],
  },
  {
    title: 'Picture Slices', skillText: 'Name any fraction', pace: 11,
    explain: 'The bottom number says how many equal parts there are. The top number says how many you are talking about.',
    types: {
      name: { w: 3, key: 'pic', roll: (R, d) => { const b = R.int(d === 1 ? 3 : 5, d === 1 ? 6 : 10); return [R.int(1, b - 1), b]; }, ask: (a, b) => ({ text: 'What fraction is coloured?', visual: b > 6 ? bars([a, b]) : pie(a, b), answer: `${a}/${b}`, keys: '/', equal: true, wrong: [`${a}/${b - a}`, `${b - a}/${b}`, `${b}/${a}`], help: ['Bottom: count all the parts. Top: count the coloured ones.', bars([a, b]), `${b} equal parts, ${a} coloured. That is ${a}/${b}.`] }) },
      words: { w: 2, key: 'pic', roll: (R, d) => { const b = R.int(3, 4 + 2 * d); return [R.int(1, b - 1), b]; }, ask: (a, b) => ({ text: `${a} of ${b} equal parts ${a === 1 ? 'is' : 'are'} painted. What fraction is painted?`, answer: `${a}/${b}`, keys: '/', equal: true, wrong: [`${b - a}/${b}`, `${a}/${b - a}`, `${b}/${a}`], help: ['Painted parts on top. All the parts below.', bars([a, b]), `${a} out of ${b} is ${a}/${b}.`] }) },
      left: { w: 3, roll: (R, d) => { const b = R.int(4, 5 + 2 * d); return [R.int(1, b - 2), b]; }, ask: (a, b) => ({ text: `A roti is cut into ${b} equal pieces. ${a} ${a === 1 ? 'is' : 'are'} eaten. What fraction is left?`, answer: `${b - a}/${b}`, keys: '/', equal: true, wrong: [`${a}/${b}`, `${b - a}/${a}`, `${a}/${b - a}`], help: ['How many pieces are left? The bottom number stays the same.', bars([b - a, b]), `${b} − ${a} = ${b - a} pieces left. That is ${b - a}/${b}.`] }) },
    },
    first: [
      { title: 'Bottom number', text: 'Count all the equal parts. This bar has 5, so the bottom is 5.', visual: named([[2, 5]]) },
      { title: 'Top number', text: 'Count the parts you want. Colour 5 of the 8 parts.', play: { type: 'slice', parts: 8, goal: 5 }, done: '5 of 8 parts. That is 5/8.' },
      { title: 'What is left?', text: '3 of 10 pieces are eaten. 7 are left. So 7/10 is left.', visual: named([[7, 10]], { note: '7 left, 3 eaten' }) },
      { title: 'How to type it', text: 'Type the top, then the / key, then the bottom.', visual: steps('Top: 5', 'Tap /', 'Bottom: 8') },
    ],
    again: [{ title: 'Count everything', text: 'Tap to colour 2 of the 3 parts.', play: { type: 'slice', parts: 3, goal: 2 }, done: 'It is 2/3, not 2/1. The bottom counts all the parts.' }],
  },
  {
    title: 'Same Slice', skillText: 'Equal fractions', pace: 11,
    explain: 'Fold a paper strip in half, then in half again. One half is now two quarters. The size has not changed.',
    types: {
      top: { w: 3, key: 'same', roll: (R, d) => { const [a, b] = properPair(R, 2 + d); return gcd(a, b) === 1 ? [a, b, R.int(2, 2 + d * 2)] : null; }, ask: (a, b, k) => ({ eq: `${a}/${b} = ?/${b * k}`, answer: a * k, wrong: [a + b * k - b, a, a * k + 1], help: [`${b} was multiplied to make ${b * k}. Do the same to the top.`, named([[a, b], [a * k, b * k]], { labels: [`${a}/${b}`, `?/${b * k}`], signs: ['', '='] }), `${b} × ${k} = ${b * k}. So ${a} × ${k} = ${a * k}.`] }) },
      bottom: { w: 2, key: 'same', roll: (R, d) => { const [a, b] = properPair(R, 2 + d); return gcd(a, b) === 1 ? [a, b, R.int(2, 2 + d * 2)] : null; }, ask: (a, b, k) => ({ eq: `${a}/${b} = ${a * k}/?`, answer: b * k, wrong: [b + a * k - a, b, b * k + 1], help: [`${a} was multiplied to make ${a * k}. Do the same to the bottom.`, named([[a, b], [a * k, b * k]], { labels: [`${a}/${b}`, `${a * k}/?`], signs: ['', '='] }), `${a} × ${k} = ${a * k}. So ${b} × ${k} = ${b * k}.`] }) },
      down: { w: 2, roll: (R, d) => { if (d === 1) return null; const [a, b] = properPair(R, 5); return gcd(a, b) === 1 ? [a, b, R.int(2, 2 + d)] : null; }, ask: (a, b, k) => ({ eq: `${a * k}/${b * k} = ?/${b}`, answer: a, wrong: [a * k - (b * k - b), a + 1, a * k], help: [`${b * k} was divided to make ${b}. Do the same to the top.`, named([[a * k, b * k], [a, b]], { labels: [`${a * k}/${b * k}`, `?/${b}`], signs: ['', '='] }), `${b * k} ÷ ${k} = ${b}. So ${a * k} ÷ ${k} = ${a}.`] }) },
    },
    first: [
      { title: 'Different cuts, same size', text: 'Look at 1/2, 2/4 and 4/8. The coloured part is the same.', visual: named([[1, 2], [2, 4], [4, 8]], { signs: ['', '=', '='] }) },
      { title: 'Do the same to both', text: 'Multiply the top and the bottom by the same number.', play: { type: 'reveal', items: ['2/3', 'Top × 4 is 8', 'Bottom × 4 is 12', '2/3 = 8/12'] }, done: 'The size did not change.' },
      { title: 'Going down works too', text: 'Divide both by the same number. 15/20 becomes 3/4 when you divide by 5.', visual: named([[15, 20], [3, 4]], { signs: ['', '='] }) },
    ],
    again: [{ title: 'Find the equal ones', text: 'Tap every fraction equal to 1/2.', play: { type: 'pick', options: ['2/4', '3/5', '5/10', '4/6', '3/6', '2/3'], right: ['2/4', '5/10', '3/6'] }, done: 'The bottom is double the top each time.' }],
  },
  {
    title: 'Simplest Form', skillText: 'Make fractions simpler', pace: 14,
    explain: 'Find a number that divides the top and the bottom. Keep going until only 1 fits both.',
    types: {
      simplify: { roll: (R, d) => { const [a, b] = properPair(R, 3 + d * 2); return gcd(a, b) === 1 ? [a * 1, b, R.int(2, d === 1 ? 3 : d === 2 ? 6 : 12)] : null; }, ask: (a, b, k) => ({ text: 'Write it in simplest form.', eq: `${a * k}/${b * k} = ?`, answer: `${a}/${b}`, keys: '/', wrong: [`${a}/${b * k}`, `${a + 1}/${b}`, `${a}/${b + 1}`, `${b}/${a}`], help: ['Which number fits into the top and the bottom? Divide both by it.', named([[a * k, b * k]]), `${k} fits both. ${a * k} ÷ ${k} = ${a}. ${b * k} ÷ ${k} = ${b}. So it is ${a}/${b}.`] }) },
    },
    first: [
      { title: 'Fewer, bigger slices', text: '2/4 is the same as 1/2. Simplest form uses the smallest numbers.', visual: pies([2, 4], '=', [1, 2]) },
      { title: 'Divide both', text: 'For 12/18, find a number that fits both.', play: { type: 'reveal', items: ['6 fits 12 and 18', '12 ÷ 6 = 2', '18 ÷ 6 = 3', '12/18 = 2/3'] }, done: '6 is the HCF of 12 and 18.' },
      { title: 'Do not stop halfway', text: '12/18 to 6/9 is a good start. But 3 still fits both. Keep going to 2/3.', visual: steps('12/18', '6/9', '2/3') },
      { title: 'Is it finished?', text: 'Tap the fractions that are already in simplest form.', play: { type: 'pick', options: ['3/4', '4/6', '2/5', '5/10'], right: ['3/4', '2/5'] }, done: 'Only 1 fits both numbers.' },
    ],
    again: [{ title: 'Small steps are fine', text: 'For 45/60, divide by 5 first. That makes 9/12. Then divide by 3. That makes 3/4.', visual: steps('45/60', '9/12', '3/4') }],
  },
  {
    title: 'Fraction Line-up', skillText: 'Compare fractions', pace: 12,
    explain: 'Draw two bars of the same length. Cut and colour each one, then see which is longer.',
    types: {
      sameBottom: { w: 2, roll: (R, d) => { const b = R.int(4, 6 + 2 * d); const [x, y] = R.some(range(1, b - 1), 2); return [x, y, b]; }, ask: (x, y, b) => biggest([`${x}/${b}`, `${y}/${b}`], 'The slices are the same size. Who has more slices?', `Both are cut into ${b}. ${Math.max(x, y)} slices beat ${Math.min(x, y)}. So ${Math.max(x, y)}/${b} is bigger.`) },
      sameTop: { w: 2, roll: (R, d) => { const [b, c] = R.some(range(2 + d, 6 + 2 * d), 2); return [R.int(1, Math.min(b, c) - 1), b, c]; }, ask: (a, b, c) => biggest([`${a}/${b}`, `${a}/${c}`], 'The same number of slices. Which slices are bigger?', `Cutting into ${Math.min(b, c)} makes bigger slices than cutting into ${Math.max(b, c)}. So ${a}/${Math.min(b, c)} is bigger.`) },
      three: { w: 2, roll: (R, d) => { if (d === 1) return null; const list = R.some(['1/2', '2/3', '3/4', '3/5', '1/3', '2/5', '4/5', '5/6', '1/4', '3/8', '5/8'], 3); return list.map((f) => Number(f.split('/')[1])).reduce(lcm) <= 30 ? list : null; }, ask: (...list) => { const l = list.map((f) => Number(f.split('/')[1])).reduce(lcm); return biggest(list, `Make all the bottoms ${l}. Then compare the tops.`, `${list.map((f) => `${f} = ${val(f) * l + 0.0001 | 0}/${l}`).join(', ')}. Now compare the tops. ${[...list].sort((x, y) => val(y) - val(x))[0]} is the biggest.`); } },
    },
    first: [
      { title: 'Same slices', text: '3/7 and 5/7 use slices of the same size. 5 slices beat 3.', visual: named([[3, 7], [5, 7]]) },
      { title: 'Bigger bottom, smaller slice', text: 'Would you share a pizza with 3 people or 5? With 3 you get more. So 1/3 beats 1/5.', visual: named([[1, 3], [1, 5]]) },
      { title: 'Different everything', text: 'For 1/2 and 2/3, make the bottoms the same. 3/6 and 4/6. Now 2/3 wins.', visual: named([[3, 6], [4, 6]], { labels: ['1/2', '2/3'] }) },
      { title: 'Line them up', text: 'Tap from smallest to biggest.', play: { type: 'order', items: ['1/8', '1/4', '1/2', '3/4'] }, done: 'Great line-up!' },
    ],
    again: [{ title: 'Use one half', text: 'Is it more than half or less? 2/5 is less than half. 5/8 is more. So 5/8 is bigger.', visual: named([[2, 5], [1, 2], [5, 8]]) }],
  },
  {
    title: 'Whole and a Bit', skillText: 'Mixed numbers', pace: 13, long: true,
    explain: 'Use whole rotis and pieces. 2 rotis cut into quarters, with 3 more quarters, make 11 quarters.',
    types: {
      whole: { w: 2, key: 'mix', roll: (R, d) => { const [a, b] = properPair(R, 2 + 2 * d); return [R.int(1, 1 + d), a, b]; }, ask: (w, a, b) => ({ eq: `${w * b + a}/${b} = ? ${a}/${b}`, answer: w, help: [`How many full ${b}s fit into ${w * b + a}?`, { type: 'pies', whole: w, shaded: a, parts: b }, `${w * b + a} ÷ ${b} is ${w}, with ${a} left. So it is ${w} ${a}/${b}.`] }) },
      part: { w: 2, key: 'mix', roll: (R, d) => { const [a, b] = properPair(R, 2 + 2 * d); return [R.int(1, 1 + d), a, b]; }, ask: (w, a, b) => ({ eq: `${w * b + a}/${b} = ${w} ?/${b}`, answer: a, help: [`${w} ${w === 1 ? 'whole uses' : 'wholes use'} up ${w} × ${b} pieces. How many are left?`, { type: 'pies', whole: w, shaded: a, parts: b }, `${w} × ${b} = ${w * b}. ${w * b + a} − ${w * b} = ${a}.`] }) },
      back: { w: 3, key: 'mix', roll: (R, d) => { const [a, b] = properPair(R, 2 + 2 * d); return [R.int(1, 1 + d), a, b]; }, ask: (w, a, b) => ({ text: 'Write it as one fraction.', eq: `${w} ${a}/${b} = ?/${b}`, answer: w * b + a, wrong: [w * b, w + a, w * b + a + 1], help: ['Whole × bottom. Then add the top.', { type: 'pies', whole: w, shaded: a, parts: b }, `${w} × ${b} = ${w * b}. ${w * b} + ${a} = ${w * b + a}.`] }) },
    },
    first: [
      { title: 'More than one', text: 'This is 1 whole pizza and a half. We write 1 1/2.', visual: { type: 'pies', whole: 1, shaded: 1, parts: 2 } },
      { title: 'Count the pieces', text: '1 1/2 is also 3 halves. We write 3/2.', play: { type: 'reveal', items: ['1 whole is 2 halves', '1 more half', '3 halves = 3/2'] }, done: '1 1/2 = 3/2.' },
      { title: 'Mixed to one fraction', text: 'For 2 3/4: whole × bottom is 2 × 4 = 8. Add the top: 8 + 3 = 11. So it is 11/4.', visual: { type: 'pies', whole: 2, shaded: 3, parts: 4 } },
      { title: 'And back again', text: 'For 29/6, how many 6s fit in 29? Four, with 5 left. So it is 4 5/6.', visual: { type: 'skip', step: 6, to: 24 } },
    ],
    again: [{ title: 'Fill whole pizzas', text: '7 quarters. Fill one pizza with 4.', play: { type: 'slice', parts: 4, goal: 4 }, done: 'One whole, and 3 quarters are left. 7/4 = 1 3/4.' }],
  },
  {
    title: 'Join the Slices', skillText: 'Add and subtract fractions', pace: 20, long: true,
    explain: 'You can only add pieces of the same size. Cut both into the same size first, then add the tops. The bottom stays.',
    types: {
      addSame: addType('+', (R, d) => { if (d > 1) return null; const b = R.int(4, 9); const a = R.int(1, b - 2); return [a, b, R.int(1, b - a - 1), b]; }),
      takeSame: addType('−', (R, d) => { if (d > 1) return null; const b = R.int(4, 9); const a = R.int(2, b - 1); return [a, b, R.int(1, a - 1), b]; }),
      add: addType('+', (R, d) => { if (d === 1) return null; const [a, b] = properPair(R, d === 2 ? 4 : 6); const k = R.int(2, 3); const e = d === 2 ? b * k : R.int(2, 6); const c = R.int(1, e - 1); return b !== e && a * e + c * b !== b * e && (d === 3 || a * e + c * b < b * e) ? [a, b, c, e] : null; }),
      take: addType('−', (R, d) => { if (d === 1) return null; const [a, b] = properPair(R, d === 2 ? 4 : 6); const e = d === 2 ? b * R.int(2, 3) : R.int(2, 6); const c = R.int(1, e - 1); return b !== e && a * e > c * b ? [a, b, c, e] : null; }),
    },
    first: [
      { title: 'Same slices? Easy!', text: '1/5 + 2/5. Add the tops. The bottom stays 5.', visual: pies([1, 5], '+', [2, 5, 0], '=', [3, 5, 1]) },
      { title: 'Different slices', text: '1/2 + 1/4 does not work yet. Cut the half into quarters first.', play: { type: 'reveal', items: ['1/2 = 2/4', '2/4 + 1/4', '3/4'] }, done: '1/2 + 1/4 = 3/4.' },
      { title: 'Find a shared bottom', text: 'For 5/6 − 1/4, count in 6s until 4 fits. That is 12. So 10/12 − 3/12 = 7/12.', visual: pies([10, 12], '−', [3, 12, 0], '=', [7, 12]) },
      { title: 'Never add the bottoms', text: '1/2 + 1/2 is a whole. It is not 2/4!', visual: { ...pies([1, 2], '+', [1, 2, 0], '=', [2, 2, 1]), note: 'Two halves make 1 whole.' } },
    ],
    again: [{ title: 'Colour it', text: 'Show 1/8, then 4/8 more.', play: { type: 'slice', parts: 8, goal: 5 }, done: '1/8 + 1/2 is 1/8 + 4/8. That is 5/8.' }],
  },
  {
    title: 'Slice of a Slice', skillText: 'Multiply and divide fractions', pace: 18, long: true,
    explain: '"Of" means multiply. For 2/3 of 24, share 24 into 3 groups, then take 2 of them.',
    types: {
      of: { w: 4, roll: (R, d) => { const [a, b] = properPair(R, 2 + 2 * d); return [a, b, b * R.int(2, 3 + 2 * d)]; }, ask: (a, b, n) => ({ text: `What is ${a}/${b} of ${n}?`, answer: (n / b) * a, wrong: [n / b, n - a, (n / b) * a + a], help: [`Share ${n} into ${b} equal groups. Take ${a} of them.`, wholeBar(a, b, n), `${n} ÷ ${b} = ${n / b}. ${n / b} × ${a} = ${(n / b) * a}.`] }) },
      times: { w: 3, roll: (R, d) => { const [a, b] = properPair(R, 2 + d); const [c, e] = properPair(R, 2 + d); return d === 1 ? [1, b, 1, e] : [a, b, c, e]; }, ask: (a, b, c, e) => ({ eq: `${a}/${b} × ${c}/${e} = ?`, answer: simple(a * c, b * e), keys: '/', equal: true, wrong: [`${a + c}/${b + e}`, `${a * c}/${b + e}`, `${a + c}/${b * e}`], help: ['Top × top. Bottom × bottom.', steps('Multiply the tops', 'Multiply the bottoms', 'Make it simpler'), `${a} × ${c} = ${a * c}. ${b} × ${e} = ${b * e}. So it is ${a * c}/${b * e}${gcd(a * c, b * e) > 1 ? `, which is ${simple(a * c, b * e)}` : ''}.`] }) },
      divide: { w: 2, roll: (R, d) => { if (d === 1) return null; const [a, b] = properPair(R, 5); return [a, b, b * R.int(1, d)]; }, ask: (a, b, e) => ({ eq: `${a}/${b} ÷ 1/${e} = ?`, answer: (a * e) / b, wrong: [e, b * e, a * e], help: [`Flip the second fraction. Then multiply.`, named([[a, b], [1, e]]), `${a}/${b} × ${e}/1. ${a} × ${e} = ${a * e}. ${a * e} ÷ ${b} = ${(a * e) / b}.`] }) },
    },
    first: [
      { title: '"Of" means multiply', text: '2/3 of 24. Share 24 into 3 groups of 8. Take 2 groups. That is 16.', visual: { type: 'groups', groups: 3, each: 8, on: 2, eq: '2/3 of 24 = 16' } },
      { title: 'Half of a third', text: 'Cut 1/3 in half. The piece is 1/6 of the bar. So 1/2 × 1/3 = 1/6.', visual: { ...named([[1, 3], [2, 6, 1]], { labels: ['1/3', '1/6'] }), note: 'Half of 1/3 is one of 6 equal parts.', eq: '1/2 × 1/3 = 1/6' } },
      { title: 'Tops and bottoms', text: 'Multiply straight across.', play: { type: 'reveal', items: ['2/3 × 4/5', '2 × 4 = 8', '3 × 5 = 15', '8/15'] }, done: 'Top × top, bottom × bottom.' },
      { title: 'Dividing', text: '3/4 ÷ 1/8 asks: how many eighths fit into 3/4? Flip the second one: 3/4 × 8/1 = 6.', visual: named([[3, 4], [6, 8]], { signs: ['', '='], eq: '3/4 ÷ 1/8 = 6' }) },
    ],
    again: [{ title: 'Take it in steps', text: 'For 3/5 of 45, find one fifth first.', play: hop([0, 9, 18, 27]), done: 'One fifth is 9. Three of them make 27.' }],
  },
];
