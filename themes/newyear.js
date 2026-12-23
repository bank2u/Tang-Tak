/* New Year. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var around = Themes.around;
  var point = Themes.point;
  var beams = Themes.beams;
  var onLip = Themes.onLip;

  Themes.add('newyear', {
    colors: { wall: '#b57bf0', inside: '#45207a', insideShine: '#6a3cab', lip: '#ffd43b', lipShine: '#fff3b8', grip: '#ff7db0', button: '#ff9cc4' },
    jokes: [
      'New year, same duck.',
      'New year. New drip.',
      'My goal: stay afloat.',
      'I will save more. Watch me.',
      'Resolution one: do not leak.',
      'Still writing last year. Oops.',
      'Gym? I am already round.',
      'Three, two, one, quack!',
      'A fresh bucket every year.',
      'Best wishes and full buckets.'
    ],
    sky: function (pen, tint) { // fireworks; the top right corner is for the bonus ribbon
      function firework(x, y, size, color, core) {
        return pen.move('translate(' + x + ' ' + y + ') scale(' + size + ')',
          pen.fill(around(12, function (t) {
            return 'M' + point(0, 0, 15, t) + 'L' + point(0, 0, 32, t - 0.018) + 'Q' + point(0, 0, 40, t) + ' ' + point(0, 0, 32, t + 0.018) + 'Z';
          }), color) +
          pen.line(around(12, function (t) { return 'M' + point(0, 0, 24, t + 0.042) + 'L' + point(0, 0, 25, t + 0.042); }), core, 5) +
          pen.line(around(6, function (t) { return 'M' + point(0, 0, 4, t) + 'L' + point(0, 0, 9, t); }), core, 4));
      }
      return beams(pen, tint[0], 20) +
        firework(18, 46, 0.95, '#fff', '#ff4f8b') + firework(346, 184, 0.86, '#ff4f8b', '#fff') + firework(10, 196, 0.66, '#8a3ff0', '#fff');
    },
    left: function (pen) { // a party popper
      return pen.move('translate(20 402) rotate(3)',
        pen.fill('M-3 0L-24 -56Q0 -70 24 -56L3 0Q0 4 -3 0Z', '#b57bf0', 5) + pen.fill('M9 -61Q18 -60 22 -55L4 -3L0 0Z', '#8a4fd0') +
        pen.line('M-19 -40Q0 -32 15 -44M-12 -22Q0 -16 9 -24', '#ffd43b', 5) +
        pen.oval(0, -58, 25, 8, '#45207a', 5) +
        pen.line('M-10 -62Q-22 -78 -12 -90T-14 -118', INK, 9) + pen.line('M-10 -62Q-22 -78 -12 -90T-14 -118', '#ff4f8b', 4.5) +
        pen.line('M8 -62Q22 -74 12 -86T22 -108', INK, 9) + pen.line('M8 -62Q22 -74 12 -86T22 -108', '#fff', 4.5) +
        scatter(pen, [[-1, -76, 1, 20], [2, -104, 1, -25], [-27, -104, 1, 40]], pen.fill('M-5 -5H5V5H-5Z', '#ffd43b', 3.5)) +
        pen.dot(-28, -72, 5, '#38c9b4', 3.5) + pen.dot(4, -126, 5, '#ff4f8b', 3.5));
    },
    right: function (pen) { // a clock at midnight
      return pen.line('M328 392L322 402M360 392L366 402', INK, 8) + pen.line('M344 338V330', INK, 7) +
        pen.move('translate(325 344) rotate(-38)', pen.fill('M-12 4A12 12 0 0 1 12 4Z', '#ffd43b', 4.5)) + pen.move('translate(363 344) rotate(38)', pen.fill('M-12 4A12 12 0 0 1 12 4Z', '#ffd43b', 4.5)) +
        pen.dot(344, 370, 29, '#ff4f8b', 5) + pen.dot(344, 370, 20, '#fff', 4) +
        pen.line('M344 354V355M344 385V386M328 370H329M359 370H360', '#ff4f8b', 4) + pen.line('M344 370V359M344 370L341 361', INK, 4) + pen.dot(344, 370, 3, INK);
    },
    trim: function (pen) { // confetti dots around the lip
      var colors = ['#ff4f8b', '#fff', '#8a3ff0'];
      return colors.map(function (color, i) {
        var spots = [];
        var n;
        for (n = i; n < 17; n += 3) { spots.push(onLip((n + 1) / 18)); }
        return scatter(pen, spots, pen.dot(0, 0, 5.5, color, 3));
      }).join('');
    },
    behind: function (pen) { // stars on springs
      var wires = 'M-22 -82Q-34 -92 -30 -98T-46 -108M22 -82Q34 -92 30 -98T46 -108';
      var star = pen.fill('M0 -17L5 -6L17 -5L8 3L11 15L0 9L-11 15L-8 3L-17 -5L-5 -6Z', '#ffd43b', 4.5) + pen.line('M-6 -2L-2 -3', '#fff', 3.5);
      return pen.line(wires, INK, 5) + scatter(pen, [[-50, -112, 1, -12], [50, -112, 1, 12]], star);
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
