/* Pirates, a special for any month. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var around = Themes.around;
  var point = Themes.point;
  var patch = Themes.patch;
  var LIP = Themes.LIP;

  Themes.add('pirate', {
    colors: { wall: '#d99a55', inside: '#5a3018', insideShine: '#7d4a2a', lip: '#f6e2b3', lipShine: '#fffaf0', grip: '#ff4f64', button: '#ffd43b' },
    jokes: [
      'Quack means arr.',
      'X marks the bucket.',
      'The captain has no legs. So?',
      'My ship is a bucket.',
      'The map says: look in the bucket.',
      'I bury coins. Then I forget.',
      'All hands on the bucket.',
      'The sea is just big bucket.',
      'No parrot. I do the talking.',
      'Sail slowly. Snacks are few.'
    ],
    sky: function (pen, tint) { // a ship's wheel behind the bucket
      return pen.fill(around(8, function (t) {
        return Math.abs(t - 0.5) < 0.2 ? '' : 'M' + point(180, 200, 120, t - 0.02) + 'L' + point(180, 200, 160, t - 0.014) + 'L' + point(180, 200, 168, t - 0.03) + 'Q' + point(180, 200, 212, t) + ' ' + point(180, 200, 168, t + 0.03) + 'L' + point(180, 200, 160, t + 0.014) + 'L' + point(180, 200, 120, t + 0.02) + 'Z';
      }), tint[0]) + pen.dot(180, 200, 148, tint[0]);
    },
    left: function (pen) { // sand and a treasure chest
      return patch(pen, '#ffe6ad', '#eec579') + pen.move('translate(22 397)', pen.fill('M-32 -42Q-34 -82 -14 -82H14Q34 -82 32 -42Z', '#a35a2a', 5) + pen.fill('M-25 -44Q-26 -73 -12 -73H12Q26 -73 25 -44Z', '#5a3018') +
        scatter(pen, [[-17, -42], [17, -42], [0, -48], [-9, -38], [9, -38]], pen.dot(0, 0, 10, '#ffc83d', 4) + pen.line('M-4 -3Q-2 -6 1 -6', '#fff', 3)) +
        pen.fill('M-34 -38H34L31 0H-31Z', '#c47536', 5) + pen.fill('M23 -35H31L28.5 -2.5H18Z', '#96501f') +
        pen.fill('M-37 -42H37V-31H-37Z', '#ffd43b', 4.5) + pen.fill('M-8 -36H8V-20Q0 -13 -8 -20Z', '#ffd43b', 4.5) + pen.line('M0 -28V-24', INK, 4.5));
    },
    right: function (pen) { // an anchor in the sand
      var iron = 'M0 -64V-8M-17 -54H17M-28 -28Q-24 -5 0 -5Q24 -5 28 -28';
      return pen.move('translate(335 397) rotate(8) scale(0.94)', pen.line('M0 -86A9 9 0 1 1 -0.1 -86Z', INK, 13) + pen.line('M0 -86A9 9 0 1 1 -0.1 -86Z', '#8c9cc4', 4.5) +
        pen.fill('M-28 -44L-40 -21H-17ZM28 -44L40 -21H17Z', '#8c9cc4', 4.5) + pen.line(iron, INK, 18) + pen.line(iron, '#8c9cc4', 9) + pen.line('M-2 -60V-22M-25 -22Q-20 -9 -8 -7', '#dfe6f7', 3)) +
        pen.fill('M310 402Q316 388 334 391Q354 386 360 402Z', '#ffe6ad', 4.5);
    },
    trim: function (pen) { // the lip is a rope
      return pen.line(LIP, '#c08a45', 15, '3.5 17');
    },
    behind: function (pen) { // crossed bones
      var bones = 'M-52 -106L52 -30M52 -106L-52 -30';
      var ends = [[-60, -103], [-49, -114], [60, -103], [49, -114]];
      return pen.line(bones, INK, 21) + scatter(pen, ends, pen.dot(0, 0, 9, '#fff', 5)) + pen.line(bones, '#fff', 11) + scatter(pen, ends, pen.dot(0, 0, 6.5, '#fff'));
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
