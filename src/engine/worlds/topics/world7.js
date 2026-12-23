/** World 7: Measure Market. Clocks, calendars, money, length, mass and temperature. */
import { hop } from '../conceptKit.js';
import { dec, fmt, plural, range, steps } from './kit.js';

const time = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const h12 = (h) => ((h - 1 + 120) % 12) + 1;
const clock = (h, m) => ({ type: 'clock', h, m });
const minutesOf = (n) => `${Math.floor(n / 60) ? `${plural(Math.floor(n / 60), 'hour')}${n % 60 ? ' and ' : ''}` : ''}${n % 60 ? `${n % 60} minutes` : ''}`;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = { January: 31, February: 28, March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 };

const read = (h, m, nudge) => ({
  text: 'What time is it?', visual: clock(h, m), answer: time(h, m), keys: ':',
  wrong: [time(h12(h + 1), m), time(h, (m + 15) % 60), time(h12(h - 1), m)],
  help: [nudge, clock(h, m), `The short hand is ${m ? 'past' : 'on'} ${h}. The long hand shows ${m} minutes. It is ${time(h, m)}.`],
});

/** Change a big unit into a small one, or back. */
const convert = (big, small, k) => ({
  down: { w: 3, key: `${big}${small}`, roll: (R, d) => [d === 1 ? R.int(1, 9) : d === 2 ? R.int(2, 19) / 2 : R.int(11, 99) / 10], ask: (n) => ({ text: `How many ${small} are in ${dec(n)} ${big}?`, ask: `? ${small}`, answer: dec(n * k), wrong: [n * k * 10, (n * k) / 10, n * k + k].map(dec), help: [`1 ${big} is ${fmt(k)} ${small}. Going to a smaller unit, so multiply.`, steps(`1 ${big} = ${fmt(k)} ${small}`, `${dec(n)} × ${fmt(k)}`), `${dec(n)} × ${k} = ${dec(n * k)}. So ${fmt(n * k)} ${small}.`] }) },
  up: { w: 1, key: `${big}${small}`, roll: (R, d) => [d === 1 ? R.int(1, 9) : R.int(2, 30) / 2], ask: (n) => ({ text: `${fmt(n * k)} ${small} is how many ${big}?`, ask: `? ${big}`, answer: dec(n), keys: '.', wrong: [n * 10, n + 1, n / 10].map(dec), help: [`${fmt(k)} ${small} make 1 ${big}. Going to a bigger unit, so divide.`, steps(`${fmt(k)} ${small} = 1 ${big}`, `${fmt(n * k)} ÷ ${fmt(k)}`), `${n * k} ÷ ${k} = ${dec(n)}. So ${dec(n)} ${big}.`] }) },
});
/** 1 m 20 cm − 45 cm: change to the small unit first. */
const takeUnits = (big, small, k, unit) => ({
  w: 2,
  roll: (R, d) => { const a = R.int(1, 1 + d); const b = R.int(1, 9) * unit; const c = R.int(2, 9) * unit; return d === 1 ? null : [a, b, c]; },
  ask: (a, b, c) => ({ text: `${a} ${big} ${b} ${small} − ${c} ${small}. How many ${small} are left?`, ask: `? ${small}`, answer: a * k + b - c, wrong: [a * k + b + c, a * k - c, a * k + b - c + unit], help: [`Change ${a} ${big} ${b} ${small} into ${small} first.`, steps(`1 ${big} = ${fmt(k)} ${small}`, `Find the total in ${small}`, `Take away ${c}`), `${a} × ${k} = ${a * k}. ${a * k} + ${b} = ${a * k + b}. ${a * k + b} − ${c} = ${a * k + b - c}.`] }),
});

export const WORLD_7 = [
  {
    title: 'Clock Corners', skillText: 'Hours, halves and quarters', pace: 10,
    explain: 'Use a real clock. Say what the short hand is near first. Then read the long hand.',
    types: {
      see: { w: 4, roll: (R, d) => [R.int(1, 12), d === 1 ? R.pick([0, 30]) : R.pick([0, 15, 30, 45])], ask: (h, m) => read(h, m, 'Which number has the short hand passed? Then count in fives to the long hand.') },
      words: { w: 4, roll: (R, d) => [R.int(1, 12), R.pick(d === 1 ? [30] : [15, 30, 45])], ask: (h, m) => { const said = m === 45 ? `quarter to ${h12(h + 1)}` : `${m === 30 ? 'half' : 'quarter'} past ${h}`; return { text: `Write "${said}" in numbers.`, answer: time(h, m), keys: ':', wrong: [time(h12(h + 1), m), time(h, m === 45 ? 15 : 45), time(h12(h - 1), m)], help: [m === 45 ? '"Quarter to" means 15 minutes before the hour.' : m === 30 ? 'Half an hour is 30 minutes.' : 'A quarter of an hour is 15 minutes.', clock(h, m), m === 45 ? `15 minutes before ${h12(h + 1)}:00 is ${time(h, m)}.` : `${m} minutes after ${h}:00 is ${time(h, m)}.`] }; } },
    },
    first: [
      { title: 'Two hands', text: 'The short hand tells the hour. The long hand tells the minutes. This is 4:00.', visual: clock(4, 0) },
      { title: 'Half past', text: 'The long hand is on 6. It went half way. Set the clock to 7:30.', play: { type: 'clockset', h: 7, m: 30 }, done: 'Half past 7. See how the short hand moved too.' },
      { title: 'Quarter to', text: 'Quarter to 9 is 15 minutes before 9. It is still 8! So 8:45.', visual: clock(8, 45) },
      { title: 'How to type it', text: 'Type the hour, then the : key, then the minutes.', visual: steps('Hour: 8', 'Tap :', 'Minutes: 45') },
    ],
    again: [{ title: 'Quarter past', text: 'Set the clock to 3:15.', play: { type: 'clockset', h: 3, m: 15 }, done: 'The long hand is on 3. That is 15 minutes.' }],
  },
  {
    title: 'Every Minute', skillText: 'Read a clock to the minute', pace: 13,
    explain: 'Count in fives around the clock: 5, 10, 15. Then add the small marks one by one.',
    types: {
      see: { w: 5, roll: (R, d) => { const m = d < 3 ? R.int(1, 11) * 5 : R.int(1, 59); return [R.int(1, 12), m]; }, ask: (h, m) => read(h, m, 'Each big number is 5 minutes. Count in fives, then add the small marks.') },
      to: { w: 2, roll: (R, d) => [R.int(1, 12), R.pick(d === 1 ? [10, 20] : [5, 10, 20, 25])], ask: (h, t) => ({ text: `Write "${t} minutes to ${h}" in numbers.`, answer: time(h12(h - 1), 60 - t), keys: ':', wrong: [time(h, t), time(h, 60 - t), time(h12(h - 1), t)], help: [`Go back ${t} minutes from ${h}:00.`, clock(h12(h - 1), 60 - t), `60 − ${t} = ${60 - t}. The hour before is ${h12(h - 1)}. So it is ${time(h12(h - 1), 60 - t)}.`] }) },
    },
    first: [
      { title: 'Count in fives', text: 'Each big number is 5 minutes. The long hand on 8 is 8 fives. That is 40.', visual: clock(6, 40) },
      { title: 'Try it', text: 'Set the clock to 3:05.', play: { type: 'clockset', h: 3, m: 5 }, done: 'Long hand on 1. Just 5 minutes past.' },
      { title: 'The small marks', text: 'Each small mark is 1 minute. 7 is 35. Two more marks make 37.', visual: clock(10, 37) },
      { title: 'Zero in the middle', text: '5 minutes past 3 is 3:05, not 3:5. Minutes always have two digits.', visual: { type: 'big', value: '3:05', label: 'five past three' } },
    ],
    again: [{ title: 'Hop around', text: 'How many minutes when the long hand is on 4?', play: hop([0, 5, 10, 15, 20]), done: '4 fives are 20.' }],
  },
  {
    title: 'Match Time', skillText: 'Time passed and 24-hour time', pace: 18, long: true,
    explain: 'Go to the next full hour first, then add the rest. An hour has 60 minutes, not 100.',
    types: {
      passed: { w: 3, roll: (R, d) => { const h = R.int(1, 10); const m = R.int(0, 11) * 5; const t = d === 1 ? R.int(1, 5) * 10 : d === 2 ? R.int(5, 17) * 5 : R.int(14, 34) * 5; return h * 60 + m + t < 12 * 60 + 60 ? [h, m, t] : null; }, ask: (h, m, t) => { const e = h * 60 + m + t; const next = (h + 1) * 60; const over = e > next && m > 0; return { text: `How many minutes from ${time(h, m)} to ${time(Math.floor(e / 60), e % 60)}?`, ask: '? min', answer: t, wrong: [t + 40, t + 10, t - 5], help: [over ? `Go to ${h + 1}:00 first. Then keep going.` : 'Count on from the first time.', { type: 'line', stops: over ? [time(h, m), `${h + 1}:00`, time(Math.floor(e / 60), e % 60)] : [time(h, m), time(Math.floor(e / 60), e % 60)], jumps: over ? ['?', '?'] : ['?'] }, over ? `To ${h + 1}:00 is ${60 - m} minutes. Then ${e - next} more. ${60 - m} + ${e - next} = ${t}.` : `That is ${t} minutes.`] }; } },
      ends: { w: 3, roll: (R, d) => { const t = d === 1 ? R.pick([15, 30, 60]) : d === 2 ? R.pick([25, 40, 45, 50]) : R.pick([75, 90, 100, 110]); return [R.int(1, 9), R.int(0, 11) * 5, t]; }, ask: (h, m, t) => { const e = h * 60 + m + t; return { text: `A match starts at ${time(h, m)} and lasts ${t} minutes. When does it end?`, answer: time(Math.floor(e / 60), e % 60), keys: ':', wrong: [time(Math.floor(e / 60), (e + 40) % 60), time(Math.floor(e / 60) + 1, e % 60), time(h, e % 60)], help: ['Add the minutes. When you reach 60, start a new hour.', steps(`Start at ${time(h, m)}`, 'Go to the next full hour', 'Add what is left'), `${m} + ${t} = ${m + t} minutes${m + t >= 60 ? `. That is ${minutesOf(m + t)}` : ''}. It ends at ${time(Math.floor(e / 60), e % 60)}.`] }; } },
      day: { w: 3, roll: (R, d) => [R.int(1, 11), d === 1 ? 0 : R.pick([15, 30, 45, 10, 20])], ask: (h, m) => ({ text: `Write ${time(h, m)} PM in 24-hour time.`, answer: time(h + 12, m), keys: ':', wrong: [time(h, m), time(h + 10, m), time(h + 11, m)], help: ['After noon, add 12 to the hour.', { type: 'strip', rows: [{ items: ['12 PM', '1 PM', '2 PM', '3 PM'] }, { items: ['12:00', '13:00', '14:00', '15:00'] }] }, `${h} + 12 = ${h + 12}. So it is ${time(h + 12, m)}.`] }) },
      hours: { roll: (R, d) => [R.int(1, 2 + d), d === 1 ? 0 : R.pick([15, 20, 30, 45])], ask: (h, m) => ({ text: `How many minutes are in ${plural(h, 'hour')}${m ? ` ${m} minutes` : ''}?`, ask: '? min', answer: h * 60 + m, wrong: [h * 100 + m, h * 60 + m + 10, h * 60], help: ['One hour is 60 minutes.', steps('1 hour = 60 minutes', `${h} × 60`, 'Add the extra minutes'), `${h} × 60 = ${h * 60}.${m ? ` ${h * 60} + ${m} = ${h * 60 + m}.` : ''}`] }) },
    },
    first: [
      { title: 'An hour is 60', text: 'Not 100! After 59 minutes, a new hour starts.', visual: { type: 'line', stops: ['3:50', '3:55', '4:00', '4:05'], jumps: ['5', '5', '5'] } },
      { title: 'Stop at the full hour', text: 'From 9:40 to 11:15. Go to 10:00 first.', play: { type: 'reveal', items: ['9:40 to 10:00 is 20 min', '10:00 to 11:00 is 60 min', '11:00 to 11:15 is 15 min', '20 + 60 + 15 = 95 min'] }, done: '95 minutes is 1 hour 35 minutes.' },
      { title: '24-hour time', text: 'Trains and phones count to 24. After 12 noon, add 12. 6:30 PM is 18:30.', visual: { type: 'strip', rows: [{ items: ['1 PM', '6 PM', '11 PM'] }, { items: ['13:00', '18:00', '23:00'] }] } },
    ],
    again: [{ title: 'Turn the hands', text: 'A match starts at 5:00 and lasts 45 minutes. Set the end time.', play: { type: 'clockset', h: 5, m: 45 }, done: 'It ends at 5:45.' }],
  },
  {
    title: 'Calendar Quest', skillText: 'Days, weeks and months', pace: 12,
    explain: 'Use a real calendar. Seven days later is always the same day, so take away full weeks first.',
    types: {
      weeks: { w: 2, roll: (R, d) => [R.int(2, 4 + d * 3)], ask: (n) => ({ text: `How many days are in ${n} weeks?`, answer: n * 7, wrong: [n * 5, n * 7 + 7, n * 7 - 7], help: ['One week has 7 days.', { type: 'skip', step: 7, to: 35 }, `${n} × 7 = ${n * 7}.`] }) },
      later: { w: 4, roll: (R, d) => [R.int(0, 6), d === 1 ? R.int(2, 7) : d === 2 ? R.int(8, 14) : R.int(15, 40)], ask: (s, n) => { const e = (s + n) % 7; return { text: `Today is ${DAYS[s]}. What day is it after ${n} days?`, options: [DAYS[e], DAYS[(e + 1) % 7], DAYS[(e + 6) % 7], DAYS[(e + 3) % 7]], answer: DAYS[e], help: ['Take away full weeks of 7. Then count what is left, starting from tomorrow.', { type: 'strip', rows: [{ items: DAYS.map((x) => x.slice(0, 2)), on: [s] }] }, `${n >= 7 ? `${n} days is ${plural(Math.floor(n / 7), 'week')} and ${plural(n % 7, 'day')}. ` : ''}Count ${n % 7} from ${DAYS[s]}. That is ${DAYS[e]}.`] }; } },
      month: { w: 3, roll: (R) => [R.pick(Object.keys(MONTHS).filter((m) => m !== 'February'))], ask: (m) => ({ text: `How many days are in ${m}?`, options: [28, 29, 30, 31], keep: true, answer: MONTHS[m], help: ['Use your knuckles. Knuckles are long months. Gaps are short ones.', { type: 'strip', rows: [{ label: '30 days', items: ['Apr', 'Jun', 'Sep', 'Nov'] }] }, `${m} has ${MONTHS[m]} days.`] }) },
      leap: { w: 1, roll: (R, d) => (d === 1 ? null : [R.int(2020, 2040)]), ask: (y) => ({ text: `How many days are in February ${y}?`, options: [28, 29, 30, 31], keep: true, answer: y % 4 ? 28 : 29, help: ['Leap years divide by 4. Then February gets one more day.', steps(`Can ${y} be divided by 4?`, 'Yes: 29 days', 'No: 28 days'), `${y} ${y % 4 ? 'does not divide' : 'divides'} by 4. So February has ${y % 4 ? 28 : 29} days.`] }) },
    },
    first: [
      { title: 'Seven days', text: 'A week has 7 days. After 7 days it is the same day again.', visual: { type: 'strip', rows: [{ items: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] }] } },
      { title: 'Jump by weeks', text: 'Monday + 10 days. 10 is one week and 3 days. So count 3 from Monday.', play: { type: 'reveal', items: ['1 week later: Monday', '1 day: Tuesday', '2 days: Wednesday', '3 days: Thursday'] }, done: 'It is Thursday.' },
      { title: 'Long and short months', text: 'Tap the four months with 30 days.', play: { type: 'pick', options: ['April', 'May', 'June', 'July', 'September', 'October', 'November', 'December'], right: ['April', 'June', 'September', 'November'] }, done: 'All others have 31, except February.' },
      { title: 'Leap years', text: 'February has 28 days. Every 4 years it gets 29. If the year divides by 4, it is a leap year.', visual: { type: 'strip', rows: [{ items: [2024, 2028, 2032] }] } },
    ],
    again: [{ title: 'Do not count today', text: 'Two days after Friday is Sunday. Start counting from tomorrow.', visual: { type: 'line', stops: ['Fri', 'Sat', 'Sun'], jumps: ['1', '2'] } }],
  },
  {
    title: 'Pocket Money', skillText: 'Add, spend and get change', pace: 15, long: true,
    explain: 'Play shop with real money. To find change, count up from the price to the note he paid with.',
    types: {
      add: { w: 2, roll: (R, d) => [R.int(1, 8 * d) * 5, R.int(1, 8 * d) * 5 + (d - 1) * 3], ask: (a, b) => ({ text: `A ball costs ₹${a} and a cap costs ₹${b}. How much together?`, ask: '₹?', answer: a + b, wrong: [a + b + 10, a + b - 5, a + b + 5], help: ['Together means add.', steps(`Start with ₹${a}`, `Add ₹${b}`), `${a} + ${b} = ${a + b}.`] }) },
      change: { w: 3, roll: (R, d) => { const n = d === 1 ? 50 : d === 2 ? 100 : R.pick([200, 500]); const p = R.int(11, n - 1); return [n, p]; }, ask: (n, p) => { const up = Math.ceil(p / 10) * 10; return { text: `You spend ₹${p} and pay with ₹${n}. How much change?`, ask: '₹?', answer: n - p, wrong: [n - p + 10, n - p + 1, n + p], help: [`Count up from ${p} to ${n}.`, { type: 'line', stops: up !== p && up !== n ? [p, up, n] : [p, n], jumps: up !== p && up !== n ? ['?', '?'] : ['?'] }, up !== p && up !== n ? `${up} − ${p} = ${up - p}. ${n} − ${up} = ${n - up}. Together that is ${n - p}.` : `${n} − ${p} = ${n - p}.`] }; } },
      each: { w: 3, roll: (R, d) => [R.int(2, 3 + d * 2), d === 1 ? R.int(2, 12) : R.int(4, 25) + 0.5], ask: (k, p) => ({ text: `One pen costs ₹${p % 1 ? p.toFixed(2) : p}. How much do ${k} pens cost?`, ask: '₹?', answer: dec(k * p), keys: '.', wrong: [dec(k * p + p), dec(k * Math.floor(p)), dec(k * p - p)], help: [p % 1 ? 'Do the rupees first. Then the 50 paise parts.' : 'Equal groups means multiply.', steps(...(p % 1 ? [`${k} × ₹${Math.floor(p)}`, `${k} × 50 paise`, 'Add them'] : [`${k} groups of ₹${p}`])), p % 1 ? `${k} × ${Math.floor(p)} = ${k * Math.floor(p)}. ${k} × 0.5 = ${dec(k / 2)}. Together that is ₹${dec(k * p)}.` : `${k} × ${p} = ${k * p}.`] }) },
    },
    first: [
      { title: 'Count up for change', text: 'You pay ₹100 for a ₹64 toy. Count up from 64.', play: hop([64, 70, 100]), done: '6 and 30 make 36. Your change is ₹36.' },
      { title: 'Paise', text: '100 paise make 1 rupee. So 50 paise is ₹0.50.', visual: { type: 'strip', rows: [{ items: ['25 paise', '50 paise', '75 paise'] }, { items: ['₹0.25', '₹0.50', '₹0.75'] }] } },
      { title: 'Many of the same', text: '3 pens at ₹12.50. Do 3 × 12 = 36. Then three 50 paise make ₹1.50.', visual: steps('₹36', '₹1.50', '₹37.50') },
    ],
    again: [{ title: 'From coins to notes', text: 'From ₹275.50 up to ₹500.', play: hop([275.5, 276, 300, 500]), done: '0.50 and 24 and 200. That is ₹224.50.' }],
  },
  {
    title: 'Boundary Length', skillText: 'Units of length', pace: 13,
    explain: 'Use a ruler and a tape. 10 mm make 1 cm, 100 cm make 1 m and 1,000 m make 1 km.',
    types: {
      mDown: convert('m', 'cm', 100).down, mUp: convert('m', 'cm', 100).up,
      kmDown: { ...convert('km', 'm', 1000).down, w: 2 }, kmUp: convert('km', 'm', 1000).up,
      cmDown: { ...convert('cm', 'mm', 10).down, w: 1 },
      join: { w: 2, roll: (R, d) => [R.int(1, 3 * d), d === 1 ? R.int(1, 9) * 10 : R.int(1, 99)], ask: (a, b) => ({ text: `How many cm are in ${a} m ${b} cm?`, ask: '? cm', answer: a * 100 + b, wrong: [Number(`${a}${b}`), a * 1000 + b, a * 10 + b].filter((x) => x !== a * 100 + b), help: ['Change the metres first. Then add the cm.', steps('1 m = 100 cm', `${a} × 100`, `Add ${b}`), `${a} × 100 = ${a * 100}. ${a * 100} + ${b} = ${a * 100 + b}.`] }) },
      take: takeUnits('m', 'cm', 100, 10),
    },
    first: [
      { title: 'Small to big', text: 'Tap the units from smallest to biggest.', play: { type: 'order', items: ['mm', 'cm', 'm', 'km'] }, done: '10 mm = 1 cm. 100 cm = 1 m. 1000 m = 1 km.' },
      { title: 'Big unit to small unit', text: 'You need more small ones. So multiply. 2 m is 2 × 100 = 200 cm.', visual: { type: 'strip', rows: [{ items: ['1 m', '2 m', '3 m'] }, { items: ['100 cm', '200 cm', '300 cm'] }] } },
      { title: 'Kilometres', text: 'Kilo means thousand. 3.5 km is 3500 m.', visual: { type: 'line', stops: ['3 km', '3.5 km', '4 km'], jumps: ['500 m', '500 m'] } },
      { title: 'Match the units first', text: '1 m 20 cm − 45 cm. Change it to 120 cm. Then 120 − 45 = 75 cm.', visual: steps('1 m 20 cm = 120 cm', '120 − 45 = 75', '75 cm') },
    ],
    again: [{ title: 'Watch the empty place', text: '4 m 5 cm is 400 + 5. That is 405 cm, not 45.', visual: { type: 'places', n: 405 } }],
  },
  {
    title: 'Weigh and Pour', skillText: 'Mass and capacity', pace: 14, long: true,
    explain: 'Look at packets in the kitchen. 1 kg is 1,000 g and 1 L is 1,000 ml.',
    types: {
      kgDown: convert('kg', 'g', 1000).down, kgUp: convert('kg', 'g', 1000).up,
      lDown: { ...convert('L', 'ml', 1000).down, w: 2 }, lUp: convert('L', 'ml', 1000).up,
      take: takeUnits('kg', 'g', 1000, 50),
      pour: { w: 2, roll: (R, d) => { const a = R.int(2, 3 + d * 2) * 250; const b = R.int(1, 3 + d) * 250; return a + b >= 1000 ? [a, b] : null; }, ask: (a, b) => ({ text: `${fmt(a)} ml + ${fmt(b)} ml. How many litres?`, ask: '? L', answer: dec((a + b) / 1000), keys: '.', wrong: [a + b, (a + b) / 100, (a + b) / 1000 + 1].map(dec), help: ['Add the ml. Then 1000 ml make 1 litre.', steps('Add the ml', 'Divide by 1,000'), `${a} + ${b} = ${a + b}. ${a + b} ÷ 1000 = ${dec((a + b) / 1000)}.`] }) },
      cups: { w: 1, roll: (R, d) => [R.pick([200, 250, 500]), R.int(1, 1 + d)], ask: (c, l) => ({ text: `How many ${c} ml cups can you fill from ${l} L?`, answer: (l * 1000) / c, wrong: [c / l, (l * 1000) / c + 2, (l * 100) / c + 1].map((x) => Math.round(x)), help: ['Change the litres into ml first.', steps('1 L = 1,000 ml', `How many ${c}s fit?`), `${l} × 1000 = ${l * 1000}. ${l * 1000} ÷ ${c} = ${(l * 1000) / c}.`] }) },
    },
    first: [
      { title: 'Kilo means thousand', text: '1 kg is 1000 g. A big bag of sugar is about 1 kg.', visual: { type: 'strip', rows: [{ items: ['1 kg', '2 kg', '3 kg'] }, { items: ['1000 g', '2000 g', '3000 g'] }] } },
      { title: 'Litres too', text: '1 L is 1000 ml. A big water bottle is 1 L.', play: hop([0, 250, 500, 750, 1000]), done: '4 cups of 250 ml fill 1 litre.' },
      { title: 'Match the units first', text: '5 kg − 1 kg 350 g. Change both into g.', play: { type: 'reveal', items: ['5 kg = 5000 g', '1 kg 350 g = 1350 g', '5000 − 1350 = 3650 g'] }, done: '3650 g.' },
    ],
    again: [{ title: 'Which is heavier?', text: 'Tap from lightest to heaviest.', play: { type: 'order', items: ['50 g', '500 g', '1 kg', '1500 g'] }, done: '1 kg is 1000 g. So 1500 g is more.' }],
  },
  {
    title: 'Hot and Cold', skillText: 'Read and compare temperature', pace: 10,
    explain: 'Read a thermometer like a number line that stands up. Check what each small mark is worth first.',
    types: {
      read: { w: 3, key: 'read', roll: (R, d) => [d === 1 ? R.int(1, 9) * 5 : R.int(3, 49)], ask: (n) => ({ text: 'What temperature is it?', visual: { type: 'thermo', at: n }, ask: '?°C', answer: n, help: ['Find the number just below. Then count the small marks. Each one is 1°.', { type: 'thermo', at: n }, `It shows ${n}°C.`] }) },
      rise: { w: 3, roll: (R, d) => { const a = R.int(10, 30); return [a, a + R.int(2, 5 + d * 4)]; }, ask: (a, b) => ({ text: `It goes from ${a}°C to ${b}°C. How much warmer is it?`, ask: '?°C', answer: b - a, wrong: [a + b, b - a + 1, b - a - 1], help: [`Count up from ${a} to ${b}.`, { type: 'thermo', at: b, from: a }, `${b} − ${a} = ${b - a}.`] }) },
      drop: { w: 3, roll: (R, d) => [R.int(20, 45), R.int(2, 4 + d * 5)], ask: (a, b) => ({ text: `It is ${a}°C. It drops by ${b}°C. What is it now?`, ask: '?°C', answer: a - b, wrong: [a + b, a - b + 1, a - b - 1], help: ['Drops means it gets colder. Take away.', { type: 'thermo', at: a }, `${a} − ${b} = ${a - b}.`] }) },
      know: { roll: (R) => [R.int(0, 2)], ask: (i) => { const [t, a, w] = [['Water turns to ice at which temperature?', '0°C', '100°C'], ['Water boils at which temperature?', '100°C', '0°C'], ['A healthy body is about which temperature?', '37°C', '100°C']][i]; return { text: t, options: [a, w, i === 2 ? '17°C' : '37°C', '60°C'], answer: a, help: ['Think about ice, a kettle and your own body.', { type: 'strip', rows: [{ items: ['Ice', 'Your body', 'Boiling'] }] }, `It is ${a}.`] }; } },
    },
    first: [
      { title: 'A number line that stands up', text: 'Higher means hotter. This shows 24°C.', visual: { type: 'thermo', at: 24 } },
      { title: 'Three to remember', text: 'Ice is 0°C. Your body is about 37°C. Boiling water is 100°C.', visual: { type: 'strip', rows: [{ items: ['0°C', '37°C', '100°C'] }, { items: ['Ice', 'You', 'Boiling'] }] } },
      { title: 'How much warmer?', text: 'From 24°C up to 31°C.', play: hop([24, 30, 31]), done: '6 and 1 make 7. It is 7°C warmer.' },
    ],
    again: [{ title: 'Order the days', text: 'Tap from coldest to hottest.', play: { type: 'order', items: ['9°C', '18°C', '27°C', '36°C'] }, done: 'Bigger number, hotter day.' }],
  },
];
