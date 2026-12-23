/**
 * Picture-story lessons for World 1. One idea on each screen, in simple words.
 * `play` pages ask him to move something; `visual` pages show a picture.
 * Pure data, drawn by src/components/levels/.
 */
import { TOPIC_CONCEPTS } from './topics/index.js';
import { hop, line, steps } from './conceptKit.js';
import { WORLD_2_CONCEPTS } from './concepts2.js';

const WORLD_1_CONCEPTS = {
  1: {
    first: [
      { title: 'Adding means joining', text: 'Here are 3 balls and 2 balls. Tap every ball to count them.', play: { type: 'count', groups: [3, 2] }, done: '5 balls! So 3 + 2 = 5.' },
      { title: 'A quicker way', text: 'Look at 5 + 2. You can see 5 already, so there is no need to count it again.', visual: { type: 'balls', groups: [5, 2], sign: '+', eq: '5 + 2 = 7' } },
      { title: 'Count on', text: 'Start at 5. Hop once for each extra ball.', play: hop([5, 6, 7]), done: 'You landed on 7. So 5 + 2 = 7.' },
      { title: 'Swap them around', text: '2 + 5 has the same balls as 5 + 2. So always start from the bigger number.', visual: { type: 'balls', groups: [2, 5], sign: '+', eq: '2 + 5 = 5 + 2' } },
      { title: 'Your trick', text: 'Ready to try it?', visual: steps('Find the bigger number', 'Say it in your head', 'Count on the smaller number') },
    ],
    again: [
      { title: 'Use a number line', text: 'Now 6 + 3. Stand on 6 and hop 3 times.', play: hop([6, 7, 8, 9]), done: '6 + 3 = 9.' },
      { title: 'Watch the first hop', text: 'Do not count the 6 again. The first hop lands on 7.', visual: line([6, 7, 8, 9]) },
    ],
  },
  2: {
    first: [
      { title: 'This tray holds 10', text: 'Count the spots. There are 5 on top and 5 below. That makes 10.', visual: { type: 'tray', filled: 0, loose: 0 } },
      { title: '10 is a friendly number', text: 'A full tray and 3 more is 13. Adding to 10 is easy!', visual: { type: 'tray', filled: 10, loose: 3 } },
      { title: 'Now look at 8 + 5', text: '8 balls are in the tray. 5 balls are waiting outside.', visual: { type: 'tray', filled: 8, loose: 5 } },
      { title: 'Fill the tray', text: 'Drag balls into the empty spots until the tray is full.', play: { type: 'fill', filled: 8, loose: 5 }, done: 'You moved 2 balls. Now the tray has 10.' },
      { title: 'What is left outside?', text: 'There were 5 outside. 2 went in. So 3 are left.', visual: { type: 'tray', filled: 10, loose: 3, moved: 2 } },
      { title: 'Put it together', text: '10 and 3 make 13. So 8 + 5 = 13.', visual: line([8, 10, 13]) },
      { title: 'Try one more: 9 + 6', text: 'How many does 9 need to fill the tray? Move them in.', play: { type: 'fill', filled: 9, loose: 6 }, done: 'Just 1! That leaves 5. So 9 + 6 = 15.' },
      { title: 'Your make ten trick', text: 'Take your time. There is no clock.', visual: steps('Start from the bigger number', 'Fill it up to 10', 'Add what is left') },
    ],
    again: [
      { title: 'Use doubles', text: 'Two rows of 7 make 14. You may know this one already.', visual: { type: 'array', rows: 2, cols: 7, eq: '7 + 7 = 14' } },
      { title: 'One more than a double', text: '7 + 8 is 7 + 7 and 1 more. 14 and 1 more is 15.', visual: { type: 'balls', groups: [7, 7, 1], sign: '+', eq: '7 + 8 = 15' } },
      { title: 'Fill the tray again', text: 'Now 7 + 5. Move balls until the tray is full.', play: { type: 'fill', filled: 7, loose: 5 }, done: '3 went in and 2 are left. 7 + 5 = 12.' },
    ],
  },
  3: {
    first: [
      { title: 'Taking away', text: 'Here are 9 balls. Tap 3 of them to take them away.', play: { type: 'take', total: 9, remove: 3 }, done: '6 are left. So 9 − 3 = 6.' },
      { title: 'A bigger one: 14 − 6', text: '14 is a full tray and 4 more. First, tap 4 balls to get down to 10.', play: { type: 'take', total: 14, remove: 4 }, done: 'Now you have 10. That was the easy part.' },
      { title: 'Finish taking 6', text: 'You took 4 already. 6 is 4 and 2, so take 2 more.', play: { type: 'take', total: 10, remove: 2 }, done: '8 are left. So 14 − 6 = 8.' },
      { title: 'See the two jumps', text: 'Down to 10 first, then the rest.', visual: line([14, 10, 8], '−') },
      { title: 'Your trick', text: 'Use it when you go past 10.', visual: steps('Go down to 10', 'See how many you still need to take', 'Take them from 10') },
    ],
    again: [
      { title: 'Think of adding', text: '14 − 6 is the same as asking: 6 and how many more make 14?', visual: { type: 'balls', groups: [6, 8], sign: '+', eq: '6 + 8 = 14' } },
      { title: 'Hop up from 6', text: 'Hop to 10, then hop to 14.', play: hop([6, 10, 14]), done: '4 and 4 make 8. So 14 − 6 = 8.' },
    ],
  },
  4: {
    first: [
      { title: 'Digits live in houses', text: 'Look at 347. The 3 lives in hundreds. The 4 lives in tens. The 7 lives in ones.', visual: { type: 'houses', n: 347 } },
      { title: 'What are they worth?', text: 'The 3 is worth 300. The 4 is worth 40. The 7 is worth 7.', visual: { type: 'blocks', numbers: [347], counts: true } },
      { title: 'Build 235', text: 'Tap +100, +10 and +1 until you make 235.', play: { type: 'build', target: 235 }, done: '200 + 30 + 5 = 235. Well built!' },
      { title: 'Zero keeps the house', text: '608 has no tens. The 0 stays there, or the number would turn into 68!', visual: { type: 'houses', n: 608 } },
      { title: 'Your trick', text: 'Say the house, then say the worth.', visual: steps('Find the digit', 'Name its house', 'Say what it is worth') },
    ],
    again: [
      { title: 'Think of money', text: 'A big square is ₹100. A stick is ₹10. A small dot is ₹1. This is ₹253.', visual: { type: 'blocks', numbers: [253], counts: true } },
      { title: 'Build 304', text: 'Tap to make 304. One button is not needed. Which one?', play: { type: 'build', target: 304 }, done: 'No tens needed. 300 + 4 = 304.' },
    ],
  },
  5: {
    first: [
      { title: 'Small jumps', text: '42 + 5 stays in the forties. Only the ones change.', visual: line([42, 47]) },
      { title: 'Jump to the ten', text: 'Now 46 + 7. Hop to 50 first, then hop what is left.', play: hop([46, 50, 53]), done: '4 and 3 make 7. So 46 + 7 = 53.' },
      { title: 'Going back', text: 'Now 52 − 8. Hop back to 50, then hop back the rest.', play: hop([52, 50, 44], '−'), done: '2 and 6 make 8. So 52 − 8 = 44.' },
      { title: 'Your trick', text: 'The nearest ten is your resting stop.', visual: steps('Jump to the nearest ten', 'See how much is left', 'Jump the rest') },
    ],
    again: [
      { title: 'Use facts you know', text: 'You know 6 + 7 = 13. So 46 + 7 is 40 and 13. That is 53.', visual: { type: 'blocks', numbers: [46, 7], sign: '+', eq: '46 + 7 = 53' } },
      { title: 'Hop again', text: 'Try 38 + 6. Stop at 40.', play: hop([38, 40, 44]), done: '38 + 6 = 44.' },
    ],
  },
  6: {
    first: [
      { title: 'Tens and ones', text: '23 is 2 tens and 3 ones. 14 is 1 ten and 4 ones.', visual: { type: 'blocks', numbers: [23, 14], sign: '+', eq: '23 + 14 = ?' } },
      { title: 'Join them', text: '3 tens and 7 ones. So 23 + 14 = 37.', visual: { type: 'blocks', numbers: [37], counts: true, eq: '23 + 14 = 37' } },
      { title: 'Now 38 + 25', text: 'That is 5 tens and 13 ones. 13 ones is too many for one house!', visual: { type: 'blocks', numbers: [38, 25], sign: '+', eq: '38 + 25 = ?' } },
      { title: 'Swap ten ones for a ten', text: 'Tap 10 ones. They will turn into 1 ten.', play: { type: 'trade', tens: 5, ones: 13 }, done: '6 tens and 3 ones. So 38 + 25 = 63.' },
      { title: 'Your trick', text: 'That swap is called carrying.', visual: steps('Add the tens', 'Add the ones', 'Join them. Swap if you have 10 or more ones') },
    ],
    again: [
      { title: 'Make it friendly', text: '38 is nearly 40. So do 40 + 25 = 65.', visual: line([25, 65]) },
      { title: 'Then fix it', text: 'You added 2 too many. Take 2 back.', play: hop([65, 63], '−'), done: '65 − 2 = 63. So 38 + 25 = 63.' },
    ],
  },
  7: {
    first: [
      { title: 'How far apart?', text: '62 − 27 asks: how far is it from 27 to 62?', visual: { type: 'line', stops: [27, 62], jumps: ['?'] } },
      { title: 'Make easy jumps', text: 'Hop to 30, then to 60, then to 62.', play: hop([27, 30, 60, 62]), done: 'You jumped 3, 30 and 2.' },
      { title: 'Add the jumps', text: '3 + 30 + 2 = 35. So 62 − 27 = 35.', visual: line([27, 30, 60, 62]) },
      { title: 'One more: 91 − 48', text: 'Start at 48. Hop to friendly numbers.', play: hop([48, 50, 90, 91]), done: '2 + 40 + 1 = 43. So 91 − 48 = 43.' },
      { title: 'Your trick', text: 'It is like chasing a target score.', visual: steps('Start at the smaller number', 'Jump to the next ten', 'Jump to the big number', 'Add your jumps') },
    ],
    again: [
      { title: 'Slide both numbers', text: '62 − 27 is a bit tricky. Add 3 to both numbers. Now it is 65 − 30.', visual: steps('62 + 3 = 65', '27 + 3 = 30', '65 − 30 = 35') },
      { title: 'Why does it work?', text: 'Both numbers moved by 3, so the gap between them stays the same.', visual: line([30, 65]) },
    ],
  },
  8: {
    first: [
      { title: 'Line them up', text: 'This is 346 + 278. Put ones under ones, tens under tens and hundreds under hundreds.', visual: { type: 'column', a: 346, b: 278, op: 'add', show: 0 } },
      { title: 'Ones first', text: '6 + 8 = 14. Write 4 and carry 1 ten.', visual: { type: 'column', a: 346, b: 278, op: 'add', show: 1 } },
      { title: 'Then the tens', text: '4 tens, 7 tens and the 1 you carried make 12 tens. Write 2. Carry 1 hundred.', visual: { type: 'column', a: 346, b: 278, op: 'add', show: 2 } },
      { title: 'Then the hundreds', text: '3 + 2 and the 1 you carried make 6. So 346 + 278 = 624.', visual: { type: 'column', a: 346, b: 278, op: 'add', show: 3 } },
      { title: 'Taking away: 503 − 186', text: 'Count up from 186 with friendly stops.', play: hop([186, 190, 200, 500, 503]), done: '4 + 10 + 300 + 3 = 317. So 503 − 186 = 317.' },
      { title: 'Your two tricks', text: 'Pick the one that suits the sign.', visual: steps('Adding: ones, tens, hundreds', 'Taking away: count up from the smaller number') },
    ],
    again: [
      { title: 'Break it into parts', text: 'For 346 + 278, add each house on its own.', visual: steps('300 + 200 = 500', '40 + 70 = 110', '6 + 8 = 14') },
      { title: 'Join the parts', text: '500 and 110 is 610. Then 14 more is 624.', play: hop([500, 610, 624]), done: '346 + 278 = 624.' },
    ],
  },
  9: {
    first: [
      { title: 'All your tricks together', text: 'Every question here is one you have learned. Look at the sign first.', visual: steps('+ means join', '− means take away') },
      { title: 'Pick a trick', text: 'You choose what works best for you.', visual: steps('Small sums: make ten', 'Big sums: tens, then ones', 'Taking away big numbers: count up') },
    ],
    again: [
      { title: 'Slow down and sort', text: 'Before you start, ask yourself two things.', visual: steps('What is the sign?', 'Which trick fits these numbers?') },
    ],
  },
  10: {
    first: [
      { title: 'Captain Carry is waiting!', text: 'The match has 3 innings with 15 questions each. You can rest between them.', visual: { type: 'rival', world: 1, say: 'Think you can beat me, little ball?' } },
      { title: 'How to win', text: 'Get 36 of the 45 right on the first try. Tricky skills will come up more often.', visual: { type: 'big', value: '36', label: 'out of 45 to win' } },
      { title: 'The clock is a bonus', text: 'Beat it to earn the Speed Trophy. If it runs out, just keep playing. You can still win!', visual: { type: 'big', value: '🏆', label: 'Speed Trophy' } },
    ],
    again: [
      { title: 'Team talk', text: 'Practise the tricky parts first. Then play again.', visual: steps('Practise 10 questions', 'Start a fresh match') },
    ],
  },
};

/** Keyed by skill number, see skillOf() in levels.js. */
export const CONCEPTS = { ...WORLD_1_CONCEPTS, ...WORLD_2_CONCEPTS, ...TOPIC_CONCEPTS };
