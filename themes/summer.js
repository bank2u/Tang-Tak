/* Summer. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
  var scatter = Themes.scatter;
  var around = Themes.around;
  var point = Themes.point;
  var beams = Themes.beams;
  var patch = Themes.patch;
  var LIP = Themes.LIP;

  Themes.add('summer', {
    colors: { wall: '#38c9b4', inside: '#0e5a5c', insideShine: '#23807f', lip: '#ff8f5a', lipShine: '#ffd3bd', grip: '#ffd43b', button: '#ffd43b' },
    jokes: [
      'Too hot to spend.',
      'Any bucket can be a pool.',
      'Sunscreen on. Wallet off.',
      'Free fan: flap your wings.',
      'Ice cream is an investment.',
      'I am not melting. You are.',
      'Shade is free. Stay there.',
      'The mall has cold air. Danger.',
      'Hot day. Cool duck.',
      'Snorkel ready. Bucket ready.'
    ],
    sky: function (pen, tint) { // a hot sky, the sun, and a small palm tree
      var star = 'M' + around(24, function (t) { return (t ? 'L' : '') + point(0, 0, Math.round(t * 24) % 2 ? 28 : 38, t); }) + 'Z';
      var leaf = pen.fill('M0 0Q10 -30 40 -24Q56 -20 58 -2L46 -7L43 3L31 -7L25 3L15 -4Z', '#2fa36b', 4.5) + pen.line('M9 -9Q20 -19 40 -16', '#8be3b0', 3.5);
      return beams(pen, tint[0], 16) +
        pen.move('translate(342 34) scale(.92)', pen.fill(star, '#ff9a2e', 4.5) + pen.dot(0, 0, 22, '#ffe04a', 4.5) +
          pen.fill('M9 -17Q19 -10 18 3Q15 15 2 18Q16 4 9 -17Z', '#ffc21f') + pen.line('M-12 -5Q-10 -12 -4 -13', '#fff', 4.5)) +
        pen.cloud(12, 54, 0.62, '#fff') +
        pen.fill('M-6 394Q12 340 10 282L23 280Q30 340 18 394Z', '#d79a58', 5) + pen.line('M11 304L23 301M10 326L24 323M6 349L23 346M1 372L20 369', '#8a5426', 4) +
        scatter(pen, [[16, 280, 0.72, 60], [16, 280, 0.58, 172], [16, 280, 0.86, 14], [16, 280, 0.6, -148], [16, 280, 0.88, -44], [16, 280, 0.66, -106]], leaf) +
        scatter(pen, [[9, 287], [23, 288]], pen.dot(0, 0, 7.5, '#8a5426', 4) + pen.line('M-2 -2V-2.1', '#d79a58', 3));
    },
    left: function (pen) { // sand and a beach ball
      return patch(pen, '#ffe6ad', '#eec579') +
        pen.move('translate(34 382) rotate(-18)', pen.dot(0, 0, 24, '#fff', 5) +
          pen.fill('M0 -24Q-24 -20 -22 6Q-10 -2 0 -24ZM0 -24Q22 -16 21 8Q8 0 0 -24ZM-13 18Q0 6 13 18Q0 27 -13 18Z', '#ff5d8f', 3.5) +
          pen.dot(0, -21, 4, '#ffd43b', 3));
    },
    right: function (pen) { // an ice lolly stuck in the sand
      return pen.move('translate(343 392) rotate(9)', pen.fill('M-5 -34H5V4H-5Z', '#f0c98d', 4.5) +
          pen.fill('M-20 -34V-74Q-20 -96 0 -96Q20 -96 20 -74V-34Q20 -28 14 -28H-14Q-20 -28 -20 -34Z', '#ff5d8f', 5) +
          pen.fill('M-17.5 -54Q-8 -46 0 -54T17.5 -54V-34Q17.5 -30.5 14 -30.500H-14Q-17.5 -30.5 -17.5 -34Z', '#ffd43b') +
          pen.fill('M8 -91Q17.5 -87 17.5 -74V-34Q17.5 -31 14 -30.500H9Z', '#d93a7d') + pen.line('M-10 -74Q-10 -83 -4 -86M-10 -64V-63', '#fff', 4.5)) +
        pen.fill('M322 398Q326 386 340 389Q354 384 362 398Z', '#ffe6ad', 4.5);
    },
    trim: function (pen) { // the lip is a swim ring
      return pen.line(LIP, '#fff', 15, '24 44');
    },
    face: function (pen) { // snorkel, from the bill
      var tube = 'M-13 -37Q-34 -20 -47 -36Q-54 -48 -52 -66L-48 -108';
      return pen.line(tube, INK, 17) + pen.line(tube, '#ff5d8f', 8) + pen.line('M-49 -96L-48 -108', '#fff', 9) + pen.line('M-54 -50Q-55 -58 -54 -66', '#ffc0d3', 2.5);
    }
  });
}(typeof module === 'undefined' ? window.Themes : require('../themes.js')));
