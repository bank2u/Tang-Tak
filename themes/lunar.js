/* Lunar New Year. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var scatter = Themes.scatter;
  var onLip = Themes.onLip;

  Themes.add('lunar', {
    colors: { wall: '#ee5a52', inside: '#6d1620', insideShine: '#94303a', lip: '#ffd43b', lipShine: '#fff3b8', grip: '#ffb21a', button: '#ff9d94' },
    jokes: [
      'Red bucket, good luck.',
      'Any red envelope for a duck?',
      'I wish you a full bucket.',
      'Eat first. Count money later.',
      'More dumplings, please.',
      'Do not sweep my luck away.',
      'Gold looks good on me.',
      'My lucky number is payday.',
      'Lanterns up. Spending down.',
      'I came for the oranges.'
    ],
    sky: function (pen, tint) { // a full moon behind the bucket, and two lanterns
      return pen.dot(180, 188, 178, tint[0]);
    },
    left: function (pen) { // lucky oranges
      var orange = pen.dot(0, 0, 19, '#ff9a2e', 5) + pen.fill('M7 -14Q17 -8 16 2Q14 14 1 16.5Q12 4 7 -14Z', '#ec7a12') + pen.line('M-10 -5Q-8 -10 -4 -11', '#fff', 4);
      var leaf = pen.fill('M0 -16Q4 -32 22 -30Q20 -15 0 -16Z', '#3fb56f', 4) + pen.line('M4 -19L14 -25', '#1f7a45', 2.5);
      return scatter(pen, [[4, 384], [42, 386], [23, 354]], orange) + scatter(pen, [[23, 354], [4, 384, 0.8, -50]], leaf);
    },
    trim: function (pen) { // a string of firecrackers from the pin, and red gems on the lip
      return scatter(pen, [0.12, 0.22, 0.33, 0.44, 0.56, 0.67, 0.78, 0.88].map(function (t) { return onLip(t); }), pen.fill('M0 -8L9 0L0 8L-9 0Z', '#ff4f64', 3));
    },
    right: function (pen) { // gold ingots
      var ingot = pen.fill('M-17 -7Q-15 -23 0 -23Q15 -23 17 -7Z', '#ffe27a', 4.5) + pen.fill('M-31 -14Q-17 -4 0 -4Q17 -4 31 -14Q31 8 17 14H-17Q-31 8 -31 -14Z', '#ffc83d', 5) +
        pen.fill('M14 -2Q23 -5 28 -9Q26 5 16 11.500H4Q15 8 14 -2Z', '#e79a10') + pen.line('M-22 -1Q-20 5 -15 8M-6 -17Q-3 -19 1 -19', '#fff', 4);
      return pen.move('translate(-46.2 -40.4) scale(1.1)', scatter(pen, [[322, 388, 0.82], [354, 392, 0.68], [339, 366, 0.8]], ingot));
    },
    behind: function (pen) { // a red envelope tucked behind the head
      return pen.move('translate(-47 -90) rotate(-20)', pen.fill('M-16 -25H16V26H-16Z', '#ff4f64', 5) + pen.fill('M7 -22H13.5V24H7Z', '#d42f4b') +
        pen.fill('M-16 -25H16Q10 -7 0 -5Q-10 -7 -16 -25Z', '#e23b52', 4) + pen.dot(0, -4, 7, '#ffd43b', 3.5));
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
