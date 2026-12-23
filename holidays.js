/*
 * Thai bank holidays, nationwide, by year. Format: 'MM-DD'.
 *
 * UPDATE THIS FILE every year (the Bank of Thailand usually publishes the next
 * year's list in August) and whenever a special holiday is announced:
 * https://www.bot.or.th/en/financial-institutions-holiday.html
 *
 * - Include substitution days. Weekends do not need to be listed.
 * - Leave out holidays that apply to one region or one bank only.
 * - A year that is missing here is checked for weekends only, and the app
 *   tells the user so. Never add a year with a partial list.
 */
var BANK_HOLIDAYS = {
  // 20 days, including the special holidays on 2 Jan and 16 Dec.
  2026: [
    '01-01', '01-02', '03-03', '04-06', '04-13', '04-14', '04-15', '05-01',
    '05-04', '06-01', '06-03', '07-28', '07-29', '08-12', '10-13', '10-23',
    '12-07', '12-10', '12-16', '12-31'
  ],
  // 18 days, Bank of Thailand Notification 37/2569.
  2027: [
    '01-01', '02-22', '04-06', '04-13', '04-14', '04-15', '05-03', '05-04',
    '05-20', '06-03', '07-19', '07-28', '08-12', '10-13', '10-25', '12-06',
    '12-10', '12-31'
  ]
};
if (typeof module !== 'undefined') { module.exports = BANK_HOLIDAYS; }
