/*
 * Seasonal themes: a costume for the duck, the bucket and the sky. ES5, no DOM.
 * How to add, remove or schedule one: .claude/skills/theme/SKILL.md
 *
 * This file has the calendar and the shapes that themes share. Each theme is a file of
 * its own, themes/<name>.js, and the app loads only the one for the running pay cycle.
 * The page colour, the water and the number carry the countdown, so a theme never
 * touches them. The parts of a theme:
 *   colors       the bucket and the money form, see BLUE in bucket.js for the default
 *   jokes        lines for the speech bubble, told together with the usual ones
 *   sky(pen, tint)     replaces the two clouds with one big quiet shape behind everything,
 *                      in tint colours only and the same on both sides (the scene is 360x420)
 *   left(pen, tint)    stands on the ground at the left
 *   right(pen, tint)   the same at the right, about as big; hidden when almost broke, the sad duck is there
 *   trim(pen)          decorates the bucket's lip; the number is drawn on top of it
 *   behind(pen)  behind the duck's body (its feet are at 0,0, the top of its head at 0,-90)
 *   face(pen)    on the duck's body, under the eyes and bill
 * pen has the helpers from bucket.js: fill, line, dot, oval, move, drop, cloud.
 * tint is the page colour one step lighter [0] and one step darker [1], for each phase.
 */
var Themes = (function () {
  'use strict';

  var LIVE = true; // false hides every theme and the bonus; preview.html still shows them

  // Every theme: its file name in themes/, and the Thai name for preview.html.
  var NAMES = {
    newyear: 'ปีใหม่',
    lunar: 'ตรุษจีน',
    summer: 'หน้าร้อน',
    songkran: 'สงกรานต์',
    rain: 'หน้าฝน',
    krathong: 'ลอยกระทง',
    christmas: 'คริสต์มาส',
    space: 'อวกาศ',
    pirate: 'โจรสลัด'
  };

  // What each pay cycle wears, by the month of its payday: '04' is 26 Mar to 25 Apr.
  // With several names one is picked, and it stays for the whole cycle.
  // 'plain', or a month that is not here, is the app without a theme.
  var CALENDAR = {
    '01': ['newyear'],
    '02': ['lunar'],
    '03': ['summer'],
    '04': ['songkran'],
    '05': ['summer'],
    '06': ['rain'],
    '07': ['rain', 'space', 'pirate'],
    '08': ['rain', 'space', 'pirate'],
    '09': ['rain', 'space', 'pirate'],
    '10': ['rain'],
    '11': ['krathong'],
    '12': ['christmas']
  };

  // A ribbon under YAY and a big cheer on payday, and some jokes during the cycle.
  // Works on top of any theme. Not everybody gets a bonus, so the jokes promise nothing.
  var BONUS = {
    months: ['12', '01'],
    word: 'BONUS',
    cheer: 'รวยไม่ไหวแล้ว', // 'too rich to handle', in place of 'It's payday!'
    jokes: [
      'Bonus? I heard bonus.',
      'Can ducks get a bonus?',
      'A bonus is just extra water.',
      'Save some bonus for the duck.',
      'Bonus or not, nice hat.'
    ]
  };

  var INK = '#14264a';

  /* ---- Shapes the themes share ---- */

  // The same art at each [x, y, scale, turn].
  function scatter(pen, places, art) {
    return places.map(function (p) {
      return pen.move('translate(' + p[0] + ' ' + p[1] + ') rotate(' + (p[3] || 0) + ') scale(' + (p[2] || 1) + ')', art);
    }).join('');
  }

  function round(n) { return Math.round(n * 10) / 10; }
  function point(x, y, radius, turn) { // turn in circles, 0 is up
    return round(x + radius * Math.sin(turn * 2 * Math.PI)) + ' ' + round(y - radius * Math.cos(turn * 2 * Math.PI));
  }
  // count parts around a point, joined into one path. part(turn) returns path text.
  function around(count, part) {
    var path = '';
    var i;
    for (i = 0; i < count; i += 1) { path += part(i / count); }
    return path;
  }
  // Beams of light behind the bucket. They end in a round tip, and stop above the ground.
  function beams(pen, color, count) {
    return pen.fill(around(count, function (t) {
      var long = t < 0.12 || t > 0.88 ? 190 : Math.round(t * count) % 2 ? 200 : 236; // the top ones stay under the bubble
      if (Math.abs(t - 0.5) < 0.12) { return ''; }
      return 'M180 200L' + point(180, 200, long, t - 0.011) + 'Q' + point(180, 200, long + 20, t) + ' ' + point(180, 200, long, t + 0.011) + 'Z';
    }), color);
  }

  // The middle of the bucket's lip, for a trim that follows it. t runs from 0 (left) to 1.
  var LIP = 'M35 119A146 32 0 0 0 325 119';
  function onLip(t, down) {
    return [round(180 - 146 * Math.cos(t * Math.PI)), round(118 + (down || 0) + 32 * Math.sin(t * Math.PI))];
  }

  // A patch of ground under the bucket: snow or sand.
  function patch(pen, color, shade) {
    return pen.fill('M-12 398Q-14 380 14 380Q40 364 82 374Q180 362 284 374Q322 364 346 380Q374 380 372 398Q352 414 180 414Q8 414 -12 398Z', color, 5) +
      pen.fill('M44 398Q180 382 316 398Q290 408 180 408Q70 408 44 398Z', shade);
  }

  // Filled by the files in themes/. The app loads only the one it needs.
  var LIST = {};
  function add(name, theme) { LIST[name] = theme; }
  function isMissing(name) { return NAMES.hasOwnProperty(name) && !LIST.hasOwnProperty(name); }

  // The same cycle always gives the same pick, so a theme lasts the whole cycle
  // on every phone, nothing is stored, and a removed theme leaves nothing behind.
  function pickName(cycle) {
    var names = CALENDAR[cycle.slice(5)] || ['plain'];
    var parts = cycle.split('-');
    var seed = parts[0] * 12 + +parts[1];
    return names[Math.floor((seed * 2654435761 % 4294967296) / 4294967296 * names.length)];
  }

  // cycle: 'YYYY-MM' of the payday. ask: from the preview only, a name or 'auto'.
  function nameFor(cycle, ask) {
    return ask && ask !== 'auto' ? ask : LIVE || ask ? pickName(cycle) : 'plain';
  }

  // Until the file of the theme is here, this is the plain app.
  function forCycle(cycle, ask) {
    var name = nameFor(cycle, ask);
    var art = LIST.hasOwnProperty(name) ? LIST[name] : null;
    var hasBonus = (LIVE || !!ask) && BONUS.months.indexOf(cycle.slice(5)) !== -1;
    return {
      name: art ? name : 'plain',
      art: art,
      bonus: hasBonus ? BONUS.word : '',
      cheer: hasBonus ? BONUS.cheer : '',
      jokes: (art ? art.jokes : []).concat(hasBonus ? BONUS.jokes : [])
    };
  }

  return {
    NAMES: NAMES, LIST: LIST, CALENDAR: CALENDAR, BONUS: BONUS,
    add: add, isMissing: isMissing, pickName: pickName, nameFor: nameFor, forCycle: forCycle,
    INK: INK, LIP: LIP, scatter: scatter, around: around, point: point, beams: beams, onLip: onLip, patch: patch
  };
}());
if (typeof module !== 'undefined') { module.exports = Themes; }
