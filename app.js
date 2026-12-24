/* Screen for Tang Tak. ES5 only, so old phones can run it. */
(function () {
  'use strict';

  var LOOKS = {
    fresh: 'A duck in a tiny bucket hat floats in a full bucket and winks',
    middle: 'A sleepy duck leans on the bucket. The water is going down',
    low: 'The bucket is cracked. A worried duck catches the water in a tiny bucket',
    payday: 'A happy duck sits on a bucket full of coins',
    steady: 'A calm duck with its bucket hat strapped on holds the bucket'
  };

  var KEY = 'tangtak.balance';
  var TIGHT_BAHT = 50; // an average of this or less is a low one

  // preview.html opens the app on a chosen day: index.html#today=2027-10-20
  var preview = /[?#&]today=(\d{4})-(\d\d)-(\d\d)/.exec(location.search + location.hash);
  // and with a theme: index.html#today=2027-10-20&theme=rain (or theme=auto)
  var askedTheme = preview && /[?#&]theme=([a-z0-9]+)/.exec(location.search + location.hash);
  var state = null;
  var look = null;     // the theme of this cycle
  var mood = '';       // the phase, or 'steady' for a low average with a long way to go
  var jokePile = [];   // shuffled jokes not told yet
  var pileMood = '';
  var midnightTimer = null;
  var balance = null;
  var savedToDevice = true;

  function $(id) { return document.getElementById(id); }
  function draw(el, text) { el.innerHTML = Letters.draw(text); }
  function show(el, on) { el.hidden = !on; }

  function today() {
    if (preview) { return Payday.toDay(+preview[1], preview[2] - 1, +preview[3]); }
    return Payday.thaiDay(Date.now());
  }

  /* ---- Storage. Any failure leaves the app working from memory. ---- */

  // Preview days must never touch the real balance.
  function store() { return preview ? sessionStorage : localStorage; }

  function loadBalance() {
    try {
      var data = JSON.parse(store().getItem(KEY));
      if (data && isWhole(data.satang) && isWhole(data.day) && typeof data.cycle === 'string') {
        balance = data;
      }
    } catch (e) { /* blocked or damaged: start empty */ }
  }

  function isWhole(n) { return typeof n === 'number' && n >= 0 && n % 1 === 0; }

  function storeBalance() {
    savedToDevice = true;
    try {
      if (balance) {
        store().setItem(KEY, JSON.stringify(balance));
      } else {
        store().removeItem(KEY);
      }
    } catch (e) { savedToDevice = false; }
  }

  // The balance belongs to one cycle. A new cycle clears it.
  function dropOldBalance() {
    if (balance && balance.cycle !== state.payday.cycle) {
      balance = null;
      storeBalance();
    }
  }

  /* ---- Theme. Only the file for the running cycle is loaded. ---- */

  function askedName() { return askedTheme && askedTheme[1]; }

  function loadTheme(name, done) {
    if (!Themes.isMissing(name)) { done(); return; }
    var script = document.createElement('script');
    script.src = 'themes/' + name + '.js';
    script.onload = script.onerror = done;
    document.head.appendChild(script);
  }

  // The theme came after the page was drawn, so put it on now.
  function dress() {
    var next = Themes.forCycle(state.payday.cycle, askedName());
    if (next.name === look.name) { return; }
    look = next;
    jokePile = [];
    drawBucket();
    paintForm();
  }

  // For offline use sw.js keeps this theme, and near the end of the cycle the next one too.
  function keepThemes() {
    var worker = navigator.serviceWorker.controller;
    if (!worker || !state) { return; }
    var cycles = [state.payday.cycle];
    if (state.phase === 'low' || state.phase === 'payday') {
      cycles.push(Payday.status(state.payday.day + 1, BANK_HOLIDAYS).payday.cycle);
    }
    worker.postMessage({ themes: cycles.map(function (cycle) { return Themes.nameFor(cycle); }).filter(function (name) {
      return Themes.NAMES.hasOwnProperty(name);
    }) });
  }

  /* ---- Bucket ---- */

  function drawBucket() {
    var picture = {
      theme: look.art,
      bonus: look.bonus ? Letters.outline(look.bonus) : null,
      phase: state.phase,
      steady: mood === 'steady',
      left: state.left,
      text: state.phase === 'payday' ? 'YAY' : String(state.daysLeft)
    };
    $('back').innerHTML = Bucket.back(picture);
    $('rain').innerHTML = Bucket.rain(picture);
    $('duck').innerHTML = Bucket.duck(picture);
    $('front').innerHTML = Bucket.front(picture);
  }

  // The money form is a small bucket, so it wears the theme's paint too.
  function paintForm() {
    var style = document.documentElement.style;
    if (look.art) {
      style.setProperty('--lip', look.art.colors.lip);
      style.setProperty('--button', look.art.colors.button);
    } else {
      style.removeProperty('--lip');
      style.removeProperty('--button');
    }
  }

  // The picture takes the space that the text leaves free.
  function fitScene() {
    var art = $('art');
    var width = art.clientWidth; // read everything first: a read after a write costs a layout
    var height = art.clientHeight;
    var scale = Math.min(width / 360, height / 420);
    var box = $('scene').style;
    box.width = 360 * scale + 'px';
    box.height = 420 * scale + 'px';
    box.left = (width - 360 * scale) / 2 + 'px';
    box.top = (height - 420 * scale) / 2 + 'px';
  }

  // A phone keyboard covers the page (iOS, new Android) or makes it shorter (old
  // Android). Either way the app moves into the part that can still be seen.
  function fitView() {
    var view = window.visualViewport;
    var height = view ? view.height : window.innerHeight;
    var isZoomed = !!view && view.scale > 1.05;
    var isTyping = document.activeElement === $('amount') && !isZoomed && height < screen.height * 0.72;
    var app = $('app').style;
    document.documentElement.classList[isTyping ? 'add' : 'remove']('typing');
    app.height = isTyping ? height + 'px' : '';
    app.top = isTyping ? (view ? view.pageTop : window.pageYOffset) + 'px' : '';
    fitScene();
  }

  // Only the duck moves, on its own layer, so the big picture is never redrawn.
  function playDuck() {
    var el = $('bucket');
    el.classList.remove('move');
    void el.offsetWidth; // restart the animation
    el.classList.add('move');
  }

  function shuffle(list) {
    var pile = list.slice();
    var i, j, held;
    for (i = pile.length - 1; i > 0; i -= 1) {
      j = Math.floor(Math.random() * (i + 1));
      held = pile[i]; pile[i] = pile[j]; pile[j] = held;
    }
    return pile;
  }

  // Random, but no joke comes back until all of them have been told.
  function tellJoke() {
    var last = $('joke').textContent;
    if (!jokePile.length || pileMood !== mood) {
      jokePile = shuffle(JOKES[mood].concat(mood === 'steady' ? [] : look.jokes));
      pileMood = mood;
      if (jokePile[jokePile.length - 1] === last) { jokePile.unshift(jokePile.pop()); }
    }
    $('joke').textContent = jokePile.pop();
  }

  /* ---- Mood: what the duck does and says ---- */

  // The page colour, the water and the number tell the time left, so they never follow the
  // money. When almost broke the worried duck already fits, so only the two phases before change.
  function moodNow() {
    var isEarly = state.phase === 'fresh' || state.phase === 'middle';
    return isEarly && hasBalance() && isTight() ? 'steady' : state.phase;
  }

  function showMood() {
    mood = moodNow();
    document.body.classList[mood === 'steady' ? 'add' : 'remove']('steady');
    drawBucket();
    tellJoke();
    $('bucket').setAttribute('aria-label', LOOKS[mood] + '. Tap for another joke.');
    playDuck();
  }

  /* ---- Money ---- */

  function hasBalance() { return !!balance && balance.day < state.payday.day; }
  function perDay() { return Payday.average(balance.satang, balance.day, state.payday.day); }
  function isTight() { return perDay() <= TIGHT_BAHT; }

  function drawMoney(editing) {
    var isPayday = state.phase === 'payday';
    var isOpen = editing && !isPayday;
    var isSaved = hasBalance();
    var isLow = isSaved && !isOpen && isTight();
    show($('money'), !isPayday);
    show($('form'), isOpen);
    show($('remove'), isSaved);
    show($('add'), !isSaved && !isOpen);
    show($('result'), isSaved && !isOpen);
    setError('');

    if (isSaved) {
      draw($('average'), 'Average ' + Payday.formatBaht(perDay() * 100) + ' THB/day');
      $('from').textContent = 'From ' + Payday.formatBaht(balance.satang) + ' THB on ' +
        Payday.shortDate(balance.day) + (savedToDevice ? '' : '. Not saved on this device.');
    }
    $('money').className = 'money' + (isOpen ? ' open' : isLow ? ' tight' : isSaved ? '' : ' closed');
    if (moodNow() !== mood) { showMood(); } // a new amount can change it
    fitView();
  }

  function setError(text) {
    if ($('error').textContent === text) { return; }
    $('error').textContent = text;
    fitScene();
    $('amount').setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  // Says what is wrong with the typed amount, or '' if it can be saved.
  function amountError(satang) {
    return satang === null ? 'Enter an amount of 0 or more' : satang === Infinity ? 'Use up to 6 digits' : '';
  }

  function onSave(event) {
    event.preventDefault();
    render(); // midnight may have passed while typing
    if (state.phase === 'payday') { return; }
    var satang = Payday.parseAmount($('amount').value);
    var problem = amountError(satang);
    if (problem) {
      setError(problem);
      $('amount').focus();
      return;
    }
    balance = { satang: satang, day: state.today, cycle: state.payday.cycle };
    storeBalance();
    $('amount').value = '';
    drawMoney(false);
    $('update').focus();
  }

  function openForm() {
    drawMoney(true);
    $('amount').value = balance ? Payday.formatBaht(balance.satang) : '';
    $('amount').focus();
    $('amount').select();
  }

  // Back to the start: nothing saved, nothing on the card.
  function onRemove() {
    balance = null;
    storeBalance();
    $('amount').value = '';
    drawMoney(false);
    $('add').focus();
  }

  function onCancel() {
    $('amount').value = '';
    drawMoney(false);
    $(balance ? 'update' : 'add').focus();
  }

  /* ---- Page ---- */

  function render() {
    var now = today();
    if (state && state.today === now) { return; }
    var isTyping = !$('form').hidden; // keep the form open if the day changes

    state = Payday.status(now, BANK_HOLIDAYS);
    look = Themes.forCycle(state.payday.cycle, askedName());
    dropOldBalance();

    var isPayday = state.phase === 'payday';
    var n = state.daysLeft;
    var unit = (n === 1 ? 'day' : 'days') + ' until payday';
    var date = Payday.longDate(state.payday.day);

    document.body.className = state.phase +
      (state.payday.moved || !state.payday.checked ? ' extra' : ''); // one more line under the date
    paintForm();

    $('unit').textContent = isPayday ? date : unit;
    var cheer = isPayday ? look.cheer : ''; // on a bonus payday
    draw($('date'), cheer || (isPayday ? 'It\u2019s payday!' : date));
    if (cheer) { document.body.className += ' cheer'; }
    show($('moved'), state.payday.moved);
    $('summary').textContent = (isPayday ? 'YAY! It\u2019s payday! ' : n + ' ' + unit + ', ') +
      date + (state.payday.moved ? '. Moved from the 25th.' : '');
    document.title = isPayday ? 'It\u2019s payday!' : n + ' ' + unit;

    show($('notice'), !state.payday.checked);
    $('notice').textContent = 'No bank holiday list for ' + state.payday.year +
      ' yet. Only weekends are checked.';

    show($('app'), true);
    showMood();
    drawMoney(isTyping);
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.body).backgroundColor;
    if (Themes.isMissing(Themes.nameFor(state.payday.cycle, askedName()))) { // a new cycle, or a slow network
      loadTheme(Themes.nameFor(state.payday.cycle, askedName()), dress);
    }
  }

  function waitForMidnight() {
    clearTimeout(midnightTimer);
    if (preview) { return; }
    midnightTimer = setTimeout(wake, Payday.msToThaiMidnight(Date.now()) + 50);
  }

  // Phones pause timers in the background, so check again on return.
  function wake() {
    render();
    waitForMidnight();
  }
  function comeBack() {
    if (state && !document.hidden) { wake(); } // no state: start() is still waiting for the theme
  }

  /* ---- Updates. People leave an installed app open for days. ---- */

  var CHECK_EVERY = 3600000; // an hour
  var lastCheck = Date.now(); // opening the page is a check too, see sw.js
  var isOutdated = false;     // sw.js has saved a newer copy than this page

  function checkForUpdate() {
    var worker = navigator.serviceWorker.controller;
    if (!worker || isOutdated || Date.now() - lastCheck < CHECK_EVERY) { return; }
    lastCheck = Date.now();
    worker.postMessage({ check: true });
  }

  // The new copy starts when nobody is looking, so the page never blinks.
  // Not in the middle of typing, and not if the amount lives only in this page.
  function updateWhenHidden() {
    if (!document.hidden) { checkForUpdate(); return; }
    if (isOutdated && $('form').hidden && savedToDevice) { location.reload(); }
  }

  $('bucket').addEventListener('click', function () {
    tellJoke();
    playDuck();
  });
  $('form').addEventListener('submit', onSave);
  $('add').addEventListener('click', openForm);
  $('update').addEventListener('click', openForm);
  $('cancel').addEventListener('click', onCancel);
  $('remove').addEventListener('click', onRemove);
  $('amount').addEventListener('input', function () { // too long shows at once, the rest waits for Save
    setError(Payday.parseAmount(this.value) === Infinity ? amountError(Infinity) : '');
  });
  document.addEventListener('visibilitychange', comeBack);
  window.addEventListener('pageshow', comeBack);
  window.addEventListener('resize', fitView);
  // Not on blur: a tap on Save blurs the field first, and the button must not move away.
  $('amount').addEventListener('focus', fitView);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitView);
    window.visualViewport.addEventListener('scroll', fitView);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-letters]'), function (el) {
    draw(el, el.textContent);
  });
  loadBalance();

  // Wait a moment for the theme, so the bucket does not change its clothes in view.
  // The number must not wait long: after a second the plain app shows.
  function start() { wake(); dress(); }
  loadTheme(Themes.nameFor(Payday.status(today(), BANK_HOLIDAYS).payday.cycle, askedName()), start);
  if (!state) { setTimeout(start, 1000); }

  if ('serviceWorker' in navigator && !preview && /^http/.test(location.protocol)) {
    try {
      navigator.serviceWorker.register('sw.js')['catch'](function () {});
      window.addEventListener('load', keepThemes);
      var hadWorker = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadWorker) { isOutdated = true; } // a new sw.js, so the page is from the old one
        hadWorker = true;
        keepThemes(); // for the first visit
      });
      navigator.serviceWorker.addEventListener('message', function (event) {
        if (event.data && event.data.updated) { isOutdated = true; }
      });
      document.addEventListener('visibilitychange', updateWhenHidden);
    } catch (e) { /* no offline mode, the page still works */ }
  }
}());
