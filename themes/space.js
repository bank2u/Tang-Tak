/* Space, a special for any month. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var onLip = Themes.onLip;
  var patch = Themes.patch;

  Themes.add('space', {
    colors: { wall: '#dbe3f3', inside: '#2a1f5c', insideShine: '#4d3f8f', lip: '#ff9a5c', lipShine: '#ffd9c2', grip: '#8be05a', button: '#ffe27a' },
    jokes: [
      'One small splash for a duck.',
      'In space no one hears a quack.',
      'Houston, we have a bucket.',
      'No gravity. Water still falls.',
      'The moon has no fees.',
      'My rocket runs on noodles.',
      'Aliens asked for my hat.',
      'Payday is only light days away.',
      'I came in peace. And a bucket.',
      'Zero gravity. Same round duck.'
    ],
    sky: function (pen, tint) { // a planet with a ring
      return pen.dot(180, 190, 160, tint[0]) + pen.fill('M-14 176A194 44 0 0 0 374 176A194 44 0 0 0 -14 176ZM18 176A162 28 0 0 1 342 176A162 28 0 0 1 18 176Z', tint[1]);
    },
    left: function (pen) { // the moon and a rocket
      return patch(pen, '#eceff7', '#c3cade') + pen.move('translate(20 392)', pen.fill('M-14 -36Q-32 -24 -29 2L-10 -8ZM14 -36Q32 -24 29 2L10 -8Z', '#ff4f64', 5) + pen.fill('M-9 -14H9L12 0H-12Z', '#7c86a6', 4.5) +
        pen.fill('M0 -98Q24 -74 21 -40Q20 -22 14 -11H-14Q-20 -22 -21 -40Q-24 -74 0 -98Z', '#fff', 5) + pen.fill('M8 -84Q21 -66 18.5 -40Q17.5 -24 12.5 -13.5H4Q16 -46 8 -84Z', '#c9d3e8') +
        pen.fill('M0 -98Q14 -84 19 -66Q0 -58 -19 -66Q-14 -84 0 -98Z', '#ff4f64', 5) + pen.dot(0, -42, 9.5, '#5cc8ff', 4.5) + pen.line('M-4 -44Q-3 -47 0 -47', '#fff', 3));
    },
    right: function (pen) { // somebody who lives there
      return pen.move('translate(342 396)', pen.line('M-10 -58Q-12 -72 -20 -76M10 -58Q12 -72 20 -76', INK, 5) + pen.dot(-21, -79, 6.5, '#ff7db0', 4) + pen.dot(21, -79, 6.5, '#ff7db0', 4) +
        pen.fill('M-23 0Q-32 -60 0 -62Q32 -60 23 0Q14 6 8 -1Q0 6 -8 -1Q-14 6 -23 0Z', '#8be05a', 5) + pen.fill('M14 -55Q27 -42 20.5 -1Q15 2 10 -3Q22 -26 14 -55Z', '#57b035') +
        pen.dot(0, -38, 13, '#fff', 4.5) + pen.dot(-2, -37, 6.5, INK) + pen.dot(-4, -40, 2.2, '#fff') + pen.line('M-9 -17Q0 -10 9 -17', INK, 4));
    },
    trim: function (pen) { // lamps along the lip
      return scatter(pen, [0.12, 0.23, 0.34, 0.45, 0.55, 0.66, 0.77, 0.88].map(function (t) { return onLip(t); }), pen.dot(0, 0, 7, '#fff7c4', 3.5));
    },
    behind: function (pen) { // the glass helmet
      return pen.dot(0, -62, 61, '#d6f1ff', 5) + pen.line('M-50 -76Q-46 -96 -31 -106', '#fff', 6);
    },
    face: function (pen) { // the ring of the helmet
      return pen.line('M-47 -14Q0 8 47 -14', INK, 14) + pen.line('M-47 -14Q0 8 47 -14', '#ff9a5c', 6);
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
