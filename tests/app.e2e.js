// The app in a real browser. Needs Playwright. Run: node tests/app.e2e.js
const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const JOKES = require('../jokes.js');
const Themes = require('../themes.js');
for (const name of Object.keys(Themes.NAMES)) { require(`../themes/${name}.js`); }

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const deployed = {}; // stands in for files on disk: '/name' -> new text, null to cut the connection,
// 404 for a removed file, or a promise to answer when it is done
const server = http.createServer(async (req, res) => {
  const name = req.url.split('?')[0].replace(/\/$/, '/index.html');
  const stand = await deployed[name];
  if (stand === null) { req.socket.destroy(); return; }
  if (stand === 404) { res.writeHead(404); res.end(); return; }
  fs.readFile(path.join(ROOT, name), (err, data) => {
    if (stand) { data = stand; }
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

  const jobs = [];
  const test = (name, options, run) => jobs.push(() => runTest(name, options, run));
  const runTest = async (name, options, run) => {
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
  // Waits for an async check in the page. page.waitForFunction does not wait for a promise: it passes at once.
  const until = async (page, check, arg) => {
    for (const end = Date.now() + 5000; !(await page.evaluate(check, arg));) {
      assert.ok(Date.now() < end, 'waited 5 seconds for ' + (arg || check));
      await new Promise((done) => setTimeout(done, 50));
    }
  };
  // Drawn lettering keeps its words in .sr-only, which is what screen readers get.
  const text = async (page, id) => {
    const words = page.locator('#' + id + ' .sr-only');
    return (await words.count()) ? words.textContent() : page.locator('#' + id).innerText();
  };
  const save = async (page, value) => {
    for (const id of ['#add', '#update']) {
      if (await page.locator(id).isVisible()) { await page.click(id); }
    }
    await page.fill('#amount', value);
    await page.click('[type=submit]');
  };

  test('one cycle: save, reopen, update, payday, new cycle', {}, async (context) => {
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
    assert.strictEqual(await text(page, 'date'), Themes.BONUS.cheer); // December is a bonus payday
    assert.ok(!(await page.locator('#money').isVisible()));
    await page.close();

    page = await open(context, '2026-12-26T09:00:00');
    assert.match(await page.textContent('#summary'), /^30 days/);
    assert.ok(await page.locator('#add').isVisible());
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
  });

  test('moved paydays', {}, async (context) => {
    for (const [date, days, payday] of [['2027-04-20', 3, 'Fri 23 Apr'], ['2027-10-20', 2, 'Fri 22 Oct']]) {
      const page = await open(context, date + 'T09:00:00');
      assert.match(await page.textContent('#summary'), new RegExp(`^${days} days until payday, ${payday}`));
      assert.ok(await page.getByText('Moved from the 25th', { exact: true }).isVisible());
      await page.close();
    }
  });

  test('wrong amounts show an error and keep the old balance', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    await page.click('#add');
    for (const bad of ['abc', '', '-5', '1.234']) {
      await page.fill('#amount', bad);
      await page.click('[type=submit]');
      assert.strictEqual(await text(page, 'error'), 'Enter an amount of 0 or more');
      assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
    }
    await page.fill('#amount', '999999'); // 6 digits are fine, the 7th says so while typing
    assert.strictEqual(await text(page, 'error'), '');
    await page.press('#amount', 'End');
    await page.type('#amount', '9');
    assert.strictEqual(await text(page, 'error'), 'Use up to 6 digits');
    await page.click('[type=submit]');
    assert.strictEqual(await text(page, 'error'), 'Use up to 6 digits');
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
    await page.press('#amount', 'Backspace');
    assert.strictEqual(await text(page, 'error'), '');
    await save(page, '0');
    assert.strictEqual(await text(page, 'average'), 'Average 0 THB/day');
    await save(page, 'abc');
    await page.click('#cancel');
    assert.strictEqual(await text(page, 'average'), 'Average 0 THB/day');
  });

  test('a saved amount can be removed, and Remove shows only when there is one', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    await page.click('#add');
    assert.ok(await page.isHidden('#remove'));
    await save(page, '1000');
    await page.click('#update');
    await page.getByRole('button', { name: 'Remove the saved amount' }).click();
    assert.ok(await page.isVisible('#add'));
    assert.ok(await page.isHidden('#form') && await page.isHidden('#result'));
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'add');
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
    await page.reload();
    await page.click('#add'); // still gone after opening the app again
    assert.strictEqual(await page.inputValue('#amount'), '');
    assert.ok(await page.isHidden('#remove'));
  });

  test('the form stays closed until asked for', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    assert.ok(!(await page.locator('#form').isVisible()));
    await page.click('#add');
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'amount');
    await page.click('#cancel');
    assert.ok(!(await page.locator('#form').isVisible()));
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'add');
  });

  test('an average of 50 THB/day or less is shown as a warning', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00'); // 2 days left
    for (const [amount, average, tight] of [['102', 51, false], ['101.99', 50, true], ['100', 50, true], ['99.99', 49, true], ['0', 0, true], ['1000', 500, false]]) {
      await save(page, amount);
      assert.strictEqual(await text(page, 'average'), `Average ${average} THB/day`);
      assert.strictEqual(await page.locator('#warning').isVisible(), tight, amount);
      assert.strictEqual(await page.locator('.money.tight').count(), tight ? 1 : 0, amount);
    }
  });

  test('a low average early in the cycle gives the calm duck, and only the time moves the rest', {}, async (context) => {
    const RED = 'rgb(163, 18, 42)';
    const page = await context.newPage();
    const see = () => page.evaluate(() => ({
      steady: document.body.classList.contains('steady'),
      duck: document.getElementById('duck').innerHTML,
      joke: document.getElementById('joke').textContent,
      label: document.getElementById('bucket').getAttribute('aria-label'),
      card: getComputedStyle(document.getElementById('money')).backgroundColor,
      time: [getComputedStyle(document.body).backgroundColor, document.getElementById('summary').textContent,
        document.querySelector('#front clipPath[id=wall]').parentNode.querySelector('g[clip-path*=wall]').innerHTML],
    }));
    // 24 and 13 days left, in themes whose own jokes must not be told
    for (const [day, low, enough] of [['2027-03-01', '1200', '1224'], ['2027-04-10', '650', '663']]) {
      await page.goto('about:blank');
      await page.goto(`${url}?today=${day}`);
      await page.waitForSelector('#app:not([hidden])');
      const before = await see();
      assert.ok(!before.steady, day);
      await save(page, enough); // 51 a day
      assert.deepStrictEqual(await see(), { ...before, card: (await see()).card }, day + ' 51 a day changes nothing');
      await save(page, low); // 50 a day
      const calm = await see();
      assert.ok(calm.steady && calm.duck !== before.duck && calm.label !== before.label, day);
      assert.deepStrictEqual(calm.time, before.time, day);
      assert.notStrictEqual(calm.card, RED, day);
      assert.ok(await page.locator('#warning').isVisible(), day);
      const told = [calm.joke];
      for (let i = 1; i < JOKES.steady.length; i++) { await page.tap('#bucket'); told.push(await text(page, 'joke')); }
      assert.deepStrictEqual(told.sort(), JOKES.steady.slice().sort(), day);

      await page.reload();
      await page.waitForSelector('#app:not([hidden])');
      assert.strictEqual((await see()).duck, calm.duck, day + ' after opening the app again');
      await page.click('#update'); // looking at the form does not change the duck
      assert.ok((await see()).steady, day);
      await page.click('#remove');
      assert.strictEqual((await see()).duck, before.duck, day + ' after Remove');
      assert.ok(!(await see()).steady, day);
    }
    await page.goto('about:blank');
    await page.goto(`${url}?today=2027-03-20`); // almost broke: the worried duck stays
    await page.waitForSelector('#app:not([hidden])');
    const worried = await see();
    await save(page, '100');
    assert.deepStrictEqual(await see(), { ...worried, card: RED });
  });

  test('the calm duck gives way to the worried one when the last days come', {}, async (context) => {
    const late = await open(context, '2027-06-14T23:59:30'); // 11 days left, still mid cycle
    await save(late, '100');
    assert.strictEqual(await late.getAttribute('body', 'class'), 'middle steady');
    await late.clock.fastForward(2 * 86400000);
    await late.waitForFunction(() => document.body.classList.contains('low'));
    assert.strictEqual(await late.getAttribute('body', 'class'), 'low');
    assert.strictEqual(await late.locator('.money.tight').count(), 1);
  });

  test('typing survives midnight', {}, async (context) => {
    const page = await open(context, '2026-12-23T23:59:30');
    await page.click('#add');
    await page.fill('#amount', '300');
    await page.clock.fastForward(40000);
    await page.click('[type=submit]');
    assert.strictEqual(await text(page, 'average'), 'Average 300 THB/day');
    assert.strictEqual(await text(page, 'from'), 'From 300 THB on 24 Dec');
  });

  test('an open page changes at Thai midnight, on a phone in another time zone', { timezoneId: 'America/New_York' }, async (context) => {
    const page = await open(context, '2026-12-24T23:59:30');
    assert.match(await page.textContent('#summary'), /^1 day/);
    await page.clock.fastForward(40000);
    assert.match(await page.textContent('#summary'), /^YAY/);
  });

  test('blocked storage does not break the app', {}, async (context) => {
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    const page = await open(context, '2026-12-23T09:00:00');
    await save(page, '1000');
    assert.strictEqual(await text(page, 'average'), 'Average 500 THB/day');
    assert.match(await text(page, 'from'), /Not saved on this device/);
  });

  test('tapping the bucket changes the joke', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    const all = JOKES.low.concat(Themes.forCycle('2026-12').jokes);
    const told = [await text(page, 'joke')];
    for (let i = 1; i <= all.length; i++) {
      await page.tap('#bucket');
      told.push(await text(page, 'joke'));
    }
    assert.deepStrictEqual(told.slice(0, -1).sort(), all.slice().sort()); // each one once
    assert.notStrictEqual(told[told.length - 1], told[told.length - 2]);
  });

  test('each phase has its own duck, inside the screen', {}, async (context) => {
    const ducks = [];
    for (const [date, digits, amount] of [['2026-12-26', 2], ['2026-12-27', 2, '300'], ['2027-01-11', 2, '300'], ['2027-01-10', 2], ['2026-12-23', 1], ['2026-12-25', 3]]) {
      const page = await context.newPage();
      await page.goto(`${url}?today=${date}`);
      if (amount) { await save(page, amount); } // steady mode
      ducks.push(await page.innerHTML('#duck'));
      assert.strictEqual(await page.locator('#front clipPath[id^=n]').count(), digits, date);
      await page.locator('#bucket').evaluate((e) => e.classList.remove('move'));
      const box = await page.locator('#duck').evaluate((svg) => {
        const all = [...svg.querySelectorAll('path, ellipse, circle')].filter((e) => !e.closest('clipPath') && !e.closest('[clip-path]'));
        const r = all.map((e) => e.getBoundingClientRect());
        return { left: Math.min(...r.map((b) => b.left)), right: Math.max(...r.map((b) => b.right)),
          top: Math.min(...r.map((b) => b.top)) - document.getElementById('joke').getBoundingClientRect().bottom };
      });
      assert.ok(box.left >= 0 && box.right <= 360 && box.top >= -8, date + JSON.stringify(box));
      await page.close();
    }
    assert.strictEqual(new Set(ducks).size, 5);
  });

  test('the bucket shrinks again after the screen gets shorter', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    await page.setViewportSize({ width: 360, height: 780 });
    await page.setViewportSize({ width: 360, height: 600 });
    await page.waitForFunction(() => document.documentElement.scrollHeight <= innerHeight, null, { timeout: 2000 });
  });

  test('a theme dresses the picture but leaves the number, the water and the page colour alone', {}, async (context) => {
    const look = async (day, theme) => {
      const page = await context.newPage();
      await page.goto(`${url}?today=${day}&theme=${theme}`);
      const seen = await page.evaluate(() => {
        const shapes = [...document.querySelectorAll('#duck path, #duck ellipse, #duck circle')]
          .filter((e) => !e.closest('clipPath') && !e.closest('[clip-path]')).map((e) => e.getBoundingClientRect());
        return {
          page: getComputedStyle(document.body).backgroundColor,
          summary: document.getElementById('summary').textContent,
          front: (() => { // without the decoration on the lip
            const front = document.getElementById('front').cloneNode(true);
            front.querySelectorAll('.trim').forEach((e) => e.remove());
            return front.innerHTML;
          })(),
          duck: document.getElementById('duck').innerHTML,
          left: Math.min(...shapes.map((r) => r.left)), right: Math.max(...shapes.map((r) => r.right)),
        };
      });
      await page.close();
      return seen;
    };
    // The bucket may be repainted, so compare its front without its paint colours.
    const shape = (front, theme) => Object.entries(theme.colors).reduce((art, [, color]) => art.split(color).join('*'), front);
    const blue = { colors: { a: '#5f97ff', b: '#ff4f64', c: '#ffb3bd', d: '#ffd43b' } };
    for (const day of ['2027-05-27', '2027-06-10', '2027-06-20', '2027-06-25']) { // no bonus in this cycle
      const plain = await look(day, 'plain');
      for (const [name, theme] of Object.entries(Themes.LIST)) {
        const dressed = await look(day, name);
        assert.strictEqual(dressed.page, plain.page, name + day + ' page colour');
        assert.strictEqual(dressed.summary, plain.summary, name + day + ' words');
        assert.strictEqual(shape(shape(dressed.front, theme), blue), shape(shape(plain.front, theme), blue), name + day + ' front of the bucket');
        assert.notStrictEqual(dressed.duck, plain.duck, name + day + ' costume');
        assert.ok(dressed.left >= 0 && dressed.right <= 360, name + day + ' duck leaves the screen');
      }
    }
  });

  test('the calendar picks the theme, and the bonus shows on payday in December and January only', {}, async (context) => {
    for (const [day, name, bonus] of [['2026-12-23', 'christmas', false], ['2026-12-25', 'christmas', true], ['2026-12-26', 'newyear', false], ['2027-01-25', 'newyear', true], ['2027-02-25', 'lunar', false], ['2027-04-13', 'songkran', false], ['2027-06-10', 'rain', false], ['2027-08-10', Themes.pickName('2027-08'), false], ['2027-11-13', 'krathong', false]]) {
      const page = await open(context, day + 'T09:00:00');
      const lip = await page.evaluate(() => document.documentElement.style.getPropertyValue('--lip'));
      assert.strictEqual(lip, Themes.LIST[name].colors.lip, day);
      const drawn = await page.evaluate(() => document.getElementById('scene').innerHTML.includes(Letters.outline('BONUS').path));
      assert.strictEqual(drawn, bonus, day);
      await page.close();
    }
  });

  test('payday: coins fall once into the bucket, and a bonus payday has its own words', {}, async (context) => {
    for (const [day, words] of [['2027-05-25', 'It\u2019s payday!'], ['2026-12-25', Themes.BONUS.cheer], ['2027-01-25', Themes.BONUS.cheer]]) {
      const page = await context.newPage();
      await page.goto(`${url}?today=${day}`);
      await page.waitForSelector('#app:not([hidden])');
      assert.strictEqual(await text(page, 'date'), words, day);
      assert.ok(await page.locator('#date svg').count(), day + ' is drawn');
      const end = await page.evaluate(() => {
        const coins = document.getAnimations().filter((a) => a.animationName === 'drop');
        const lip = document.getElementById('scene').getBoundingClientRect();
        coins.forEach((a) => { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime * 0.9999; });
        return { count: coins.length, loops: coins.some((a) => a.effect.getTiming().iterations !== 1),
          top: Math.min(...[...document.querySelectorAll('.coin')].map((e) => (e.getBoundingClientRect().top - lip.top) / lip.height * 420)) };
      });
      assert.ok(end.count === 5 && !end.loops && end.top > 141, day + JSON.stringify(end)); // 141: the lowest point of the opening
      await page.close();
    }
    const page = await context.newPage();
    await page.goto(`${url}?today=2026-12-24`);
    await page.waitForSelector('#app:not([hidden])');
    assert.strictEqual(await page.locator('.coin').count(), 0);
  });

  test('with reduced motion nothing falls, and the bonus words are there at once', { reducedMotion: 'reduce' }, async (context) => {
    const page = await context.newPage();
    await page.goto(`${url}?today=2026-12-25`);
    await page.waitForSelector('#app:not([hidden])');
    assert.deepStrictEqual(await page.evaluate(() => [document.getAnimations().length, getComputedStyle(document.querySelector('.coin')).opacity,
      getComputedStyle(document.querySelector('.cheer .date .word')).opacity]), [0, '0', '1']);
  });

  test('the bonus words fit the screen, also sideways', { reducedMotion: 'reduce' }, async (context) => {
    for (const [width, height] of [[320, 568], [360, 640], [412, 915], [667, 375], [740, 360]]) {
      const page = await context.newPage();
      await page.setViewportSize({ width, height });
      await page.goto(`${url}?today=2027-12-24`); // with "Moved from the 25th"
      await page.waitForSelector('#app:not([hidden])');
      const seen = await page.evaluate(() => { const all = [...document.querySelectorAll('.date .word')].map((e) => e.getBoundingClientRect()); const d = document.documentElement;
        return [Math.min(...all.map((r) => r.left)), innerWidth - Math.max(...all.map((r) => r.right)), innerWidth - d.scrollWidth, innerHeight - d.scrollHeight,
          all.length, all[1].top - all[0].bottom, document.getElementById('joke').offsetHeight]; });
      assert.ok(seen[0] >= 10 && seen[1] >= 10 && seen[2] >= 0 && seen[3] >= 0, `${width}x${height} ${seen}`);
      assert.ok(seen[4] === 2 && seen[5] >= -1, `${width}x${height} two lines ${seen}`);
      assert.ok(seen[6] < 50, `${width}x${height} the bubble has no room ${seen}`);
      await page.close();
    }
  });

  test('the number leaves some bucket free at both sides', {}, async (context) => {
    for (const day of ['2027-05-27', '2027-06-05', '2027-06-20', '2027-06-25']) { // 29, 20, 5, YAY
      const page = await context.newPage();
      await page.goto(`${url}?today=${day}`);
      const [left, right] = await page.evaluate(() => {
        const scene = document.getElementById('scene').getBoundingClientRect();
        const digits = [...document.querySelectorAll('#front g[clip-path^="url(#n"]')].map((e) => e.getBoundingClientRect());
        return [Math.min(...digits.map((r) => r.left)), Math.max(...digits.map((r) => r.right))].map((x) => (x - scene.left) / scene.width * 360);
      });
      assert.ok(left >= 55 && right <= 305 && right - left > 40, day + ' ' + left + ' ' + right); // the wall is about 45 to 315 here
      await page.close();
    }
  });

  test('only the theme of the running cycle is loaded', {}, async (context) => {
    for (const [day, files] of [['2026-12-23', ['christmas.js']], ['2027-04-13', ['songkran.js']], ['2027-11-13', ['krathong.js']]]) {
      const asked = [];
      const note = (request) => { if (request.url().includes('/themes/')) { asked.push(request.url().split('/').pop()); } };
      context.on('request', note);
      const page = await open(context, day + 'T09:00:00');
      await page.waitForSelector('#app:not([hidden])');
      assert.deepStrictEqual(asked, files, day);
      context.off('request', note);
      await page.close();
    }
  });

  // Chromium here has no keyboard, so this plays the two things phones do: make the
  // page shorter (old Android), or cover it and slide the page up (iOS, new Android).
  test('with the keyboard open the day, the typed amount and Save can all be seen', { reducedMotion: 'reduce' }, async (context) => {
    await context.addInitScript(() => {
      const kept = { height: 0, top: 0 };
      const view = new EventTarget();
      Object.defineProperties(view, {
        height: { get: () => kept.height || innerHeight }, scale: { value: 1 }, pageTop: { get: () => kept.top + scrollY },
      });
      Object.defineProperty(window, 'visualViewport', { value: view });
      window.keyboard = (height, top) => { Object.assign(kept, { height, top }); view.dispatchEvent(new Event('resize')); view.dispatchEvent(new Event('scroll')); };
    });
    for (const [width, height, seen] of [[360, 640, 350], [390, 664, 364], [320, 568, 315], [740, 360, 170]]) {
      for (const slide of [null, 0, 70]) { // null: the page gets shorter
        const page = await context.newPage();
        await page.addInitScript((h) => Object.defineProperty(screen, 'height', { value: h }), Math.round(height * 1.2));
        await page.setViewportSize({ width, height });
        await page.goto(`${url}?today=2027-04-10`); // "Moved from the 25th" is the tallest page
        await page.click('#add');
        const keyboard = async (open) => {
          if (slide === null) { await page.setViewportSize({ width, height: open ? seen : height }); }
          else { await page.evaluate(([h, top]) => window.keyboard(h, top), open ? [seen, slide] : [0, 0]); }
        };
        const label = `${width}x${height} ${slide}`;
        await keyboard(true);
        await page.type('#amount', '1234567'); // with the error under it
        await page.waitForFunction(() => document.documentElement.classList.contains('typing'));
        const box = await page.evaluate(() => {
          const of = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }; };
          const field = document.getElementById('amount');
          return { parts: ['#scene', '#amount', '[type=submit]', '#error'].map(of), fitsText: field.scrollWidth <= field.clientWidth };
        });
        for (const part of box.parts) {
          assert.ok(part.top >= (slide || 0) - 1 && part.bottom <= (slide || 0) + seen + 1 && part.left >= 0 && part.right <= width, label + JSON.stringify(part));
        }
        assert.ok(box.parts[0].height >= 140, label + ' the bucket is too small to read');
        assert.ok(box.fitsText, label + ' the typed amount is cut');
        await page.fill('#amount', '1500');
        await page.click('[type=submit]');
        await keyboard(false);
        await page.click('#update');
        await keyboard(true);
        await page.waitForFunction(() => document.documentElement.classList.contains('typing'));
        const last = await page.evaluate(() => [document.getElementById('scene').getBoundingClientRect().height, document.getElementById('remove').getBoundingClientRect().bottom]);
        assert.ok(last[0] >= 130 && last[1] <= (slide || 0) + seen + 1, label + ' updating ' + last);
        await page.click('#cancel');
        await keyboard(false);
        assert.match(await text(page, 'average'), /THB\/day/, label);
        assert.ok(await page.evaluate(() => !document.documentElement.classList.contains('typing') && !document.getElementById('app').style.height), label);
        await page.close();
      }
    }
  });

  test('the bucket stays still when the money form opens on a tall phone', { viewport: { width: 390, height: 844 } }, async (context) => {
    for (const date of ['2026-12-26', '2027-10-20']) { // the second one has "Moved from the 25th"
      const page = await context.newPage();
      await page.goto(`${url}?today=${date}`);
      const top = () => page.evaluate(() => Math.round(document.getElementById('scene').getBoundingClientRect().top));
      const before = await top();
      await page.click('#add');
      assert.strictEqual(await top(), before, date + ' form');
      await page.fill('#amount', '80');
      await page.click('[type=submit]');
      assert.strictEqual(await top(), before, date + ' saved');
      await page.click('#update');
      assert.strictEqual(await top(), before, date + ' updating');
      await page.close();
    }
  });

  test('lettering stays readable as text, and Cancel closes the form', {}, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    assert.strictEqual(await page.locator('#date .sr-only').textContent(), 'Fri 25 Dec');
    assert.strictEqual(await page.locator('#date svg').count(), 3);
    await page.click('#add');
    await page.getByRole('button', { name: 'Save' }).waitFor();
    await page.getByLabel('Money left', { exact: true }).last().waitFor();
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert.ok(await page.locator('#add').isVisible());
  });

  test('every joke fits on one line at 320px wide', { viewport: { width: 320, height: 568 } }, async (context) => {
    const page = await open(context);
    const themed = Object.values(Themes.LIST).flatMap((t) => t.jokes);
    const long = await page.evaluate((themed) => {
      const el = document.getElementById('joke');
      const height = el.offsetHeight;
      return [].concat(JOKES.fresh, JOKES.middle, JOKES.low, JOKES.steady, JOKES.payday, Themes.BONUS.jokes, themed)
        .filter((joke) => { el.textContent = joke; return el.offsetHeight > height; });
    }, themed);
    assert.deepStrictEqual(long, []);
  });

  test('no scrolling at 360x640, and targets are 44px or more', {}, async (context) => {
    for (const date of ['2026-12-26', '2027-01-10', '2026-12-23', '2026-12-25', '2027-10-20', '2028-01-04']) {
      const page = await context.newPage();
      await page.goto(`${url}?today=${date}`);
      const fits = () => page.evaluate(() => {
        const d = document.documentElement;
        return d.scrollHeight <= innerHeight && d.scrollWidth <= innerWidth;
      });
      assert.ok(await fits(), date);
      if (date !== '2026-12-25') {
        await save(page, '');
        assert.ok(await fits(), date + ' with error');
        await save(page, '10');
        assert.ok(await fits(), date + ' with a low average');
        await save(page, '999,999.99');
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

  test('preview days follow one cycle and leave the real balance alone', {}, async (context) => {
    const page = await context.newPage();
    await page.goto(url + 'preview.html');
    const app = page.frameLocator('#phone');
    await app.locator('#add').click();
    await app.locator('#amount').fill('1000');
    await app.locator('[type=submit]').click();
    await page.click('#d2026-12-24');
    await app.getByText('Average 500 THB/day').waitFor();
    await app.getByText('From 1,000 THB on 23 Dec').waitFor();
    await page.click('#d2026-12-26');
    await app.locator('#add').waitFor();
    assert.strictEqual(await page.evaluate(() => localStorage.length), 0);
  });

  test('the number does not wait for a slow or lost theme', {}, async (context) => {
    const lip = (page) => page.evaluate(() => document.documentElement.style.getPropertyValue('--lip'));
    let arrive;
    try {
      deployed['/themes/christmas.js'] = null;
      let page = await open(context, '2026-12-23T09:00:00');
      await page.waitForSelector('#app:not([hidden])');
      assert.strictEqual(await lip(page), '');
      await page.close();

      deployed['/themes/christmas.js'] = new Promise((done) => { arrive = done; });
      page = await context.newPage();
      await page.clock.install({ time: new Date('2026-12-23T09:00:00+07:00') });
      await page.goto(url, { waitUntil: 'commit' });
      await page.waitForFunction(() => typeof Payday === 'object' && document.querySelector('script[src^=themes]'));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // coming back is no reason to start without it
      assert.ok(await page.isHidden('#app'));
      await page.clock.runFor(1100);
      assert.ok(await page.isVisible('#app'));
      assert.strictEqual(await lip(page), '');
      arrive(undefined);
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--lip'));
      assert.strictEqual(await lip(page), Themes.LIST.christmas.colors.lip);
      await page.close();
    } finally {
      if (arrive) { arrive(undefined); }
      delete deployed['/themes/christmas.js'];
    }
  });

  const savedThemes = (page, list) => until(page, async (want) => {
    const all = await Promise.all((await caches.keys()).map(async (key) => (await (await caches.open(key)).keys()).map((r) => r.url)));
    return all.flat().filter((u) => u.includes('/themes/')).map((u) => u.split('/').pop()).sort().join() === want;
  }, list);

  test('offline keeps this theme and the next one, and a removed theme does not block updates', { serviceWorkers: 'allow' }, async (context) => {
    const saved = (page, list) => savedThemes(page, list.join());
    let page = await open(context, '2026-12-23T09:00:00'); // near the end: December and January
    await saved(page, ['christmas.js', 'newyear.js']);
    await page.close();
    page = await open(context, '2026-12-26T09:00:00'); // Christmas is over, its file goes
    await saved(page, ['newyear.js']);
    await page.close();
    try {
      deployed['/themes/newyear.js'] = null;
      page = await open(context, '2026-12-27T09:00:00');
      // The server does not answer for it, so the theme can only come from the phone.
      await page.waitForFunction((lip) => document.documentElement.style.getPropertyValue('--lip') === lip, Themes.LIST.newyear.colors.lip, { timeout: 5000 });
      await page.close();

      deployed['/themes/newyear.js'] = 404;
      deployed['/jokes.js'] = fs.readFileSync(path.join(ROOT, 'jokes.js'), 'utf8') + '// newer';
      page = await open(context, '2026-12-27T10:00:00');
      await until(page, async () => /newer/.test(await (await caches.match('jokes.js')).text()));
      await page.close();
    } finally {
      delete deployed['/themes/newyear.js'];
      delete deployed['/jokes.js'];
    }
  });

  test('an app that stays open saves the next theme near the end of the cycle', { serviceWorkers: 'allow' }, async (context) => {
    const first = await open(context, '2026-12-01T09:00:00');
    await first.evaluate(() => navigator.serviceWorker.ready);
    await first.close();
    const page = await open(context, '2026-12-01T10:00:00'); // sw.js runs from the start, so nothing but the day changes
    await savedThemes(page, 'christmas.js');
    await page.waitForTimeout(300); // what opening the app sends is done
    await page.clock.fastForward(19 * 86400000);
    await savedThemes(page, 'christmas.js,newyear.js');
  });

  test('a theme that could not load is tried again on the same day', {}, async (context) => {
    try {
      deployed['/themes/christmas.js'] = 404;
      const page = await open(context, '2026-12-23T09:00:00');
      const lip = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--lip'));
      await page.waitForSelector('#app:not([hidden])');
      assert.strictEqual(await lip(), '');
      delete deployed['/themes/christmas.js'];
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await page.waitForFunction((want) => document.documentElement.style.getPropertyValue('--lip') === want, Themes.LIST.christmas.colors.lip, { timeout: 5000 });
    } finally { delete deployed['/themes/christmas.js']; }
  });

  test('opening preview.html does not replace the saved app', { serviceWorkers: 'allow' }, async (context) => {
    const page = await context.newPage();
    await page.goto(url);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto(url + 'preview.html');
    assert.strictEqual(await page.title(), 'Tang Tak preview');
    await page.waitForTimeout(500); // time for a wrong copy to be saved
    await page.goto(url);
    assert.match(await page.textContent('#summary'), /payday/);
  });

  test('an update cut halfway keeps the old app, a full one replaces it', { serviceWorkers: 'allow' }, async (context) => {
    const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
    const open = async () => {
      const page = await context.newPage();
      await page.goto(url);
      assert.match(await page.textContent('#summary'), /payday/);
      return page;
    };
    let page = await open();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.close();
    try {
      // New app.js only works with new bucket.js, and bucket.js does not arrive.
      deployed['/app.js'] = read('app.js').replace('Bucket.back(', 'Bucket.newBack(');
      deployed['/bucket.js'] = null;
      page = await open();
      await page.waitForTimeout(500);
      await page.close();
      page = await open();
      assert.ok(await page.evaluate(() => !!Bucket.back));
      await page.close();

      deployed['/bucket.js'] = read('bucket.js').replace('back: back', 'newBack: back');
      page = await open();
      await until(page, async () => /newBack/.test(await (await caches.match('bucket.js')).text()));
      await page.close();
      page = await open();
      assert.ok(await page.evaluate(() => !!Bucket.newBack));
    } finally {
      delete deployed['/app.js'];
      delete deployed['/bucket.js'];
    }
  });

  test('an app left open updates itself while it is hidden, and never in view', { serviceWorkers: 'allow' }, async (context) => {
    const page = await open(context, '2026-12-23T09:00:00');
    let asked = 0;
    const count = (req) => { if (req.url === '/jokes.js') { asked++; } };
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.reload(); // now the page comes from the saved copy
    await page.waitForTimeout(400); // its own check ends
    server.on('request', count);
    const hide = (hidden) => page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    const marked = () => page.evaluate(() => !!window.mark);
    const away = async () => { await hide(true); await page.waitForTimeout(400); await page.waitForLoadState(); };
    try {
      await page.evaluate(() => { window.mark = true; });
      await away(); await hide(false); await page.waitForTimeout(300);
      assert.strictEqual(asked, 0, 'no check within the hour');

      await page.clock.fastForward(3700000);
      await away(); await hide(false); await page.waitForTimeout(400);
      assert.strictEqual(asked, 1, 'one check after an hour');
      await away();
      assert.ok(await marked(), 'nothing new, so no reload');

      deployed['/jokes.js'] = fs.readFileSync(path.join(ROOT, 'jokes.js'), 'utf8') + ';window.newer = true;';
      await page.clock.fastForward(3700000);
      await hide(false);
      await until(page, async () => /newer/.test(await (await caches.match('jokes.js')).text()));
      await page.waitForTimeout(300);
      assert.ok(await marked(), 'no reload in view');
      await page.click('#add');
      await away();
      assert.ok(await marked(), 'no reload while the form is open');
      await hide(false);
      await save(page, '1000');
      await away();
      assert.ok(!(await marked()) && await page.evaluate(() => window.newer), 'the new copy runs');
      assert.strictEqual(await text(page, 'average'), 'Average 500 THB/day');
      await page.evaluate(() => { window.mark = true; });
      await page.waitForTimeout(400);
      await away();
      assert.ok(await marked(), 'one reload is enough');
    } finally {
      server.off('request', count);
      delete deployed['/jokes.js'];
    }
  });

  test('works offline after the first visit', { serviceWorkers: 'allow' }, async (context) => {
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

  // Four at a time. The last six change what the server does, so they run alone.
  const alone = jobs.splice(-6);
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { await jobs.shift()(); } }));
  for (const job of alone) { await job(); }

  await browser.close();
  server.close();
  errors.forEach((e) => console.log('page error: ' + e));
  process.exit(failed || errors.length ? 1 : 0);
})();
