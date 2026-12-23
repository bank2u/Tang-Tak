// Draws themes in all four phases, and in steady mode, on one picture, to look at before shipping.
// Run from anywhere: node .claude/skills/theme/scripts/sheet.js out.png [theme ...]
// No names means every theme. Needs Playwright, like the browser tests.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '../../../..');
const Payday = require(path.join(ROOT, 'payday.js'));
const HOLIDAYS = require(path.join(ROOT, 'holidays.js'));
const Themes = require(path.join(ROOT, 'themes.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const [out, ...asked] = process.argv.slice(2);
if (!out) { console.error('Give the picture a file name: sheet.js out.png [theme ...]'); process.exit(1); }
const names = asked.length ? asked : Object.keys(Themes.NAMES);
const unknown = names.filter((n) => n !== 'plain' && !Themes.NAMES[n]);
if (unknown.length) { console.error('No such theme: ' + unknown.join(', ')); process.exit(1); }

// A month the theme is really worn in, so the bonus flag shows where it will show.
const monthOf = (name) => Object.keys(Themes.CALENDAR).find((m) => Themes.CALENDAR[m].includes(name)) || '06';
const iso = (day) => new Date(day * 86400000).toISOString().slice(0, 10);
const daysOf = (name) => {
  const payday = Payday.status(Payday.toDay(2027, monthOf(name) - 1, 10), HOLIDAYS);
  const end = payday.payday.day;
  return [end - payday.cycleLength + 2, end - Math.round(payday.cycleLength / 2), end - 5, end, end - payday.cycleLength + 2].map(iso);
};

(async () => {
  const server = http.createServer((req, res) => {
    const name = req.url.split('?')[0].replace(/\/$/, '/index.html');
    fs.readFile(path.join(ROOT, name), (err, data) => {
      res.writeHead(err ? 404 : 200, { 'content-type': TYPES[path.extname(name)] || 'text/plain' });
      res.end(data);
    });
  });
  await new Promise((done) => server.listen(0, done));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce', serviceWorkers: 'block' });

  const rows = await Promise.all(names.map(async (name) => {
    const shots = await Promise.all(daysOf(name).map(async (day, i) => {
      const page = await context.newPage();
      await page.goto(`${url}?today=${day}&theme=${name}`);
      await page.waitForSelector('#app:not([hidden])');
      if (i === 1 || i === 2) { await page.click('#add'); } // the form wears the theme too
      if (i === 4) { await page.click('#add'); await page.fill('#amount', '700'); await page.click('[type=submit]'); } // steady mode
      const image = (await page.screenshot()).toString('base64');
      await page.close();
      return `<img src="data:image/png;base64,${image}">`;
    }));
    return `<h2>${name} (payday month ${monthOf(name)})</h2><div>${shots.join('')}</div>`;
  }));

  const sheet = await browser.newPage({ viewport: { width: 1870, height: 800 } });
  await sheet.setContent('<style>body{margin:12px;font:16px sans-serif}h2{margin:8px 0}div{display:flex}img{width:360px;margin-right:10px}</style>' + rows.join(''));
  await sheet.screenshot({ path: out, fullPage: true });
  await browser.close();
  server.close();
  console.log('Saved ' + path.resolve(out));
})();
