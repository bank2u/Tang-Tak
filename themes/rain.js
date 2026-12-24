/* The rainy season. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var onLip = Themes.onLip;

  Themes.add('rain', {
    colors: { wall: '#b4bdee', inside: '#3a4073', insideShine: '#5b629c', lip: '#ffd43b', lipShine: '#fff3b8', grip: '#ff6b5e', button: '#a5e887' },
    jokes: [
      'Free refill from the sky.',
      'I am dressed for this.',
      'My umbrella is a leaf.',
      'The frog says hello.',
      'Rain check? I checked. Rain.',
      'Lovely weather for ducks.',
      'Puddles are free. Jump in.',
      'Wet socks? I have none.',
      'Laundry can wait. So can I.',
      'The sky has a leak too.'
    ],
    sky: function (pen, tint) { // one wide cloud, and its rain
      return pen.fill('M40 176A42 42 0 0 1 22 96A54 54 0 0 1 92 40A96 74 0 0 1 268 40A54 54 0 0 1 338 96A42 42 0 0 1 320 176Z', tint[0]) +
        pen.line('M22 206V228M22 268V290M338 206V228M338 268V290', tint[0], 10);
    },
    left: function (pen) { // a frog
      return pen.move('translate(24 399) scale(1.2)', pen.dot(-15, -53, 11, '#7ed957', 4.5) + pen.dot(15, -53, 11, '#7ed957', 4.5) +
        pen.fill('M-24 -1Q-31 -22 -26 -36Q-20 -54 0 -54Q20 -54 26 -36Q31 -22 24 -1Q0 3 -24 -1Z', '#7ed957', 4.5) +
        pen.fill('M21 -39Q28 -20 21.5 -3.5Q14 -1.5 6 -1.5Q22 -14 21 -39Z', '#4fb53a') + pen.oval(-1, -12, 13, 9, '#e3f9c4') +
        pen.dot(-15, -53, 5.5, INK) + pen.dot(15, -53, 5.5, INK) + pen.dot(-17, -55, 2, '#fff') + pen.dot(13, -55, 2, '#fff') +
        pen.line('M-14 -34Q0 -23 14 -34', INK, 4) + pen.oval(-18, 0, 11, 5, '#7ed957', 4) + pen.oval(18, 0, 11, 5, '#7ed957', 4));
    },
    right: function (pen) { // rubber boots
      var boot = pen.fill('M-14 -58H13V-24Q15 -17 25 -14Q34 -10 32 0H-14Z', '#ff6b5e', 4.5) + pen.fill('M4 -44H10.5V-23Q13 -15 23 -11.5Q29 -9 29.5 -5H18Q4 -12 4 -44Z', '#d8433f') +
        pen.fill('M-17 -66H16V-54H-17Z', '#fff', 4.5) + pen.fill('M-16 -3H34V5H-16Z', '#fff', 4) + pen.line('M-7 -44V-26', '#ffc4bc', 4);
      return scatter(pen, [[322, 390, 1.05], [338, 398, 1.05]], boot);
    },
    trim: function (pen) { // rain runs off the lip
      return [0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86].map(function (t, i) {
        var at = onLip(t, i % 2 ? 9 : 4);
        return pen.drop(at[0], at[1], i % 2 ? 0.85 : 0.65);
      }).join('');
    },
    behind: function (pen) { // a lotus leaf for an umbrella
      return pen.line('M-50 -10Q-57 -60 -36 -100', INK, 11) + pen.line('M-50 -10Q-57 -60 -36 -100', '#4fb53a', 4.5) +
        pen.move('translate(9 -2) rotate(-6 -38 -92)', pen.fill('M-86 -88Q-78 -126 -38 -128Q2 -126 8 -90Q-2 -98 -12 -90Q-24 -100 -38 -91Q-52 -100 -64 -90Q-76 -98 -86 -88Z', '#6fd04e', 5) +
        pen.line('M-39 -122V-97M-46 -120Q-62 -112 -65 -98M-32 -120Q-16 -112 -13 -98', '#3f9a35', 3.5));
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
