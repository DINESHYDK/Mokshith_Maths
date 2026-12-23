/** Picture-story lessons for World 2, Table Nets. Keyed by skill number: 11 is Level 1 and 20 is the boss. */
import { hop, line, steps } from './conceptKit.js';

const array = (rows, cols, more) => ({ type: 'array', rows, cols, ...more });
const box = (cols, rows, show = false) => ({ type: 'box', cols, rows, show });

export const WORLD_2_CONCEPTS = {
  11: {
    first: [
      { title: 'Equal groups', text: 'Every bag holds 5 balls. Tap to bring out 4 bags.', play: { type: 'rows', each: 5, groups: 4 }, done: '5, 10, 15, 20. So 4 bags of 5 make 20.' },
      { title: 'A shorter way to write it', text: '4 × 5 means 4 groups of 5. Say it as "4 times 5".', visual: array(4, 5, { eq: '4 × 5 = 20' }) },
      { title: 'Turn it around', text: 'Here are 3 rows of 5. Turn the tray. Does the number of balls change?', play: { type: 'turn', rows: 3, cols: 5 }, done: 'Still 15! So 3 × 5 and 5 × 3 are the same.' },
      { title: 'Times 10 means full trays', text: '6 × 10 is 6 full trays. That makes 60.', visual: array(6, 10, { cut: 5, eq: '6 × 10 = 60' }) },
      { title: 'Times 5 is half of that', text: 'Look at one side only. Half of 60 is 30. So 6 × 5 = 30.', visual: array(6, 10, { cut: 5, dim: 5, eq: '6 × 5 = 30' }) },
      { title: 'Your tricks', text: 'Three tables, three easy tricks.', visual: steps('Times 2: double it', 'Times 10: think of full trays', 'Times 5: do times 10, then take half') },
    ],
    again: [
      { title: 'Hop in fives', text: 'For 4 × 5, hop 4 times. Each hop is 5.', play: hop([0, 5, 10, 15, 20]), done: 'You landed on 20. So 4 × 5 = 20.' },
      { title: 'Doubles are two rows', text: '2 × 7 is two rows of 7. That is 7 + 7 = 14.', visual: array(2, 7, { eq: '2 × 7 = 14' }) },
    ],
  },
  12: {
    first: [
      { title: 'Double it', text: 'Start with one row of 6. For times 4, double it two times.', play: { type: 'double', cols: 6, times: 2 }, done: '6, 12, 24. So 6 × 4 = 24.' },
      { title: 'See the two halves', text: '7 × 4 is 7 × 2 and 7 × 2 again. 14 and 14 make 28.', visual: array(7, 4, { cut: 2, eq: '14 + 14 = 28' }) },
      { title: 'Now times 8', text: '8 is 2 × 2 × 2. So double three times.', play: { type: 'double', cols: 6, times: 3 }, done: '6, 12, 24, 48. So 6 × 8 = 48.' },
      { title: 'Your trick', text: 'You only need to know how to double.', visual: steps('Times 2: double', 'Times 4: double, double', 'Times 8: double, double, double') },
    ],
    again: [
      { title: 'Stop at a fact you know', text: 'You know 5 × 8 = 40. So 6 × 8 is just one more 8.', play: hop([40, 48]), done: '40 + 8 = 48. So 6 × 8 = 48.' },
      { title: 'Double it once more', text: 'Now 7 × 4. Start with one row of 7.', play: { type: 'double', cols: 7, times: 2 }, done: '7, 14, 28. So 7 × 4 = 28.' },
    ],
  },
  13: {
    first: [
      { title: 'Three stumps', text: 'Each wicket has 3 stumps. Tap to put up 5 wickets.', play: { type: 'rows', each: 3, groups: 5 }, done: '3, 6, 9, 12, 15. So 5 × 3 = 15.' },
      { title: 'Double, then one more', text: 'For 8 × 3, double 8 to get 16. Then add one more 8. That is 24.', visual: array(8, 3, { cut: 2, eq: '16 + 8 = 24' }) },
      { title: 'One over is 6 balls', text: 'Look at 7 overs. Each over is 3 balls and 3 balls.', visual: array(7, 6, { cut: 3, eq: '21 + 21 = 42' }) },
      { title: 'So times 6 is double times 3', text: '7 × 3 = 21. Double 21 is 42. So 7 × 6 = 42.', play: hop([0, 21, 42]), done: '21 and 21 make 42.' },
      { title: 'Your tricks', text: 'Use one table to find the other.', visual: steps('Times 3: double, then add one more', 'Times 6: do times 3, then double it') },
    ],
    again: [
      { title: 'Start from times 5', text: '8 × 5 is easy. It is 40. Times 6 is one more 8.', play: hop([40, 48]), done: '40 + 8 = 48. So 8 × 6 = 48.' },
      { title: 'See it', text: 'Five in each row, and one more in each row.', visual: array(8, 6, { cut: 5, eq: '40 + 8 = 48' }) },
    ],
  },
  14: {
    first: [
      { title: 'Times 9 is nearly times 10', text: 'These are 7 rows of 10. One ball is crossed out in each row.', visual: array(7, 10, { crossed: 1, eq: '70 − 7 = 63' }) },
      { title: 'Take one group away', text: '7 × 10 = 70. Now take away one 7.', play: hop([70, 63], '−'), done: '70 − 7 = 63. So 7 × 9 = 63.' },
      { title: 'Times 7: split it', text: '7 is 5 and 2. For 6 × 7, do 6 × 5 and 6 × 2.', visual: array(6, 7, { cut: 5, eq: '30 + 12 = 42' }) },
      { title: 'Join the parts', text: '6 × 5 = 30. Now add 6 × 2.', play: hop([30, 42]), done: '30 + 12 = 42. So 6 × 7 = 42.' },
      { title: 'Good news!', text: 'You know nearly all of times 7 already, because 7 × 4 is the same as 4 × 7. Only this one is new.', visual: { type: 'big', value: '49', label: 'is 7 × 7' } },
      { title: 'Your tricks', text: 'Use the easy tables to find these.', visual: steps('Times 9: do times 10, take one group away', 'Times 7: do times 5 and times 2, then join') },
    ],
    again: [
      { title: 'Turn it around', text: 'Is 7 × 3 hard? Turn it and it is 3 × 7.', play: { type: 'turn', rows: 7, cols: 3 }, done: 'Same balls! Pick the way you like better.' },
      { title: 'A secret in times 9', text: 'Add the two digits of each answer. You always get 9!', visual: steps('4 × 9 = 36, and 3 + 6 = 9', '7 × 9 = 63, and 6 + 3 = 9', '8 × 9 = 72, and 7 + 2 = 9') },
    ],
  },
  15: {
    first: [
      { title: 'A team has 11 players', text: '4 teams have 4 × 10 players, and 4 captains more.', visual: array(4, 11, { cut: 10, eq: '40 + 4 = 44' }) },
      { title: 'Times 11', text: '4 × 10 = 40. Add one more 4.', play: hop([40, 44]), done: '40 + 4 = 44. So 4 × 11 = 44.' },
      { title: 'Times 12', text: '12 is 10 and 2. For 6 × 12, do 6 × 10 and 6 × 2.', visual: array(6, 12, { cut: 10, eq: '60 + 12 = 72' }) },
      { title: 'Join the parts', text: '6 × 10 = 60. Now add 6 × 2.', play: hop([60, 72]), done: '60 + 12 = 72. So 6 × 12 = 72.' },
      { title: 'Your tricks', text: 'Always start with times 10.', visual: steps('Times 11: do times 10, add one more', 'Times 12: do times 10, add times 2') },
    ],
    again: [
      { title: 'Double times 6', text: '12 is double 6. You know 7 × 6 = 42.', play: hop([0, 42, 84]), done: 'Double 42 is 84. So 7 × 12 = 84.' },
      { title: 'Watch out for 11 × 11', text: 'It is not 1111! 11 × 10 = 110. Add 11 more. That is 121.', visual: line([110, 121]) },
    ],
  },
  16: {
    first: [
      { title: 'Ten times bigger', text: 'Tap to make 47 ten times bigger. Watch the digits move.', play: { type: 'shift', n: 47, by: 10 }, done: 'Every digit moved one house left. 47 × 10 = 470.' },
      { title: 'A hundred times bigger', text: 'Now make 23 a hundred times bigger.', play: { type: 'shift', n: 23, by: 100 }, done: 'Every digit moved two houses left. 23 × 100 = 2300.' },
      { title: 'Zero counts too', text: 'The 0 in 60 also moves. So 60 × 100 = 6000.', visual: { type: 'shift', n: 60, by: 100 } },
      { title: 'Your trick', text: 'Empty houses get a 0.', visual: steps('Times 10: digits move 1 house left', 'Times 100: digits move 2 houses left', 'Put 0 in the empty houses') },
    ],
    again: [
      { title: 'Think of money', text: '34 notes of ₹10 is the same as 3 notes of ₹100 and 4 notes of ₹10. That is ₹340.', visual: { type: 'blocks', numbers: [340], counts: true } },
      { title: 'Try it again', text: 'Make 34 ten times bigger.', play: { type: 'shift', n: 34, by: 10 }, done: '34 × 10 = 340.' },
    ],
  },
  17: {
    first: [
      { title: 'Split the big number', text: '27 × 6 looks hard. But 27 is just 20 and 7.', visual: box([20, 7], [6]) },
      { title: 'Two easy sums', text: '20 × 6 = 120, and 7 × 6 = 42.', visual: box([20, 7], [6], true) },
      { title: 'Join them', text: 'Start at 120. Hop 42 more in two easy hops.', play: hop([120, 160, 162]), done: '120 + 42 = 162. So 27 × 6 = 162.' },
      { title: 'Your trick', text: 'Do not forget the tens!', visual: steps('Split into tens and ones', 'Multiply both parts', 'Add them') },
    ],
    again: [
      { title: 'How does 20 × 6 work?', text: '2 × 6 = 12. So 20 × 6 is ten times bigger. That is 120.', visual: { type: 'shift', n: 12, by: 10 } },
      { title: 'Go near and fix it', text: '29 × 4 is nearly 30 × 4 = 120. You added one 4 too many.', play: hop([120, 116], '−'), done: '120 − 4 = 116. So 29 × 4 = 116.' },
    ],
  },
  18: {
    first: [
      { title: 'Split the second number', text: 'For 24 × 13, split 13 into 10 and 3.', visual: box([24], [10, 3]) },
      { title: 'Two sums you can do', text: '24 × 10 = 240, and 24 × 3 = 72.', visual: box([24], [10, 3], true) },
      { title: 'Join them', text: 'Start at 240. Add 72 in easy hops.', play: hop([240, 300, 312]), done: '60 and 12 make 72. So 24 × 13 = 312.' },
      { title: 'Paper is allowed', text: 'Write the two small answers down so you do not have to remember them.', visual: steps('24 × 10 = 240', '24 × 3 = 72', '240 + 72 = 312') },
      { title: 'Your trick', text: 'There is no clock. Take your time.', visual: steps('Split the second number', 'Do the tens part', 'Do the ones part', 'Add them') },
    ],
    again: [
      { title: 'Four small boxes', text: 'Split both numbers. Now every part is easy.', visual: box([20, 4], [10, 3], true) },
      { title: 'Add the boxes', text: 'Add the big ones first.', play: hop([200, 260, 300, 312]), done: '200 + 60 + 40 + 12 = 312.' },
    ],
  },
  19: {
    first: [
      { title: 'Pick your trick', text: 'All your tables are here. Look at the numbers first.', visual: steps('Can you turn it around?', 'Is it near a fact you know?', 'Can you split it?') },
      { title: 'Old friends are back', text: 'You will see some adding and taking away from Gully Lane too. Look at the sign.', visual: steps('× means equal groups', '+ means join', '− means take away') },
    ],
    again: [
      { title: 'Slow down and look', text: 'Pick the easiest number to split.', visual: steps('Times 9: near times 10', 'Times 4 and 8: keep doubling', 'Big numbers: tens, then ones') },
    ],
  },
  20: {
    first: [
      { title: 'Meet the Times Titan!', text: 'This match has 3 innings with 10 questions each. You can rest between them.', visual: { type: 'rival', world: 2, say: 'My tables are the strongest in town!' } },
      { title: 'How to win', text: 'Get 24 of the 30 right on the first try. You can use paper for the big ones.', visual: { type: 'big', value: '24', label: 'out of 30 to win' } },
      { title: 'The clock is a bonus', text: 'Beat it to earn the Speed Trophy. If it runs out, just keep playing. You can still win!', visual: { type: 'big', value: '🏆', label: 'Speed Trophy' } },
    ],
    again: [
      { title: 'Team talk', text: 'Practise the tricky parts first. Then play again.', visual: steps('Practise 10 questions', 'Start a fresh match') },
    ],
  },
};
