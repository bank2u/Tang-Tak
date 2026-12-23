/* Screen for Tang Tak. ES5 only, so old phones can run it. */
(function () {
  'use strict';

  var JOKES = {
    fresh: [
      'Full bucket. Act natural.',
      'Rich, for now.',
      'New month, same noodles.',
      'Treat yourself. Once.',
      'Look at all this water.'
    ],
    middle: [
      'Still floating.',
      'Not rich. Not broke. Just wet.',
      'The bucket is fine. Stop asking.',
      'Put the cart down slowly.',
      'Home cooking season is open.'
    ],
    low: [
      'Small leak. Big feelings.',
      'Noodles again? Classic.',
      'Window shopping is free.',
      'Has anyone seen some tape?',
      'Hold on. Help is coming.'
    ],
    payday: [
      'The bucket is back!',
      'Bills first. Party second.',
      'Full again. Do not shake.',
      'Look who is rich today.',
      'Fixed! Same bucket, new month.'
    ]
  };

  var LOOKS = {
    fresh: 'A duck in a tiny bucket hat floats in a full bucket and winks',
    middle: 'A sleepy duck leans on the bucket. The water is going down',
    low: 'The bucket is cracked. A worried duck catches the water in a tiny bucket',
    payday: 'A happy duck sits on a bucket full of coins'
  };

  var KEY = 'tangtak.balance';
  var TIGHT_BAHT = 50; // an average below this turns the money sheet red

  // preview.html opens the app on a chosen day: index.html#today=2027-10-20
  var preview = /[?#&]today=(\d{4})-(\d\d)-(\d\d)/.exec(location.search + location.hash);
  var state = null;
  var jokeIndex = 0;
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

  /* ---- Bucket ---- */

  function drawBucket() {
    var picture = {
      phase: state.phase,
      left: state.left,
      cycleLength: state.cycleLength,
      text: state.phase === 'payday' ? 'YAY' : String(state.daysLeft)
    };
    $('back').innerHTML = Bucket.back(picture);
    $('duck').innerHTML = Bucket.duck(picture);
    $('front').innerHTML = Bucket.front(picture);
  }

  // The picture takes the space that the text leaves free.
  function fitScene() {
    var art = $('art');
    var scale = Math.min(art.clientWidth / 360, art.clientHeight / 420);
    var box = $('scene').style;
    box.width = 360 * scale + 'px';
    box.height = 420 * scale + 'px';
    box.left = (art.clientWidth - 360 * scale) / 2 + 'px';
    box.top = (art.clientHeight - 420 * scale) / 2 + 'px';
  }

  // Only the duck moves, on its own layer, so the big picture is never redrawn.
  function playDuck() {
    var el = $('bucket');
    el.classList.remove('move');
    void el.offsetWidth; // restart the animation
    el.classList.add('move');
  }

  function tellJoke() {
    var list = JOKES[state.phase];
    $('joke').textContent = list[jokeIndex % list.length];
  }

  /* ---- Money ---- */

  function drawMoney(editing) {
    var isPayday = state.phase === 'payday';
    var isOpen = editing && !isPayday;
    var hasBalance = !!balance && balance.day < state.payday.day;
    var isTight = false;
    show($('money'), !isPayday);
    show($('form'), isOpen);
    show($('add'), !hasBalance && !isOpen);
    show($('result'), hasBalance && !isOpen);
    setError('');

    if (hasBalance) {
      var perDay = Payday.average(balance.satang, balance.day, state.payday.day);
      isTight = perDay < TIGHT_BAHT && !isOpen;
      draw($('average'), 'Average ' + Payday.formatBaht(perDay * 100) + ' THB/day');
      $('from').textContent = 'From ' + Payday.formatBaht(balance.satang) + ' THB on ' +
        Payday.shortDate(balance.day) + (savedToDevice ? '' : '. Not saved on this device.');
    }
    $('money').className = 'money' + (isOpen ? ' open' : isTight ? ' tight' : hasBalance ? '' : ' closed');
    fitScene();
  }

  function setError(text) {
    $('error').textContent = text;
    fitScene();
    $('amount').setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  function onSave(event) {
    event.preventDefault();
    render(); // midnight may have passed while typing
    if (state.phase === 'payday') { return; }
    var satang = Payday.parseAmount($('amount').value);
    if (satang === null) {
      setError('Enter an amount of 0 or more');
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
    dropOldBalance();

    var isPayday = state.phase === 'payday';
    var n = state.daysLeft;
    var unit = (n === 1 ? 'day' : 'days') + ' until payday';
    var date = Payday.longDate(state.payday.day);

    document.body.className = state.phase;
    drawBucket();

    $('unit').textContent = isPayday ? date : unit;
    draw($('date'), isPayday ? 'It\u2019s payday!' : date);
    show($('moved'), state.payday.moved);
    $('summary').textContent = (isPayday ? 'YAY! It\u2019s payday! ' : n + ' ' + unit + ', ') +
      date + (state.payday.moved ? '. Moved from the 25th.' : '');
    document.title = isPayday ? 'It\u2019s payday!' : n + ' ' + unit;

    show($('notice'), !state.payday.checked);
    $('notice').textContent = 'No bank holiday list for ' + state.payday.year +
      ' yet. Only weekends are checked.';

    jokeIndex = state.today;
    tellJoke();
    $('bucket').setAttribute('aria-label', LOOKS[state.phase] + '. Tap for another joke.');
    drawMoney(isTyping);
    show($('app'), true);
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.body).backgroundColor;
    fitScene();
    playDuck();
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

  $('bucket').addEventListener('click', function () {
    jokeIndex += 1;
    tellJoke();
    playDuck();
  });
  $('form').addEventListener('submit', onSave);
  $('add').addEventListener('click', openForm);
  $('update').addEventListener('click', openForm);
  $('cancel').addEventListener('click', onCancel);
  $('amount').addEventListener('input', function () { setError(''); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { wake(); }
  });
  window.addEventListener('pageshow', wake);
  window.addEventListener('resize', fitScene);

  Array.prototype.forEach.call(document.querySelectorAll('[data-letters]'), function (el) {
    draw(el, el.textContent);
  });
  loadBalance();
  wake();

  if ('serviceWorker' in navigator && !preview && /^http/.test(location.protocol)) {
    try {
      navigator.serviceWorker.register('sw.js')['catch'](function () {});
    } catch (e) { /* no offline mode, the page still works */ }
  }
}());
