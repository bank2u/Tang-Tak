// Date and money rules. Run: node --test tests/payday.test.js
const test = require('node:test');
const assert = require('node:assert');
const P = require('../payday.js');
const HOLIDAYS = require('../holidays.js');

const day = (s) => { const [y, m, d] = s.split('-').map(Number); return P.toDay(y, m - 1, d); };
const at = (s) => P.status(day(s), HOLIDAYS);

test('days left and real payday', () => {
  const cases = [
    ['2026-12-23', 2, 'Fri 25 Dec', false],
    ['2026-12-24', 1, 'Fri 25 Dec', false],
    ['2026-12-25', 0, 'Fri 25 Dec', false],
    ['2026-12-26', 30, 'Mon 25 Jan', false],
    ['2027-04-20', 3, 'Fri 23 Apr', true],
    ['2027-10-20', 2, 'Fri 22 Oct', true],
    ['2027-10-22', 0, 'Fri 22 Oct', true],
    ['2027-10-23', 33, 'Thu 25 Nov', false],
    ['2027-12-25', 31, 'Tue 25 Jan', false]
  ];
  cases.forEach(([date, left, payday, moved]) => {
    const s = at(date);
    assert.deepStrictEqual([s.daysLeft, P.longDate(s.payday.day), s.payday.moved], [left, payday, moved], date);
  });
});

test('every payday in 2027', () => {
  const got = [];
  for (let d = day('2027-01-01'); d <= day('2027-12-31'); d++) {
    const s = P.status(d, HOLIDAYS);
    if (s.daysLeft === 0) { got.push(P.shortDate(d)); }
  }
  assert.deepStrictEqual(got, ['25 Jan', '25 Feb', '25 Mar', '23 Apr', '25 May', '25 Jun',
    '23 Jul', '25 Aug', '24 Sep', '22 Oct', '25 Nov', '24 Dec']);
});

test('a year with no holiday list is flagged and still skips weekends', () => {
  assert.strictEqual(at('2027-12-25').payday.checked, false);
  assert.strictEqual(P.longDate(at('2028-03-01').payday.day), 'Fri 24 Mar');
  assert.strictEqual(at('2027-10-20').payday.checked, true);
});

test('holiday lists are complete and well formed', () => {
  assert.strictEqual(HOLIDAYS[2027].length, 18);
  Object.keys(HOLIDAYS).forEach((y) => HOLIDAYS[y].forEach((md) => {
    const d = new Date(`${y}-${md}T00:00:00Z`);
    assert.strictEqual(d.toISOString().slice(5, 10), md);
    assert.ok(d.getUTCDay() % 6 !== 0, `${y}-${md} is a weekend`);
  }));
});

test('phases change at 66% and 33% of the cycle', () => {
  // 25 Dec 2026 to 25 Jan 2027 is 31 days: 21/31 = 67.7%, 20/31 = 64.5%,
  // 11/31 = 35.5%, 10/31 = 32.3%.
  const cases = { '2026-12-26': 'fresh', '2027-01-04': 'fresh', '2027-01-05': 'middle',
    '2027-01-14': 'middle', '2027-01-15': 'low', '2027-01-24': 'low', '2027-01-25': 'payday' };
  Object.keys(cases).forEach((d) => assert.strictEqual(at(d).phase, cases[d], d));
  assert.strictEqual(at('2026-10-01').cycleLength, 27); // 25 Sep to Thu 22 Oct 2026
});

test('the day changes at midnight in Thailand', () => {
  assert.strictEqual(P.thaiDay(Date.parse('2026-12-24T16:59:59Z')), day('2026-12-24'));
  assert.strictEqual(P.thaiDay(Date.parse('2026-12-24T17:00:00Z')), day('2026-12-25'));
  assert.strictEqual(P.msToThaiMidnight(Date.parse('2026-12-24T16:59:59Z')), 1000);
});

test('amounts', () => {
  const ok = { '0': 0, '1000': 100000, '1,000': 100000, ' 12,500.5 ': 1250050, '0.29': 29, '1.15': 115 };
  Object.keys(ok).forEach((t) => assert.strictEqual(P.parseAmount(t), ok[t], t));
  ['', ' ', 'abc', '-1', '1.234', '1e3', '1,00', '.', '5.', 'Infinity'].forEach((t) =>
    assert.strictEqual(P.parseAmount(t), null, t));
  assert.strictEqual(P.parseAmount('999,999.99'), 99999999);
  assert.strictEqual(P.parseAmount('000999999'), 99999900);
  ['1000000', '1,000,000', '1234567.89', '99999999999999'].forEach((t) => assert.strictEqual(P.parseAmount(t), Infinity, t));
  assert.strictEqual(P.average(100000, day('2026-12-23'), day('2026-12-25')), 500);
  assert.strictEqual(P.average(100000, day('2026-12-26'), day('2027-01-25')), 33);
  assert.strictEqual(P.formatBaht(1250050), '12,500.50');
  assert.strictEqual(P.formatBaht(123456700), '1,234,567');
});

test('jokes are short and never repeated', () => {
  const all = [].concat(...Object.values(require('../jokes.js')));
  assert.strictEqual(new Set(all).size, all.length);
  assert.deepStrictEqual(all.filter((joke) => joke.length > 34), []);
});
