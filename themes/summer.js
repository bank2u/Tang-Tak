/* Summer. The parts of a theme are explained in themes.js. */
(function (Themes) {
  'use strict';

  var INK = Themes.INK;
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
      return beams(pen, tint[0], 16);
    },
    left: function (pen) { // sand and a beach ball
      return patch(pen, '#ffe6ad', '#eec579') +
        pen.move('translate(30 374) rotate(-18) scale(1.3)', pen.dot(0, 0, 24, '#fff', 5) +
          pen.fill('M0 -24Q-24 -20 -22 6Q-10 -2 0 -24ZM0 -24Q22 -16 21 8Q8 0 0 -24ZM-13 18Q0 6 13 18Q0 27 -13 18Z', '#ff5d8f', 3.5) +
          pen.dot(0, -21, 4, '#ffd43b', 3));
    },
    right: function (pen) { // an ice lolly stuck in the sand
      return pen.move('translate(48 55.4) scale(0.86)', pen.move('translate(343 392) rotate(9)', pen.fill('M-5 -34H5V4H-5Z', '#f0c98d', 4.5) +
          pen.fill('M-20 -34V-74Q-20 -96 0 -96Q20 -96 20 -74V-34Q20 -28 14 -28H-14Q-20 -28 -20 -34Z', '#ff5d8f', 5) +
          pen.fill('M-17.5 -54Q-8 -46 0 -54T17.5 -54V-34Q17.5 -30.5 14 -30.500H-14Q-17.5 -30.5 -17.5 -34Z', '#ffd43b') +
          pen.fill('M8 -91Q17.5 -87 17.5 -74V-34Q17.5 -31 14 -30.500H9Z', '#d93a7d') + pen.line('M-10 -74Q-10 -83 -4 -86M-10 -64V-63', '#fff', 4.5)) +
        pen.fill('M322 398Q326 386 340 389Q354 384 362 398Z', '#ffe6ad', 4.5));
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
