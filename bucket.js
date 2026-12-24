/*
 * Draws the bucket and the duck as SVG text. ES5, no DOM.
 *
 * The scene is 360x420 and has four layers, so the duck can sit between the
 * back and the front of the bucket and move without anything being redrawn:
 *   back(state)   clouds, shadow, handle, the opening
 *   rain(state)   on payday, coins that fall into the bucket behind the duck
 *   duck(state)   the duck, which carries the mood
 *   front(state)  the wall with the water line, the number, the lip, the leak
 * state.steady, in the phases fresh and middle, swaps the duck for the calm one.
 * state.bonus, on payday, is the word on the ribbon under YAY.
 * state.theme (see themes.js) may add to the sky and the duck and repaint the bucket.
 */
var Bucket = (function () {
  'use strict';

  var INK = '#14264a';
  var BODY = 'M34 112C38 200 48 300 62 362Q68 388 98 392Q180 402 262 392Q292 388 298 362C312 300 322 200 326 112';
  var FULL = 158;   // water line when the cycle starts
  var EMPTY = 378;  // water line at the bottom

  // Digits drawn as shapes, so every phone shows the same big number and
  // nothing has to download. Outlines come from Lilita One (see README).
  // Each entry is [width, path]; every glyph is 200 units high.
  var GLYPHS = {
    '0': [162, 'M81 203Q45 203 23 177Q0 150 0 100Q0 50 23 24Q46 -2 82 -2Q117 -2 140 24Q162 50 162 101Q162 152 139 178Q117 203 81 203ZM81 53Q70 53 62 65Q55 78 55 100Q55 123 62 135Q69 147 81 147Q92 147 100 135Q107 123 107 100Q107 77 99 65Q92 53 81 53Z'],
    '1': [97, 'M97 195Q97 200 68 200Q39 200 39 195V55L9 55Q0 55 0 28Q0 18 2 10Q4 1 8 1H86Q91 1 94 3Q97 5 97 8Z'],
    '2': [128, 'M111 200H17Q7 200 3 181Q1 170 1 165Q1 159 2 158Q66 92 66 68Q66 60 62 56Q58 52 49 52Q40 52 31 56Q22 59 17 63Q6 50 1 35Q0 30 0 26Q0 22 1 18Q4 11 23 4Q42 -2 63 -2Q126 -2 126 54Q126 79 109 105Q92 131 69 150L127 147Q128 162 128 174Q128 185 124 192Q119 200 111 200Z'],
    '3': [133, 'M0 181Q0 173 4 163Q8 153 12 147Q15 141 16 141Q32 151 51 151Q62 151 69 146Q76 142 76 134Q76 125 70 123Q63 121 49 120H39Q36 120 33 112Q30 103 30 95Q30 82 38 82L46 81Q53 81 62 77Q70 73 70 66Q70 54 49 54Q33 54 18 60Q5 37 5 24Q5 11 23 5Q42 -2 69 -2Q96 -2 112 9Q127 21 127 40Q127 75 97 93Q133 108 133 143Q133 170 114 186Q95 203 59 203Q37 203 18 196Q0 190 0 181Z'],
    '4': [156, 'M153 115Q156 115 156 136Q156 158 153 158L134 158V194Q134 197 122 199Q111 200 102 200L90 199Q76 198 76 194V159H19Q12 152 6 140Q0 128 0 123Q0 117 2 114L64 4Q65 2 82 1Q98 -1 116 -1Q134 -1 134 1L134 115ZM84 115V56L51 115Z'],
    '5': [122, 'M109 1Q114 1 114 24Q114 32 113 42Q112 52 108 52H53L53 73H62Q92 73 107 90Q122 108 122 137Q122 166 102 184Q81 203 49 203Q17 203 2 194Q0 190 0 182Q0 174 2 160Q5 146 9 146Q9 146 10 147Q30 155 41 155Q52 155 59 149Q66 143 66 134Q66 112 41 112L17 112Q14 112 11 109Q8 106 8 102V13Q8 1 17 1Z'],
    '6': [142, 'M112 55Q100 49 85 49Q59 49 55 83Q70 79 86 79Q115 79 129 94Q142 109 142 135Q142 166 123 184Q104 203 71 203Q38 203 19 179Q0 155 0 110Q0 59 23 28Q47 -2 84 -2Q127 -2 127 15Q127 28 119 42Q116 48 112 55ZM93 135Q93 126 88 121Q82 115 71 115Q60 115 55 119Q54 123 54 127Q54 132 55 139Q56 145 61 152Q66 158 73 158Q93 158 93 135Z'],
    '7': [131, 'M82 196Q81 201 52 201Q23 201 20 198Q19 197 19 196L66 57H9Q0 57 0 29Q0 20 2 11Q4 2 8 2L108 2Q119 2 126 15Q130 21 131 27Z'],
    '8': [145, 'M145 140Q145 168 125 185Q105 203 72 203Q38 203 19 186Q0 169 0 142Q0 114 28 93Q8 76 8 53Q8 29 27 14Q45 -2 74 -2Q103 -2 120 13Q137 27 137 49Q137 71 119 88Q130 97 138 110Q145 124 145 140ZM56 137Q56 146 61 151Q66 156 74 156Q81 156 86 151Q90 146 90 137Q90 122 71 112Q56 121 56 137ZM87 57Q87 51 83 46Q78 42 73 42Q58 42 58 56Q58 69 77 80Q87 69 87 57Z'],
    '9': [139, 'M23 150Q45 155 55 155Q66 155 75 148Q84 141 85 127Q71 131 62 131Q32 131 16 114Q0 97 0 67Q0 36 19 17Q37 -2 70 -2Q102 -2 121 21Q139 44 139 88Q139 143 120 173Q100 203 61 203Q13 203 13 187Q13 178 16 164Q19 150 23 150ZM86 86Q86 67 82 58Q78 49 69 49Q60 49 55 55Q50 61 50 70Q50 79 56 85Q62 90 71 90Q80 90 86 86Z'],
    'Y': [183, 'M116 10Q120 0 153 0Q161 0 172 1Q184 3 183 4L124 123V193Q124 197 108 199Q100 201 92 201Q85 201 77 200Q61 198 61 193V125L0 5Q-1 3 12 2Q25 0 33 0Q68 0 72 10L93 68Z'],
    'A': [178, 'M144 201Q119 201 117 193L108 156H62L54 191Q52 200 27 200Q13 200 7 198Q0 197 0 196L50 3Q50 1 89 1Q128 1 128 3L178 196Q178 198 164 199Q151 201 144 201ZM69 120H99L86 61H85Z']
  };

  /* ---- Small drawing helpers ---- */

  function fill(d, color, width) {
    return '<path d="' + d + '" fill="' + color + '"' +
      (width ? ' stroke="' + INK + '" stroke-width="' + width + '"' : '') + '/>';
  }
  // dash is optional. Ends are round, so '0 14' makes a row of beads.
  function line(d, color, width, dash) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '"' +
      (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function dot(x, y, r, color, width) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"' +
      (width ? ' stroke="' + INK + '" stroke-width="' + width + '"' : '') + '/>';
  }
  function oval(x, y, rx, ry, color, width) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '"' +
      (width ? ' stroke="' + INK + '" stroke-width="' + width + '"' : '') + '/>';
  }
  function move(transform, art) { return '<g transform="' + transform + '">' + art + '</g>'; }
  function clip(id, d, art) {
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + art + '</g>';
  }
  // A shape with an outline, and shade along its lower right edge.
  function solid(id, d, color, shade, dx, dy) {
    return fill(d, shade) + clip(id, d, move('translate(' + dx + ' ' + dy + ')', fill(d, color))) + line(d, INK, 5);
  }
  function drop(x, y, size, turn) {
    return move('translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + size + ')',
      fill('M0 -14C8 -3 10 2 10 6A10 10 0 0 1 -10 6C-10 2 -8 -3 0 -14Z', '#5cc8ff', 4) + line('M-4 6Q-4 9 -1 10.5', '#fff', 2.5));
  }
  // A flat coin: rim, face, and a square stamp so it cannot look like a ball.
  function coin(x, y, r, turn) {
    return move('translate(' + x + ' ' + y + ') rotate(' + turn + ')',
      oval(0, 0, r, r * 0.86, '#ffb21a', 4.5) + oval(0, 0, r * 0.68, r * 0.56, '#ffdc4a') +
      line('M0 ' + -r * 0.26 + 'V' + r * 0.26, '#d98a00', 5) +
      line('M' + -r * 0.78 + ' ' + -r * 0.2 + 'Q' + -r * 0.62 + ' ' + -r * 0.56 + ' ' + -r * 0.24 + ' ' + -r * 0.68, '#fff', 3));
  }
  function cloud(x, y, size, color) {
    return move('translate(' + x + ' ' + y + ') scale(' + size + ')',
      fill('M-40 12a14 14 0 0 1 4 -27a22 22 0 0 1 41 -6a17 17 0 0 1 27 14a11 11 0 0 1 0 19z', color));
  }

  // What a theme may draw with, and the one place that asks it to.
  var PEN = { fill: fill, line: line, dot: dot, oval: oval, move: move, drop: drop, cloud: cloud };
  function dress(theme, part, tint) { return theme && theme[part] ? theme[part](PEN, tint) : ''; }

  // The bucket's own paint, used when there is no theme.
  var BLUE = { wall: '#5f97ff', inside: '#1b3585', insideShine: '#3352ad', lip: '#ff4f64', lipShine: '#ffb3bd', grip: '#ffd43b' };
  function paint(state) { return state.theme ? state.theme.colors : BLUE; }

  // A folded ribbon with a word from Letters.outline, for payday.
  function ribbon(word, x, y, turn, size) {
    var scale = 72 / word.width;
    return move('translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + size + ')',
      fill('M-36 -10L-61 -13L-53 3L-61 19L-36 22ZM36 -10L61 -13L53 3L61 19L36 22Z', '#d42f4b', 4.5) +
      fill('M-45 14L-36 23V12ZM45 14L36 23V12Z', '#8f1f38', 4) +
      fill('M-46 -18Q0 -25 46 -18V16Q0 9 -46 16Z', '#ff4f64', 4.5) +
      line('M-40 -13.5Q0 -19.5 40 -13.5M-40 10.5Q0 4.5 40 10.5', '#ffd43b', 2) +
      move('translate(-36 ' + 65 * scale + ') scale(' + scale + ')', line(word.path, INK, 6 / scale) + fill(word.path, '#fff')));
  }

  /* ---- Back ---- */

  var SKY = {
    fresh: ['#c3e9fc', '#5cb0de'],
    middle: ['#ffe68a', '#e5b214'],
    low: ['#f58f35', '#d9701f'],
    payday: ['#93e4b3', '#3fb26d']
  };

  function back(state) {
    var phase = state.phase;
    var low = phase === 'low';
    var color = paint(state);
    var art = (dress(state.theme, 'sky', SKY[phase]) || cloud(48, 62, 1, SKY[phase][0]) + cloud(326, 34, 0.85, SKY[phase][0])) +
      oval(180, 396, 142, 14, SKY[phase][1]) + dress(state.theme, 'left', SKY[phase]) +
      (low ? '' : dress(state.theme, 'right', SKY[phase])); // the sad duck stands at the right
    if (low) {
      art += fill('M196 402C188 388 232 382 268 388C306 380 362 390 350 405C342 418 232 420 196 402Z', '#5cc8ff', 5) +
        line('M222 405q20 5 40 1', '#fff', 4);
    }
    var handle = low ? 'M36 104C22 40 110 6 204 22C258 32 292 52 304 62' : 'M36 104C46 0 314 0 324 104';
    art += line(handle, INK, 15) + line(handle, '#e6eefa', 5.5) +
      move(low ? 'rotate(5 170 17)' : 'translate(0 9)',
        '<rect x="130" y="6" width="96" height="25" rx="12.5" fill="' + color.grip + '" stroke="' + INK + '" stroke-width="5"/>' +
        line('M146 14h46', '#fff', 4));
    art += oval(180, 112, 146, 28, color.inside, 6) + line('M62 104Q110 90 180 90', color.insideShine, 5);
    if (phase === 'payday') {
      art += oval(180, 114, 138, 24, '#e79a10') + coin(92, 96, 23, -14) + coin(236, 90, 23, 10) + coin(276, 98, 23, 24) + coin(196, 92, 23, -20);
    }
    if (phase === 'fresh') {
      art += clip('pool', 'M36 60H324V112A144 27 0 0 1 36 112Z',
        fill('M30 112C46 90 74 104 96 96C120 86 140 102 166 94C192 86 210 102 236 94C262 86 296 92 330 112V150H30Z', '#5cc8ff', 5) +
        line('M250 106q16 -7 30 0M66 110q12 -6 22 -1', '#fff', 4));
    }
    return art;
  }

  /* ---- Falling coins ----
   * Each one is a small picture of its own, so a phone only has to move it.
   * They are out of sight until style.css drops them, and end behind the wall.
   */

  // [x in the scene, seconds to wait]. Few and big: each one is seen.
  var RAIN = [[212, 0], [274, 0.16], [134, 0.32], [240, 0.5], [184, 0.7]];

  function rain(state) {
    if (state.phase !== 'payday') { return ''; }
    return RAIN.map(function (c) {
      return '<svg class="coin" viewBox="-33 -29 66 58" style="left:' + (c[0] - 33) / 3.6 + '%;animation-delay:' + c[1] + 's" focusable="false">' + coin(0, 0, 29, -14) + '</svg>';
    }).join('');
  }

  /* ---- Duck ----
   * Drawn from the front, centred on x=0 and standing on y=0. Its hat is a
   * tiny bucket, and it has a different job in each phase.
   */

  var YELLOW = '#ffdd3d';
  var SHADE = '#f9b820';

  function duckBody(theme) {
    return dress(theme, 'behind') + fill('M34 -14C50 -10 60 -22 61 -36C50 -38 40 -32 34 -24Z', SHADE, 5) + // tail
      solid('d1', 'M0 -90C32 -90 48 -70 48 -47C48 -38 52 -31 53 -20C55 0 34 6 0 6C-34 6 -55 0 -53 -20C-52 -31 -48 -38 -48 -47C-48 -70 -32 -90 0 -90Z', YELLOW, SHADE, -4, -5) +
      oval(-37, -36, 8, 5.5, '#ff9a76') + oval(37, -36, 8, 5.5, '#ff9a76') + dress(theme, 'face');
  }
  function tuft() {
    return line('M0 -89C-3 -101 -14 -102 -17 -95M0 -89C2 -106 14 -108 18 -99', INK, 5);
  }
  function eye(x, r, lookX, lookY) {
    return oval(x, -48, r, r * 1.2, INK) + dot(x + lookX, -48 + lookY, r * 0.42, '#fff') +
      dot(x - lookX * 0.9, -48 - lookY * 0.9, r * 0.2, '#fff');
  }
  // A soft, wide bill. The open one shows a tongue.
  function bill(open) {
    return move('translate(0 -8) scale(.8)', (open ? fill('M-14 -38C-14 -14 14 -14 14 -38Z', '#8c1636', 4.5) + fill('M-8 -25Q0 -32 8 -25Q0 -19 -8 -25Z', '#ff7d92') : '') +
      fill('M-19 -39C-20 -49 -9 -53 0 -50C9 -53 20 -49 19 -39C17 -32 7 -33 0 -35C-7 -33 -17 -32 -19 -39Z', '#ff8130', 4.5) +
      line('M-10 -45q3 -2 6 -1', '#ffc08f', 3));
  }
  // The one wing. side is 1 for right, -1 for left; turn lifts the tip (degrees).
  function wing(side, x, y, turn) {
    return move('translate(' + side * x + ' ' + y + ') scale(' + side + ' 1) rotate(' + -turn + ')',
      fill('M-4 -8C6 -15 27 -13 35 -1C31 12 10 15 -3 9C-10 5 -10 -4 -4 -8Z', '#ffe98a', 4.5));
  }
  function wings(x, y, turn) { return wing(-1, x, y, turn) + wing(1, x, y, turn); }

  var RIVETS = dot(-34, 0, 7, '#ffd43b', 5) + dot(34, 0, 7, '#ffd43b', 5);
  function wire(d, thick, thin) { return line(d, INK, thick || 9) + line(d, '#fff', thin || 3.5); }

  // The tiny bucket upside down, worn as a hat. The opening is at y=0.
  // strapped: the wire is under the chin, drawn by the duck itself.
  function hat(strapped) {
    return (strapped ? '' : wire('M-34 -2C-50 -70 50 -70 34 -2')) +
      fill('M-28 0L-21 -34Q0 -40 21 -34L28 0Z', '#ff4f64', 6) + fill('M12 -34L19 -33L25 -3H16Z', '#dc3350') +
      line('M-15 -27L-18 -12', '#ffb3bd', 5) +
      '<rect x="-36" y="-7" width="72" height="14" rx="7" fill="#fff" stroke="' + INK + '" stroke-width="6"/>' + RIVETS;
  }
  // The same bucket the right way up, with something in it.
  function smallBucket(inside) {
    return oval(0, 0, 33, 10, '#8f1f38', 5) + inside +
      fill('M-32 3L-25 46Q0 54 25 46L32 3Q0 16 -32 3Z', '#ff4f64', 5) + fill('M14 12L29 7L22 44L11 47Z', '#dc3350') +
      fill('M-36 -2A36 11 0 0 0 36 -2L34 10A36 12 0 0 1 -34 10Z', '#fff', 5) +
      wire('M-33 6C-24 35 24 35 33 6') + move('translate(0 4)', RIVETS);
  }

  var DUCKS = {
    // Floats with a cold drink and winks.
    fresh: function (theme) {
      return move('translate(122 138) scale(1.08)',
        wing(-1, 47, -34, 42) + duckBody(theme) + eye(-28, 9, -2.5, -3.5) + line('M19 -45q9 -11 18 0', INK, 5.5) + bill() +
        move('translate(-10 -84) rotate(-12) scale(.72)', hat()) +
        move('translate(68 -38) rotate(8) scale(.95)',
          line('M4 -20L-3 -40L-15 -44', INK, 9) + line('M4 -20L-3 -40L-15 -44', '#fff', 3.5) +
          fill('M-15 -22H17L12 20H-10Z', '#ff9f43', 5) + fill('M-12 -19H14L13 -11H-11Z', '#fff1c9') +
          line('M12 -22L20 -42', INK, 4) + fill('M0 -38Q18 -62 40 -38Q20 -44 0 -38Z', '#ff5d8f', 4.5)) +
        wing(1, 45, -27, 14));
    },
    // The hat has slipped, the eyes are half shut. It watches the water go.
    middle: function (theme) {
      return move('translate(118 146) scale(1.16)',
        duckBody(theme) + fill('M-38 -47Q-29 -52 -19 -51C-17 -36 -36 -34 -38 -47Z', INK) + fill('M38 -47Q29 -52 19 -51C17 -36 36 -34 38 -47Z', INK) +
        line('M-40 -46Q-29 -53 -18 -52M40 -46Q29 -53 18 -52', INK, 4.5) + dot(-26, -43, 2.6, '#fff') + dot(30, -43, 2.6, '#fff') +
        line('M-35 -63q7 -5 13 -4M35 -63q-7 -5 -13 -4', INK, 4) + bill() +
        move('translate(12 -78) rotate(13) scale(.72)', hat()));
    },
    // Little money, long way to go: the hat is a helmet, its wire a chin strap. It holds on.
    steady: function (theme) {
      return move('translate(118 146) scale(1.16)',
        duckBody(theme) + wire('M-23 -80C-48 -66 -58 -20 0 -18C58 -20 48 -66 23 -80', 6.5, 2.5) +
        eye(-28, 9, 2.5, -3.5) + eye(28, 9, 2.5, -3.5) + line('M-35 -63.5L-23 -64M35 -63.5L23 -64', INK, 4) +
        line('M-8 -30Q0 -24 8 -30', INK, 4) + bill() +
        move('translate(0 -81) scale(.78)', hat(true)));
    },
    // The hat is off and has a real job: it stands under the leak.
    low: function (theme) {
      return move('translate(321 392) scale(.77)',
        fill('M-22 4C-34 6 -34 14 -22 14H-8V2ZM22 4C34 6 34 14 22 14H8V2Z', '#ff8130', 4.5) +
        duckBody(theme) + tuft() + eye(-27, 9.5, -2.5, -4) + eye(27, 9.5, -2.5, -4) +
        line('M-37 -68L-23 -73M37 -68L23 -73', INK, 4.5) + bill() + drop(41, -31, 0.6) + drop(47, -78, 0.6, 26) +
        wing(-1, 42, -10, 162) + wing(1, 42, -10, 162)) +
        move('translate(256 355) scale(.84)', smallBucket(
          oval(0, 2, 27, 7, '#5cc8ff') + fill('M-7 -19L-9 0Q0 7 9 0L11 -19Z', '#5cc8ff') +
          line('M-10 -13L-11 0M13 -13L11 0', INK, 6) + line('M2 -18L1 -6', '#fff', 4.8)) +
          drop(-25, -14, 0.55, -30) + drop(25, -15, 0.55, 30));
    },
    // The hat is full of money and the wings are up.
    payday: function (theme) {
      return move('translate(116 124) scale(.94)',
        wings(48, -36, 42) + duckBody(theme) + line('M-38 -45q10 -13 20 0M18 -45q10 -13 20 0', INK, 5.5) + bill(true) +
        move('translate(0 -114) scale(.62)', smallBucket(coin(-14, -4, 15, -20) + coin(14, -4, 15, 16) + coin(0, -9, 15, 4))));
    }
  };

  /* ---- Front ---- */

  function waterY(share) { return EMPTY - share * (EMPTY - FULL); }

  function water(state) {
    var y = waterY(state.left);
    var top = 'M20 ' + y + 'q20 -11 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0';
    var art = fill(top + 'V410H20Z', '#2f63ee') + move('translate(-14 15)', fill(top + 'V410H20Z', '#2553d9')) + line(top, '#a9d8ff', 5);
    return art;
  }

  // Gold on gold: it reads as coins, and stays quiet behind YAY.
  function money() {
    var rims = '';
    var row, x;
    for (row = 0; row < 9; row += 1) {
      for (x = 10 + (row % 2) * 24; x < 350; x += 48) { rims += 'M' + x + ' ' + (134 + row * 34) + 'a21 18 0 1 0 42 0a21 18 0 1 0 -42 0Z'; }
    }
    return fill('M20 100H340V410H20Z', '#ffc52e') + fill(rims, '#ffd257');
  }

  function number(text, low, middle) {
    var gap = 14;
    var width = -gap;
    var i, g, scale, height, x;
    for (i = 0; i < text.length; i += 1) { width += GLYPHS[text.charAt(i)][0] + gap; }
    scale = Math.min(0.8, (text === 'YAY' ? 226 : 204) / width); // leaves a clear strip of bucket at each side
    height = 200 * scale;
    x = (low ? 166 : 180) - width * scale / 2;
    var y = middle - height / 2;
    var outline = '';
    var face = '';
    for (i = 0; i < text.length; i += 1) {
      g = GLYPHS[text.charAt(i)];
      outline += move('translate(' + x + ' ' + y + ') scale(' + scale + ')',
        '<path d="' + g[1] + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="' + 17 / scale + '"/>');
      face += move('translate(' + x + ' ' + y + ') scale(' + scale + ')',
        fill(g[1], '#c3d6ff') + clip('n' + i, g[1], move('translate(-9 -8)', fill(g[1], '#fff'))));
      x += (g[0] + gap) * scale;
    }
    return outline + face;
  }

  function front(state) {
    var phase = state.phase;
    var low = phase === 'low';
    var party = phase === 'payday';
    var color = paint(state);
    var trim = dress(state.theme, 'trim');
    if (trim) { trim = '<g class="trim">' + trim + '</g>'; }
    var art = '';
    if (party) {
      art += coin(66, 114, 21, -20) + coin(102, 122, 21, 12) + coin(292, 104, 23, 20) + coin(260, 95, 23, -8) +
        coin(140, 122, 21, 24) + coin(226, 106, 23, -16) + coin(184, 110, 23, 6);
    }
    if (phase === 'fresh') {
      art += fill('M46 122C58 104 84 118 104 110C130 100 150 118 176 110C200 102 226 116 250 109C280 102 300 112 314 122V140H46Z', '#5cc8ff', 5) +
        line('M112 121q14 -6 26 0M206 121q14 -6 26 0', '#fff', 4);
    }
    // the wall: a lighter empty part, the water, shade and shine
    art += clip('wall', BODY + 'A146 28 0 0 1 34 112Z', fill('M20 100H340V410H20Z', color.wall) + (party ? money() : water(state)) +
      '<path d="M340 100V410H236C276 340 296 220 300 100Z" fill="#14264a" opacity=".16"/>' +
      '<path d="M54 146C58 230 66 300 80 366L98 372C84 300 76 230 74 150Z" fill="#fff" opacity=".38"/>') + line(BODY, INK, 6);
    // the lip
    art += fill('M32 108A148 31 0 0 0 328 108L326 129A148 34 0 0 1 34 129Z', color.lip, 6) +
      line('M52 132Q92 147 150 151', color.lipShine, 5.5) + trim + dot(36, 112, 12, color.grip, 5) + dot(324, 112, 12, color.grip, 5);
    if (phase === 'fresh') {
      art += fill('M282 124C304 118 316 122 314 136C314 156 306 160 306 178C305 192 291 192 291 178C291 164 285 160 284 150C282 140 276 130 282 124Z', '#5cc8ff', 5) +
        line('M291 136q-2 8 0 14', '#fff', 4);
    }
    if (phase === 'middle' || state.steady) {
      art += move('translate(118 121) scale(1.16)', wings(40, 0, -78));
    }
    art += party && state.bonus ? number(state.text, low, 238) + ribbon(state.bonus, 180, 336, -3, 1.5) : number(state.text, low, 266);
    if (low) {
      art += line('M304 140L286 166L302 188L282 212L291 236', INK, 5.5) + line('M302 188L313 193M286 166L277 163', INK, 4.5) +
        move('translate(293 180) rotate(-32)', '<rect x="-29" y="-11" width="58" height="22" rx="11" fill="#ffc9a0" stroke="' + INK + '" stroke-width="4.5"/>' +
          '<rect x="-10" y="-11" width="20" height="22" fill="#ffe6d2" stroke="' + INK + '" stroke-width="3.5"/>' +
          dot(-19, -3, 1.8, INK) + dot(-19, 4, 1.8, INK) + dot(19, -3, 1.8, INK) + dot(19, 4, 1.8, INK)) +
        fill('M286 232C298 230 301 244 296 262C288 292 270 312 267 346H247C250 310 266 288 273 260C275 246 276 236 286 232Z', '#5cc8ff', 5) +
        line('M287 250C283 284 262 306 258 338', '#fff', 4);
    }
    return art;
  }

  // Head only, for the app icon.
  function face() {
    return duckBody() + eye(-28, 9, -2.5, -3.5) + eye(28, 9, -2.5, -3.5) + bill() +
      move('translate(-10 -84) rotate(-12) scale(.72)', hat());
  }

  return {
    face: face,
    back: back,
    rain: rain,
    duck: function (state) { return DUCKS[state.steady ? 'steady' : state.phase](state.theme); },
    front: front
  };
}());
if (typeof module !== 'undefined') { module.exports = Bucket; }
