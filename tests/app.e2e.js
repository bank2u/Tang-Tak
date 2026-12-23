// The app in a real browser. Needs Playwright. Run: node tests/app.e2e.js
const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const name = req.url.split('?')[0].replace(/\/$/, '/index.html');
  fs.readFile(path.join(ROOT, name), (err, data) => {
    res.writeHead(err ? 404 : 200, { 'content-type': TYPES[path.extname(name)] || 'text/plain' });
    res.end(data);
  });
});

(async () => {
  await new Promise((done) => server.listen(0, done));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const phone = { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true };
  let failed = 0;
  const errors = [];

  const test = async (name, options, run) => {
    const context = await browser.newContext({ ...phone, serviceWorkers: 'block', ...options });
    context.on('weberror', (e) => errors.push(`${name}: ${e.error()}`));
    try { await run(context); console.log('ok   ' + name); }
    catch (e) { failed++; console.log(`FAIL ${name}\n     ${e.message}`); }
    await context.close();
  };
  const open = async (context, thaiTime) => {
    const page = await context.newPage();
    if (thaiTime) { await page.clock.install({ time: new Date(thaiTime + '+07:00') }); }
    await page.goto(url);
    return page;
  };
  const text = (page, id) => page.locator('#' + id).innerText();
  const save = async (page, value) => {
    if (await page.locator('#update').isVisible()) { await page.click('#update'); }
    await page.fill('#amount', value);
    await page.click('[type=submit]');
  };

  await test('one cycle: save, reopen, update, payday, new cycle', {}, async (context) => {
    let page = await open(context, '2026-12-23T09:00:00');
    assert.match(await page.textContent('#summary'), /^2 days until payday, Fri 25 Dec$/);
    await save(page, '1,000');
    assert.strictEqual(await text(page, 'average'), 'Average 500 THB/day');
    assert.strictEqual(await text(page, 'from'), 'From 1,000 THB on 23 Dec');
    await page.close();

    page = await open(context, '2026-12-23T20:00:00');
    assert.strictEqual(await text(page, 'from'), 'From 1,000 THB on 23 Dec');
    await page.close();

    page = await open(context, '2026-12-24T09:00:00');
    assert.match(await page.textContent('#summary'), /^1 day until payday/);
    assert.strictEqual(await text(page, 'average'), 'Average 500 THB/day');
    await save(page, '300');
    assert.strictEqual(await text(page, 'average'), 'Average 300 THB/day');
    assert.strictEqual(await text(page, 'from'), 'From 300 THB on 24 Dec');
    await page.close();

    page = await open(context, '2026-12-25T09:00:00');
    assert.strictEqual(await text(page, 'date'), 'It\u2019s payday!');
    assert.ok(!(await page.locator('#money').isVisible()));
    await page.close();

    page = await open(context, '2026-12-26T09:00:00');
    assert.match(await page.textContent('#summary'), /^30 days/);
    assert.ok(await page.locator('#form').isVisible());
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
  });

  await test('moved paydays', {}, async (context) => {
    for (const [date, days, payday] of [['2027-04-20', 3, 'Fri 23 Apr'], ['2027-10-20', 2, 'Fri 22 Oct']]) {
      const page = await open(context, date + 'T09:00:00');
      assert.match(await page.textContent('#summary'), new RegExp(`^${days} days until payday, ${payday}`));
      assert.ok(await page.getByText('Moved from the 25th', { exact: true }).isVisible());
      await page.close();
    }
  });

  await test('wrong amounts show an error and keep the old balance', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    for (const bad of ['abc', '', '-5', '1.234']) {
      await page.fill('#amount', bad);
      await page.click('[type=submit]');
      assert.strictEqual(await text(page, 'error'), 'Enter an amount of 0 or more');
      assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
    }
    await save(page, '0');
    assert.strictEqual(await text(page, 'average'), 'Average 0 THB/day');
    await save(page, 'abc');
    await page.click('#cancel');
    assert.strictEqual(await text(page, 'average'), 'Average 0 THB/day');
  });

  await test('an open page changes at Thai midnight, on a phone in another time zone', { timezoneId: 'America/New_York' }, async (context) => {
    const page = await open(context, '2026-12-24T23:59:30');
    assert.match(await page.textContent('#summary'), /^1 day/);
    await page.clock.fastForward(40000);
    assert.match(await page.textContent('#summary'), /^YAY/);
  });

  await test('blocked storage does not break the app', {}, async (context) => {
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    const page = await open(context, '2026-12-23T09:00:00');
    await save(page, '1000');
    assert.strictEqual(await text(page, 'average'), 'Average 500 THB/day');
    assert.match(await text(page, 'from'), /Not saved on this device/);
  });

  await test('tapping the bucket changes the joke', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    const before = await text(page, 'joke');
    await page.tap('#bucket');
    assert.notStrictEqual(await text(page, 'joke'), before);
  });

  await test('no scrolling at 360x640, and targets are 44px or more', {}, async (context) => {
    for (const date of ['2026-12-26', '2027-01-10', '2026-12-23', '2026-12-25', '2027-10-20', '2028-01-04']) {
      const page = await context.newPage();
      await page.goto(`${url}?today=${date}`);
      const fits = () => page.evaluate(() => {
        const d = document.documentElement;
        return d.scrollHeight <= innerHeight && d.scrollWidth <= innerWidth;
      });
      assert.ok(await fits(), date);
      if (date !== '2026-12-25') {
        await page.click('[type=submit]');
        assert.ok(await fits(), date + ' with error');
        await save(page, '999,999,999.99');
        assert.ok(await fits(), date + ' with a long amount');
        await page.click('#update');
        assert.ok(await fits(), date + ' while updating');
      }
      const small = await page.evaluate(() => [...document.querySelectorAll('button, input')]
        .filter((e) => e.offsetHeight && e.offsetHeight < 44).map((e) => e.id));
      assert.deepStrictEqual(small, []);
      await page.close();
    }
  });

  await test('preview days follow one cycle and leave the real balance alone', {}, async (context) => {
    const page = await context.newPage();
    await page.goto(url + 'preview.html');
    const app = page.frameLocator('#phone');
    await app.locator('#amount').fill('1000');
    await app.locator('[type=submit]').click();
    await page.click('#d2026-12-24');
    await app.getByText('Average 500 THB/day').waitFor();
    await app.getByText('From 1,000 THB on 23 Dec').waitFor();
    await page.click('#d2026-12-26');
    await app.locator('#form').waitFor();
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
  });

  await test('works offline after the first visit', { serviceWorkers: 'allow' }, async (context) => {
    let page = await context.newPage();
    await page.goto(url);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.close();
    await context.setOffline(true);
    server.closeAllConnections();
    page = await context.newPage();
    await page.goto(url);
    assert.match(await page.textContent('#summary'), /payday/);
    assert.notStrictEqual(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgba(0, 0, 0, 0)');
  });

  await browser.close();
  server.close();
  errors.forEach((e) => console.log('page error: ' + e));
  process.exit(failed || errors.length ? 1 : 0);
})();
