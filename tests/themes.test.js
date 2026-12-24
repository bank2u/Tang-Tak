// Rules every theme must follow. Run: node --test tests/themes.test.js
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const test = require('node:test');
const Themes = require('../themes.js');
const Bucket = require('../bucket.js');
const JOKES = require('../jokes.js');

const names = Object.keys(Themes.NAMES);
for (const name of names) { require(`../themes/${name}.js`); }
const PARTS = ['sky', 'left', 'right', 'trim', 'behind', 'face'];
const COLORS = ['wall', 'inside', 'insideShine', 'lip', 'lipShine', 'grip', 'button'];
const INK = '#14264a';
const WATER = '#2f63ee';

// WCAG contrast between two '#rrggbb' colours.
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
// How far apart two colours are, hue included: two oranges are close, green and yellow are not.
const distance = (a, b) => Math.hypot(...[1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)));
const draw = (theme, mood) => { // steady mode is drawn in the phases fresh and middle
  const steady = mood === 'steady';
  const state = { theme, phase: steady ? 'middle' : mood, steady, left: 0.5, text: '15' };
  return Bucket.back(state) + Bucket.duck(state) + Bucket.front(state);
};

test('the calendar only names months and themes that exist', () => {
  for (const [month, list] of Object.entries(Themes.CALENDAR)) {
    assert.match(month, /^(0[1-9]|1[0-2])$/);
    assert.ok(list.length, month);
    for (const name of list) { assert.ok(name === 'plain' || names.includes(name), `${month}: ${name}`); }
  }
  for (const name of names) {
    assert.match(name, /^[a-z0-9]+$/, 'the preview link needs a simple name');
    assert.notStrictEqual(name, 'plain');
    assert.notStrictEqual(name, 'auto');
  }
});

test('one cycle keeps one theme, and a month with several uses them all', () => {
  const real = Themes.CALENDAR['08'];
  Themes.CALENDAR['08'] = ['plain', names[0], names[1]];
  try {
    const picks = Array.from({ length: 30 }, (_, i) => Themes.pickName(`${2026 + i}-08`));
    assert.deepStrictEqual(picks, Array.from({ length: 30 }, (_, i) => Themes.pickName(`${2026 + i}-08`)));
    assert.strictEqual(new Set(picks).size, 3);
  } finally {
    if (real) { Themes.CALENDAR['08'] = real; } else { delete Themes.CALENDAR['08']; }
  }
});

test('a name that was removed falls back to the plain app', () => {
  assert.deepStrictEqual(Themes.forCycle('2027-06', 'gone'), { name: 'plain', art: null, bonus: '', cheer: '', jokes: [] });
});

for (const name of names) {
  const theme = Themes.LIST[name];

  test(`${name}: has all colours, some art and nothing unknown`, () => {
    assert.deepStrictEqual(Object.keys(theme.colors).sort(), COLORS.slice().sort());
    for (const color of Object.values(theme.colors)) { assert.match(color, /^#[0-9a-f]{6}$/); }
    assert.ok(theme.behind || theme.face, 'the duck needs a costume');
    assert.ok(distance(theme.colors.lip, theme.colors.button) >= 60, 'the close button melts into the lip');
    for (const key of Object.keys(theme)) { assert.ok(['colors', 'jokes', ...PARTS].includes(key), key); }
  });

  test(`${name}: words on the form are readable, and the water shows on the wall`, () => {
    assert.ok(contrast(theme.colors.lip, INK) >= 4.5, 'lip ' + contrast(theme.colors.lip, INK));
    assert.ok(contrast(theme.colors.button, INK) >= 4.5, 'button ' + contrast(theme.colors.button, INK));
    assert.ok(contrast(theme.colors.wall, WATER) >= 1.5, 'wall ' + contrast(theme.colors.wall, WATER));
  });

  test(`${name}: light to draw, with no pictures, links or endless motion`, () => {
    for (const phase of Object.keys(JOKES)) {
      const count = (art) => (art.match(/<(?!\/)/g) || []).length;
      assert.ok(count(draw(theme, phase)) - count(draw(null, phase)) <= 80, phase);
      assert.doesNotMatch(draw(theme, phase), /<image|<animate|<style|url\((?!#)|href|undefined|NaN/);
    }
  });
}

test('themes keep the sky quiet: page tints only, no outlines', () => {
  const pen = {};
  const used = [];
  const note = (color, width) => { used.push(color); assert.ok(!width, 'an outline in the sky'); return ''; };
  Object.assign(pen, { fill: (d, c, w) => note(c, w), dot: (x, y, r, c, w) => note(c, w), oval: (x, y, a, b, c, w) => note(c, w), line: (d, c) => note(c), cloud: (x, y, s, c) => note(c), drop: () => note('drop'), move: (t, art) => art });
  for (const name of names) {
    used.length = 0;
    if (Themes.LIST[name].sky) { Themes.LIST[name].sky(pen, ['light', 'dark']); }
    assert.deepStrictEqual(used.filter((c) => c !== 'light' && c !== 'dark'), [], name);
  }
});

test('jokes: 8 or more per theme, 34 characters or fewer, none told twice', () => {
  const all = Object.values(JOKES).flat().concat(Themes.BONUS.jokes);
  for (const name of names) {
    assert.ok(Themes.LIST[name].jokes.length >= 8, name);
    all.push(...Themes.LIST[name].jokes);
  }
  assert.deepStrictEqual(all.filter((joke) => joke.length > 34), []);
  assert.deepStrictEqual(all.filter((joke, i) => all.indexOf(joke) !== i), []);
});

test('every theme has a file, a Thai name and nothing extra in the folder', () => {
  const files = fs.readdirSync(path.join(__dirname, '../themes')).sort();
  assert.deepStrictEqual(files, names.map((name) => name + '.js').sort());
  assert.deepStrictEqual(Object.keys(Themes.LIST).sort(), names.slice().sort());
  for (const name of names) { assert.match(Themes.NAMES[name], /[\u0e00-\u0e7f]/); }
});

test('the whole app stays under 200 KB, as PRODUCT.md promises', () => {
  const files = ['index.html', 'style.css', 'sw.js', 'manifest.webmanifest', 'holidays.js', 'payday.js', 'jokes.js', 'themes.js', 'letters.js', 'bucket.js', 'app.js', 'icons/icon-192.png', ...names.map((name) => `themes/${name}.js`)];
  const total = files.reduce((sum, file) => sum + fs.statSync(path.join(__dirname, '..', file)).size, 0);
  assert.ok(total <= 200 * 1024, total + ' bytes');
});

test('small to load: themes.js and each theme stay under 3 KB compressed', () => {
  for (const file of ['themes.js', ...names.map((name) => `themes/${name}.js`)]) {
    const size = zlib.gzipSync(fs.readFileSync(path.join(__dirname, '..', file))).length;
    assert.ok(size <= 3072, `${file}: ${size} bytes`);
  }
});
