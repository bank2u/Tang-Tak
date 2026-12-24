/* Loy Krathong. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var onLip = Themes.onLip;

  Themes.add('krathong', {
    colors: { wall: '#9bd64f', inside: '#2c5a26', insideShine: '#4b7f3c', lip: '#ffc23d', lipShine: '#ffecb0', grip: '#ff7db0', button: '#ffb3d1' },
    jokes: [
      'I float. It is my whole job.',
      'One wish: a full bucket.',
      'This bucket floats too. Maybe.',
      'Sorry, river. Thank you, river.',
      'The moon came to see me.',
      'Candle on. Lights off. Saving.',
      'Bread boat? I ate it. Sorry.',
      'I wished for noodles. Again.',
      'Make a wish. I will guard it.',
      'Best seat on the river.'
    ],
    sky: function (pen, tint) { // a lotus in bloom behind the bucket
      var petal = pen.fill('M0 -60Q-52 -130 0 -232Q52 -130 0 -60Z', tint[0]);
      return scatter(pen, [[180, 236, 0.8, -84], [180, 236, 0.92, -56], [180, 236, 1, -28], [180, 236, 1, 0], [180, 236, 1, 28], [180, 236, 0.92, 56], [180, 236, 0.8, 84]], petal);
    },
    left: function (pen) { // a krathong with a candle
      var petal = 'M0 4Q-12 -10 0 -30Q12 -10 0 4Z';
      return pen.move('translate(25 398) scale(0.98)', pen.fill('M-6 -40V-70H6V-40Z', '#fff3b8', 4.5) + pen.fill('M0 -94Q12 -80 0 -72Q-12 -80 0 -94Z', '#ff9a2e', 4) +
        scatter(pen, [[-20, -30, 0.95, -48], [20, -30, 0.95, 48], [-11, -32, 1, -24], [11, -32, 1, 24], [0, -31, 0.9, 0]], pen.fill(petal, '#ff8fbd', 4.5)) +
        scatter(pen, [[-27, -14, 0.95, -34], [27, -14, 0.95, 34]], pen.fill(petal, '#5fb83c', 4.5)) +
        pen.fill('M-32 -24Q-30 2 0 3Q30 2 32 -24Q0 -14 -32 -24Z', '#4fa838', 5) + pen.fill('M28 -19Q25 -1 4 0.5Q18 -6 20 -18Z', '#35802a') +
        pen.line('M-22 -13Q-18 -8 -12 -6', '#9bd64f', 4));
    },
    right: function (pen) { // a paper lantern
      return pen.move('translate(340 400) scale(1.04)', pen.line('M-16 -12L-20 0M16 -12L20 0', INK, 8) + pen.line('M0 -84V-92', INK, 6) +
        pen.fill('M-20 -76Q-34 -46 -20 -14H20Q34 -46 20 -76Z', '#ff9a2e', 5) + pen.fill('M17 -72Q29 -46 17 -17H6Q18 -46 8 -72Z', '#e8701c') +
        pen.fill('M0 -62Q15 -42 0 -28Q-15 -42 0 -62Z', '#fff3b8') + pen.line('M-17 -64Q-24 -46 -18 -28', '#ffe0a8', 4) +
        pen.fill('M-23 -84H23V-74H-23Z', '#ff5d9e', 4.5) + pen.fill('M-23 -18H23V-8H-23Z', '#ff5d9e', 4.5));
    },
    trim: function (pen) { // folded banana leaves and marigolds
      var leaves = [];
      var i;
      for (i = 1; i < 8; i += 1) { leaves.push(onLip((i + 0.5) / 9, 1)); }
      return scatter(pen, leaves, pen.fill('M-20 -5H20L0 21Z', '#4fa838', 4)) +
        scatter(pen, [2, 4, 5, 7].map(function (n) { return onLip(n / 9, -1); }), pen.dot(0, 0, 10, '#ff9a2e', 4) + pen.dot(0, 0, 4, '#ffd43b'));
    },
    behind: function (pen) { // a lotus opens behind the head
      return scatter(pen, [[0, -62, 1, -62], [0, -62, 1, 62], [0, -62, 1.05, -34], [0, -62, 1.05, 34]], pen.fill('M0 6Q-24 -30 0 -68Q24 -30 0 6Z', '#ff7db0', 5) + pen.line('M0 -56Q-7 -44 -8 -34', '#ffd0e2', 4));
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
