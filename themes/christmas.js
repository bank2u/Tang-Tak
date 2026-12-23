/* Christmas. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var around = Themes.around;
  var point = Themes.point;
  var onLip = Themes.onLip;
  var patch = Themes.patch;

  Themes.add('christmas', {
    colors: { wall: '#3fb56f', inside: '#0f4a35', insideShine: '#246b4f', lip: '#ff4f64', lipShine: '#ffb3bd', grip: '#ffd43b', button: '#ffd43b' },
    jokes: [
      'I am a reindeer. Do not ask.',
      'Dear Santa: one full bucket.',
      'Wrap the bucket. It is a gift.',
      'I was a very good duck.',
      'Snow in Thailand? Only here.',
      'Jingle coins, jingle coins.',
      'Secret Santa has a budget.',
      'My nose is a bill. Still cute.',
      'Gift idea: water.',
      'The hat stays on. Antlers too.'
    ],
    sky: function (pen, tint) { // pine trees and snow; the top right corner is for the bonus ribbon
      var tree = pen.fill('M0 -212L19 -164H10L27 -112H15L36 -52H6V0H-6V-52H-36L-15 -112H-27L-10 -164H-19Z', tint[1]) +
        pen.fill('M0 -212L10 -186L4 -190L0 -183L-5 -190L-10 -186Z', '#fff') + pen.line('M-24 -114L-14 -109L-5 -113L5 -109L14 -113L24 -114M-32 -54L-20 -49L-10 -53L0 -49L10 -53L20 -49L32 -54M-16 -165L-7 -161L0 -164L7 -161L16 -165', '#fff', 5);
      var arms = pen.line(around(6, function (t) {
        return 'M0 0L' + point(0, 0, 14, t) + 'M' + point(0, 0, 13, t - 0.05) + 'L' + point(0, 0, 8, t) + 'L' + point(0, 0, 13, t + 0.05);
      }), '#fff', 3.2);
      return pen.dot(180, 200, 164, tint[0]) + scatter(pen, [[42, 390, 1.12], [322, 390, 1.12], [10, 390, 0.82], [352, 390, 0.88]], tree) +
        scatter(pen, [[10, 60, 1.25, 10], [350, 124, 1.1, -8], [2, 172, 0.8], [362, 176, 0.7, 14]], arms) +
        pen.line('M44 26V26.1M-6 112V112.1M26 138V138.1M334 84V84.1M340 158V158.1', '#fff', 8);
    },
    left: function (pen) { // snow and presents
      function gift(x, y, wide, high, color, shade, bow) {
        var mid = wide / 2;
        return pen.move('translate(' + x + ' ' + y + ')', pen.fill('M3 0H' + (wide - 3) + 'V' + high + 'H3Z', color, 5) +
          pen.fill('M' + (wide - 11) + ' 2H' + (wide - 5.5) + 'V' + (high - 2.5) + 'H' + (wide - 11) + 'Z', shade) +
          pen.fill('M' + (mid - 5) + ' 0H' + (mid + 5) + 'V' + high + 'H' + (mid - 5) + 'Z', bow, 3.5) + pen.fill('M-3 -11H' + (wide + 3) + 'V2H-3Z', color, 5) +
          pen.fill('M' + mid + ' -11Q' + (mid - 24) + ' -34 ' + (mid - 20) + ' -13ZM' + mid + ' -11Q' + (mid + 24) + ' -34 ' + (mid + 20) + ' -13Z', bow, 4));
      }
      return patch(pen, '#fff', '#c9def5') + gift(-10, 348, 48, 48, '#ff4f64', '#d42f4b', '#ffd43b') + gift(28, 376, 34, 28, '#7fd0ff', '#4aa6e0', '#fff');
    },
    right: function (pen) { // a snowman with a bucket hat
      return pen.line('M322 352L306 338M308 346L300 345', INK, 5) + pen.dot(344, 376, 26, '#fff', 5) + pen.fill('M354 354Q368 362 367.5 377Q366 396 348 399.5Q366 382 354 354Z', '#c9def5') +
        pen.dot(344, 336, 19, '#fff', 5) + pen.fill('M327 347Q344 358 361 347L363 355Q344 367 325 355ZM352 355H363L366 374L355 375Z', '#ff4f64', 4.5) +
        pen.line('M338 332V333M351 332V333M344 374V375M344 385V386', INK, 5.5) + pen.fill('M344 337L361 342L344 344Z', '#ff8130', 3.5) +
        pen.move('translate(342 320) rotate(6)', pen.fill('M-13 0L-10 -20H10L13 0Z', '#3fb56f', 4.5) + pen.fill('M-19 -4H19V3H-19Z', '#ffd43b', 4.5));
    },
    trim: function (pen) { // snow on the lip, and holly
      var drips = [11, 17, 10, 20, 12, 18, 11, 19, 12, 16];
      var snow = 'M29 104A152 31 0 0 0 331 104V114';
      drips.forEach(function (deep, i) {
        var from = onLip(1 - i / 10);
        var mid = onLip(1 - (i + 0.5) / 10, deep);
        var to = onLip(1 - (i + 1) / 10);
        snow += (i ? '' : 'L' + from.join(' ')) + 'Q' + mid.join(' ') + ' ' + to.join(' ');
      });
      var leaf = 'M0 0Q4 -7 11 -6Q13 -13 20 -11Q25 -15 33 -9Q27 -3 26 3Q19 4 16 8Q8 8 0 0Z';
      return pen.fill(snow + 'Z', '#fff', 5) + pen.line('M60 121Q90 134 130 138', '#c9def5', 4.5) +
        pen.move('translate(52 130)', scatter(pen, [[0, 0, 1.05, 12], [0, 0, 1.05, 128]], pen.fill(leaf, '#1f8f4f', 4) + pen.line('M5 -1L22 -3', '#7ddc9c', 2.5)) +
          pen.dot(-6, -3, 6, '#ff4f64', 3.5) + pen.dot(6, -5, 6, '#ff4f64', 3.5) + pen.dot(1, 5, 6, '#ff4f64', 3.5));
    },
    behind: function (pen) { // antlers
      var antlers = 'M-24 -80C-32 -100 -44 -106 -58 -110M-36 -98L-36 -118M-48 -106L-62 -98M24 -80C32 -100 44 -106 58 -110M36 -98L36 -118M48 -106L62 -98';
      return pen.line(antlers, INK, 13) + pen.line(antlers, '#b9764a', 6) + pen.line('M-29 -90Q-34 -99 -42 -103M29 -90Q34 -99 42 -103', '#e0a578', 2);
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
