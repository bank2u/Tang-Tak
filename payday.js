/*
 * Date and money rules. No DOM here, so tests can load it in Node.
 * A "day" is a whole number: days since 1 Jan 1970 in Thailand time (UTC+7).
 */
var Payday = (function () {
  'use strict';

  var DAY_MS = 86400000;
  var THAI_OFFSET_MS = 7 * 3600000;
  var PAY_DATE = 25;
  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // Month is 0-11 and may overflow: (2026, 12) is January 2027.
  function toDay(year, month, date) {
    return Math.round(Date.UTC(year, month, date) / DAY_MS);
  }

  function parts(day) {
    var d = new Date(day * DAY_MS);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
      date: d.getUTCDate(),
      weekday: d.getUTCDay()
    };
  }

  function thaiDay(ms) { return Math.floor((ms + THAI_OFFSET_MS) / DAY_MS); }

  function msToThaiMidnight(ms) {
    return (thaiDay(ms) + 1) * DAY_MS - THAI_OFFSET_MS - ms;
  }

  function isDayOff(day, holidays) {
    var p = parts(day);
    var list = holidays[p.year];
    if (p.weekday === 0 || p.weekday === 6) { return true; }
    return !!list && list.indexOf(pad(p.month + 1) + '-' + pad(p.date)) !== -1;
  }

  function paydayOf(year, month, holidays) {
    var nominal = toDay(year, month, PAY_DATE);
    var day = nominal;
    while (isDayOff(day, holidays)) { day -= 1; }
    var p = parts(nominal);
    return {
      day: day,
      moved: day !== nominal,
      checked: !!holidays[p.year],
      year: p.year,
      cycle: p.year + '-' + pad(p.month + 1)
    };
  }

  function status(today, holidays) {
    var p = parts(today);
    var month = p.month;
    var next = paydayOf(p.year, month, holidays);
    if (today > next.day) {
      month += 1;
      next = paydayOf(p.year, month, holidays);
    }
    var previous = paydayOf(p.year, month - 1, holidays);
    var daysLeft = next.day - today;
    var length = next.day - previous.day;
    var left = daysLeft / length;
    var phase = 'low';
    if (daysLeft === 0) {
      phase = 'payday';
    } else if (left > 0.66) {
      phase = 'fresh';
    } else if (left > 0.33) {
      phase = 'middle';
    }
    return {
      today: today,
      payday: next,
      daysLeft: daysLeft,
      cycleLength: length,
      left: left,
      phase: phase
    };
  }

  // Returns the amount in satang (whole number), null if it is not a number,
  // or Infinity if it has more than 6 digits before the point.
  function parseAmount(text) {
    var s = String(text).replace(/^\s+|\s+$/g, '');
    if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(s)) { return null; }
    var bits = s.replace(/,/g, '').split('.');
    if (bits[0].replace(/^0+/, '').length > 6) { return Infinity; }
    var satang = ((bits[1] || '') + '00').slice(0, 2);
    return parseInt(bits[0], 10) * 100 + parseInt(satang, 10);
  }

  // Whole baht per day. Counts the entry day, not payday.
  function average(satang, entryDay, payday) {
    return Math.floor(satang / (100 * (payday - entryDay)));
  }

  function formatBaht(satang) {
    var baht = String(Math.floor(satang / 100));
    var rest = satang % 100;
    baht = baht.replace(/\B(?=(\d{3})+$)/g, ',');
    return rest ? baht + '.' + pad(rest) : baht;
  }

  function shortDate(day) {
    var p = parts(day);
    return p.date + ' ' + MONTHS[p.month];
  }

  function longDate(day) {
    return WEEKDAYS[parts(day).weekday] + ' ' + shortDate(day);
  }

  return {
    toDay: toDay,
    thaiDay: thaiDay,
    msToThaiMidnight: msToThaiMidnight,
    status: status,
    parseAmount: parseAmount,
    average: average,
    formatBaht: formatBaht,
    shortDate: shortDate,
    longDate: longDate
  };
}());
if (typeof module !== 'undefined') { module.exports = Payday; }
