/* Lunar New Year. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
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
      var lantern = pen.line('M0 -66V-32', INK, 4) +
        pen.line('M0 36V44', INK, 9) + pen.fill('M-7 42H7L10 68Q0 63 -10 68Z', '#ffb21a', 4.5) + pen.line('M-2 50L-3 60M4 50L5 60', '#c97800', 2.5) +
        pen.oval(0, 0, 30, 27, '#ff4f64', 5) + pen.fill('M9 -23.5Q27 -17 27 0Q27 17 9 23.5Q20 0 9 -23.5Z', '#d42f4b') +
        pen.line('M-9 -24Q-20 0 -9 24M9 -24Q20 0 9 24', '#b3202f', 3) + pen.line('M-22 -8Q-20 -15 -15 -18', '#fff', 4.5) +
        pen.fill('M0 -11L10 0L0 11L-10 0Z', '#ffd43b', 3.5) +
        pen.fill('M-13 -33H13V-24H-13ZM-13 24H13V33H-13Z', '#ffd43b', 4.5);
      return pen.dot(180, 188, 178, tint[0]) + scatter(pen, [[12, 44, 0.86], [350, 40, 0.78]], lantern);
    },
    left: function (pen) { // lucky oranges
      var orange = pen.dot(0, 0, 19, '#ff9a2e', 5) + pen.fill('M7 -14Q17 -8 16 2Q14 14 1 16.5Q12 4 7 -14Z', '#ec7a12') + pen.line('M-10 -5Q-8 -10 -4 -11', '#fff', 4);
      var leaf = pen.fill('M0 -16Q4 -32 22 -30Q20 -15 0 -16Z', '#3fb56f', 4) + pen.line('M4 -19L14 -25', '#1f7a45', 2.5);
      return scatter(pen, [[4, 384], [42, 386], [23, 354]], orange) + scatter(pen, [[23, 354], [4, 384, 0.8, -50]], leaf);
    },
    trim: function (pen) { // a string of firecrackers from the pin, and red gems on the lip
      var pair = pen.move('rotate(38)', pen.fill('M-5 0H5V22H-5Z', '#ff4f64', 4) + pen.line('M-3 4H3', '#ffd43b', 4)) +
        pen.move('rotate(-38)', pen.fill('M-5 0H5V22H-5Z', '#ff4f64', 4) + pen.line('M-3 4H3', '#ffd43b', 4));
      return scatter(pen, [0.12, 0.22, 0.33, 0.44, 0.56, 0.67, 0.78, 0.88].map(function (t) { return onLip(t); }), pen.fill('M0 -8L9 0L0 8L-9 0Z', '#ff4f64', 3)) +
        pen.line('M34 116Q18 128 18 146V232', INK, 5) + scatter(pen, [[18, 206], [18, 184], [18, 162], [18, 140]], pair) +
        pen.fill('M12 232H24L27 252Q18 247 9 252Z', '#ffb21a', 4);
    },
    right: function (pen) { // gold ingots
      var ingot = pen.fill('M-17 -7Q-15 -23 0 -23Q15 -23 17 -7Z', '#ffe27a', 4.5) + pen.fill('M-31 -14Q-17 -4 0 -4Q17 -4 31 -14Q31 8 17 14H-17Q-31 8 -31 -14Z', '#ffc83d', 5) +
        pen.fill('M14 -2Q23 -5 28 -9Q26 5 16 11.500H4Q15 8 14 -2Z', '#e79a10') + pen.line('M-22 -1Q-20 5 -15 8M-6 -17Q-3 -19 1 -19', '#fff', 4);
      return scatter(pen, [[322, 388, 0.82], [354, 392, 0.68], [339, 366, 0.8]], ingot);
    },
    behind: function (pen) { // a red envelope tucked behind the head
      return pen.move('translate(-47 -90) rotate(-20)', pen.fill('M-16 -25H16V26H-16Z', '#ff4f64', 5) + pen.fill('M7 -22H13.5V24H7Z', '#d42f4b') +
        pen.fill('M-16 -25H16Q10 -7 0 -5Q-10 -7 -16 -25Z', '#e23b52', 4) + pen.dot(0, -4, 7, '#ffd43b', 3.5));
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
