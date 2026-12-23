/* Songkran. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var around = Themes.around;
  var point = Themes.point;
  var onLip = Themes.onLip;
  var LIP = Themes.LIP;

  Themes.add('songkran', {
    colors: { wall: '#ff93c4', inside: '#8c2a5c', insideShine: '#b04c7e', lip: '#b5e853', lipShine: '#e9fbc4', grip: '#ff4f64', button: '#ff9ccb' },
    jokes: [
      'Bucket ready. Aim well.',
      'This is my month.',
      'Powder first, budget later.',
      'Dry clothes? Never met them.',
      'Water in. Water out. Repeat.',
      'Splash now. Save the rest.',
      'Phone in a bag. Money too.',
      'I was born for this.',
      'Please refill the duck.',
      'Pour gently for grandma.'
    ],
    sky: function (pen, tint) { // a splash behind the bucket, flags and water drops
      var arms = [[-0.27, 205], [-0.2, 236], [-0.13, 190], [-0.07, 200], [0, 186], [0.07, 202], [0.13, 192], [0.2, 236], [0.27, 205], [0.34, 226], [-0.34, 226]];
      function flags(places) {
        return places.map(function (p) {
          return pen.move('translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')', pen.fill('M-12 0H12V34L0 25L-12 34Z', p[3], 4.5) +
            pen.fill('M4 3H9.500V28L4 24Z', p[4]) + pen.line('M-6 9H1M-6 16H1', '#fff', 3.5));
        }).join('');
      }
      return pen.dot(180, 200, 158, tint[0]) + pen.fill(arms.map(function (a, i) {
        var wide = i % 2 ? 0.034 : 0.024;
        return 'M' + point(180, 200, 120, a[0] - 0.05) + 'Q' + point(180, 200, 160, a[0] - 0.02) + ' ' + point(180, 200, a[1], a[0] - wide * 0.7) +
          'Q' + point(180, 200, a[1] + 26, a[0]) + ' ' + point(180, 200, a[1], a[0] + wide * 0.7) + 'Q' + point(180, 200, 160, a[0] + 0.02) + ' ' + point(180, 200, 120, a[0] + 0.05) + 'Z';
      }).join(''), tint[0]) +
        pen.line('M-24 4Q18 20 54 58M384 4Q342 20 303 58', INK, 4) +
        flags([[4, 14, 20, '#ff5d9e', '#d93a7d'], [32, 34, 36, '#2ec4b6', '#1b9a8f'], [356, 14, -20, '#ff9a2e', '#e07512'], [328, 34, -36, '#ff5d9e', '#d93a7d']]) +
        scatter(pen, [[352, 128, 1, 14], [340, 196, 1.3, 10], [356, 250, 0.9, 14]], pen.drop(0, 0, 1));
    },
    left: function (pen) { // a sand pagoda with paper flags
      return pen.line('M50 372L60 318', INK, 4) + pen.fill('M60 318L82 324L58 334Z', '#2ec4b6', 4) +
        pen.fill('M-16 404Q-16 382 0 378H48Q64 382 64 404Z', '#f6cd85', 5) + pen.fill('M-6 378Q-6 360 6 356H42Q54 360 54 378Z', '#f6cd85', 5) +
        pen.fill('M6 356Q6 330 24 324Q42 330 42 356Z', '#f6cd85', 5) + pen.fill('M17 327L24 288L31 327Z', '#f6cd85', 5) +
        pen.fill('M32 335Q38 344 37 353H30ZM42 359Q50 364 50 375H42ZM50 382Q60 388 60 401H48Z', '#dfa553') +
        pen.line('M-6 391H40M2 367H34M14 344H28', '#c98a3a', 4, '0 9') +
        pen.line('M24 290V262', INK, 4) + pen.fill('M24 262L46 269L24 279Z', '#ff5d9e', 4);
    },
    right: function (pen) { // a water gun
      return pen.move('translate(335 376) rotate(-24) scale(.86)', pen.line('M-24 2V-6', INK, 8) +
        pen.fill('M10 6L16 34Q17 39 22 38H30Q35 37 34 32L29 4Z', '#17a394', 5) + pen.line('M8 8Q6 20 17 20', INK, 4.5) +
        pen.fill('M-6 -12V-28Q-6 -36 2 -36H20Q28 -36 28 -28V-12Z', '#5cc8ff', 5) + pen.fill('M7 -40H15V-35H7Z', '#fff', 4) + pen.line('M1 -28V-21', '#fff', 4.5) +
        pen.fill('M-26 -12H30Q38 -12 38 -4V2Q38 9 30 9H-12L-18 4H-26Z', '#2ec4b6', 5) + pen.fill('M-37 -9H-26V2H-37Z', '#ff9a2e', 4.5) +
        pen.line('M-14 -4H8', '#fff', 4) + pen.dot(24, -2, 4, '#ffd43b', 3)) + pen.drop(301, 376, 0.6, 60);
    },
    trim: function (pen) { // a flower garland on the lip, with a tassel at the left pin
      var rose = pen.fill(around(8, function (t) { return (t ? 'Q' + point(0, 0, 17, t - 0.0625) + ' ' : 'M') + point(0, 0, 11, t); }) + 'Q' + point(0, 0, 17, 0.9375) + ' ' + point(0, 0, 11, 0) + 'Z', '#ff9a2e', 4) +
        pen.dot(0, 0, 6, '#ffd43b') + pen.line('M-3 0Q0 -4 3 0', '#e07512', 2.5);
      var bud = pen.fill('M0 -9Q8 2 5 9Q0 14 -5 9Q-8 2 0 -9Z', '#fff', 3.5);
      return pen.line(LIP, INK, 20, '0 13') + pen.line(LIP, '#fff', 13, '0 13') +
        scatter(pen, [onLip(0.17), onLip(0.38), onLip(0.62), onLip(0.83)], rose) +
        pen.line('M32 116Q18 124 18 140V176', INK, 17, '0 12') + pen.line('M32 116Q18 124 18 140V176', '#fff', 10, '0 12') +
        pen.line('M18 190L8 214M18 190V220M18 190L28 214', INK, 3.5) + scatter(pen, [[7, 220, 1, 20], [18, 228], [29, 220, 1, -20]], bud) +
        pen.move('translate(18 188) scale(.95)', rose);
    },
    behind: function (pen) { // a white flower
      return pen.move('translate(-43 -86)', pen.fill(around(5, function (t) {
        return 'M0 0Q' + point(0, 0, 24, t - 0.13) + ' ' + point(0, 0, 23, t) + 'Q' + point(0, 0, 24, t + 0.13) + ' 0 0Z';
      }), '#fff', 4) + pen.dot(0, 0, 6.5, '#ffb21a', 3));
    },
    face: function (pen) { // white powder on the cheeks and forehead
      return pen.line('M-44 -39L-32 -43M-43 -30L-29 -34M44 -39L32 -43M43 -30L29 -34M-5 -66L6 -69', '#fff', 5.5);
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
