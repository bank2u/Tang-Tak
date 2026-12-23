/*
 * Seasonal themes: a costume for the duck, the bucket and the sky. ES5, no DOM.
 * How to add, remove or schedule one: .claude/skills/theme/SKILL.md
 *
 * A theme is one entry in LIST. The page colour, the water and the number carry
 * the countdown, so a theme never touches them.
 *   label        the name in preview.html, in Thai
 *   colors       the bucket and the money form, see BLUE in bucket.js for the default
 *   jokes        lines for the speech bubble, told together with the usual ones
 *   sky(pen)     replaces the two clouds, behind the bucket (the scene is 360x420)
 *   behind(pen)  behind the duck's body (its feet are at 0,0, the top of its head at 0,-90)
 *   face(pen)    on the duck's body, under the eyes and bill
 * pen has the helpers from bucket.js: fill, line, dot, oval, move, drop, cloud.
 */
var Themes = (function () {
  'use strict';

  var LIVE = true; // false hides every theme and the bonus; preview.html still shows them

  // What each pay cycle wears, by the month of its payday: '04' is 26 Mar to 25 Apr.
  // With several names one is picked, and it stays for the whole cycle.
  // 'plain', or a month that is not here, is the app without a theme.
  var CALENDAR = {
    '01': ['newyear'],
    '02': ['lunar'],
    '03': ['summer'],
    '04': ['songkran'],
    '05': ['summer'],
    '12': ['christmas']
  };

  // A flag on the handle during the cycle and a big ribbon on payday.
  // Works on top of any theme. Not everybody gets a bonus, so the jokes promise nothing.
  var BONUS = {
    months: ['12', '01'],
    word: 'BONUS',
    jokes: [
      'Bonus? I heard bonus.',
      'Can ducks get a bonus?',
      'A bonus is just extra water.',
      'Save some bonus for the duck.',
      'Bonus or not, nice hat.'
    ]
  };

  var INK = '#14264a';

  // The same art at each [x, y, scale].
  function scatter(pen, places, art) {
    return places.map(function (p) {
      return pen.move('translate(' + p[0] + ' ' + p[1] + ') scale(' + (p[2] || 1) + ')', art);
    }).join('');
  }

  var LIST = {
    newyear: {
      label: 'ปีใหม่',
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
      sky: function (pen) { // fireworks; the right corner is for the bonus flag
        var burst = 'M0 -7V-18M0 7V18M-7 0H-18M7 0H18M-5 -5L-12 -12M5 5L12 12M-5 5L-12 12M5 -5L12 -12';
        return scatter(pen, [[20, 32, 1.1]], pen.line(burst, '#fff', 4)) +
          scatter(pen, [[18, 214, 0.8], [344, 176, 1]], pen.line(burst, '#ff5d8f', 4.5)) +
          scatter(pen, [[8, 92], [346, 236], [14, 290], [348, 274]], pen.dot(0, 0, 4, '#fff'));
      },
      behind: function (pen) { // stars on springs
        var wires = 'M-22 -82Q-30 -100 -46 -106M22 -82Q30 -100 46 -106';
        var star = 'M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z';
        return pen.line(wires, INK, 5) + scatter(pen, [[-50, -108], [50, -108]], pen.fill(star, '#ffd43b', 4));
      }
    },

    lunar: {
      label: 'ตรุษจีน',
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
      sky: function (pen) { // lanterns
        var lantern = pen.line('M0 -42V-20M0 20V36', INK, 3.5) + pen.line('M0 24V38', '#ffb21a', 6) +
          pen.oval(0, 0, 22, 18, '#ff4f64', 4.5) + pen.line('M-8 -16Q-14 0 -8 16M8 -16Q14 0 8 16', '#b3202f', 3) +
          pen.fill('M-9 -21H9V-15H-9ZM-9 15H9V21H-9Z', '#ffd43b', 3.5);
        return scatter(pen, [[14, 44], [340, 44]], lantern);
      },
      behind: function (pen) { // a red envelope tucked behind the head
        return pen.move('translate(-46 -88) rotate(-20)', pen.fill('M-13 -20H13V22H-13Z', '#ff4f64', 5) +
          pen.line('M-12 -10Q0 0 12 -10', INK, 3.5) + pen.dot(0, 2, 5.5, '#ffd43b', 3));
      }
    },

    summer: {
      label: 'หน้าร้อน',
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
      sky: function (pen) { // sun
        return pen.line('M334 -3V-9M334 55V61M305 26H299M363 26H369M313 5L309 1M355 47L359 51M313 47L309 51M355 5L359 1', '#fff', 5) +
          pen.dot(334, 26, 20, '#ffe04a', 4.5) + pen.line('M322 21Q325 14 331 12', '#fff', 4.5) + pen.cloud(20, 52, 0.7, '#fff');
      },
      face: function (pen) { // snorkel, from the bill
        var tube = 'M-13 -37Q-34 -20 -47 -36Q-54 -48 -52 -66L-48 -108';
        return pen.line(tube, INK, 16) + pen.line(tube, '#ff5d8f', 7) + pen.line('M-49 -97L-48 -108', '#fff', 8);
      }
    },

    songkran: {
      label: 'สงกรานต์',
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
      sky: function (pen) { // flags and splashes
        function flags(color, places) { return scatter(pen, places, pen.fill('M-12 0H12L0 24Z', color, 3.5)); }
        return pen.line('M-10 10Q20 32 66 48M370 10Q340 32 290 50', INK, 3) +
          flags('#ff4f64', [[4, 20], [324, 33]]) + flags('#fff', [[34, 34]]) + flags('#2553d9', [[354, 20]]) +
          pen.drop(8, 84, 0.9) + pen.drop(350, 80, 0.9) + pen.drop(346, 190, 0.9);
      },
      face: function (pen) { // white powder on the cheeks and forehead
        return pen.line('M-44 -39L-32 -43M-43 -30L-29 -34M44 -39L32 -43M43 -30L29 -34M-5 -66L6 -69', '#fff', 5.5);
      },
      behind: function (pen) { // a white flower
        return pen.move('translate(-42 -84)', scatter(pen, [[0, -9], [9, -3], [5, 8], [-5, 8], [-9, -3]], pen.dot(0, 0, 7.5, '#fff', 4)) +
          pen.dot(0, 0, 6, '#ffb21a'));
      }
    },

    christmas: {
      label: 'คริสต์มาส',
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
      sky: function (pen) { // snow; the right corner is for the bonus flag
        return scatter(pen, [[8, 82, 1.2], [32, 34, 0.8], [354, 90, 0.8], [342, 200, 1.2], [16, 220, 0.8], [14, 330, 1.2], [348, 262, 0.8]],
          pen.line('M0 -9V9M-8 -4.5L8 4.5M8 -4.5L-8 4.5', '#fff', 3.5));
      },
      behind: function (pen) { // antlers
        var antlers = 'M-26 -80C-34 -98 -44 -104 -56 -106M-38 -96L-40 -112M26 -80C34 -98 44 -104 56 -106M38 -96L40 -112';
        return pen.line(antlers, INK, 12) + pen.line(antlers, '#a8683a', 5);
      }
    }
  };

  // The same cycle always gives the same pick, so a theme lasts the whole cycle
  // on every phone, nothing is stored, and a removed theme leaves nothing behind.
  function pickName(cycle) {
    var names = CALENDAR[cycle.slice(5)] || ['plain'];
    var parts = cycle.split('-');
    var seed = parts[0] * 12 + +parts[1];
    return names[Math.floor((seed * 2654435761 % 4294967296) / 4294967296 * names.length)];
  }

  // cycle: 'YYYY-MM' of the payday. ask: from the preview only, a name or 'auto'.
  function forCycle(cycle, ask) {
    var isOn = LIVE || !!ask;
    var name = !isOn ? 'plain' : ask && ask !== 'auto' ? ask : pickName(cycle);
    var art = LIST.hasOwnProperty(name) ? LIST[name] : null;
    var hasBonus = isOn && BONUS.months.indexOf(cycle.slice(5)) !== -1;
    return {
      name: art ? name : 'plain',
      art: art,
      bonus: hasBonus ? BONUS.word : '',
      jokes: (art ? art.jokes : []).concat(hasBonus ? BONUS.jokes : [])
    };
  }

  return { LIST: LIST, CALENDAR: CALENDAR, BONUS: BONUS, pickName: pickName, forCycle: forCycle };
}());
if (typeof module !== 'undefined') { module.exports = Themes; }
