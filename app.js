/* Screen for Tang Tak. ES5 only, so old phones can run it. */
(function () {
  'use strict';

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
    fresh: 'Happy bucket, lots of water',
    middle: 'Calm bucket, half full',
    low: 'Sad bucket, cracked and leaking',
    payday: 'Happy bucket, full of coins'
  };

  var KEY = 'tangtak.balance';
  var TIGHT_BAHT = 50; // an average below this turns the money sheet red
  var WATER_TOP = 104;
  var WATER_BOTTOM = 312;

  // preview.html opens the app on a chosen day: index.html#today=2027-10-20
  var preview = /[?#&]today=(\d{4})-(\d\d)-(\d\d)/.exec(location.search + location.hash);
  var state = null;
  var jokeIndex = 0;
  var midnightTimer = null;
  var balance = null;
  var savedToDevice = true;

  function $(id) { return document.getElementById(id); }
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

  function drawNumber(text) {
    var gap = 10;
    var width = -gap;
    var html = '';
    var scale = text.length === 1 ? 0.8 : text === 'YAY' ? 0.42 : 0.72;
    var middle = text === 'YAY' ? 154 : text.length === 1 ? 172 : 178;
    var i, g;
    for (i = 0; i < text.length; i += 1) {
      g = GLYPHS[text.charAt(i)];
      html += '<path transform="translate(' + (width + gap) + ' 0)" d="' + g[1] + '"/>';
      width += gap + g[0];
    }
    var el = $('number');
    el.innerHTML = html;
    el.setAttribute('transform', 'translate(' + (170 - width * scale / 2) + ' ' +
      (middle - 100 * scale) + ') scale(' + scale + ')');
  }

  function waterY(share) { return WATER_BOTTOM - share * (WATER_BOTTOM - WATER_TOP); }

  function setWater(y) { $('level').style.transform = 'translateY(' + y + 'px)'; }

  // One mark for every five days left, like the marks on a measuring jug.
  function drawTicks() {
    var html = '';
    var day, y, x;
    for (day = 5; day < state.cycleLength; day += 5) {
      y = waterY(day / state.cycleLength);
      x = 32 + (y - 80) * 0.16;
      html += '<path d="M' + x + ' ' + y + 'h' + (day % 10 ? 9 : 17) + '"/>';
    }
    $('ticks').innerHTML = state.phase === 'payday' ? '' : html;
  }

  function slosh() {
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
      $('average').textContent = 'Average ' + Payday.formatBaht(perDay * 100) + ' THB/day';
      $('from').textContent = 'From ' + Payday.formatBaht(balance.satang) + ' THB on ' +
        Payday.shortDate(balance.day) + (savedToDevice ? '' : '. Not saved on this device.');
    }
    $('money').className = 'money' + (isTight ? ' tight' : !hasBalance && !isOpen ? ' closed' : '');
  }

  function setError(text) {
    $('error').textContent = text;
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
    drawNumber(isPayday ? 'YAY' : String(n));
    drawTicks();

    $('unit').textContent = isPayday ? date : unit;
    $('date').textContent = isPayday ? 'It\u2019s payday!' : date;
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

    // Start from yesterday's water, then drain (or fill) to today's.
    setWater(waterY(isPayday ? 0 : Math.min(1, (n + 1) / state.cycleLength)));
    void $('bucket').offsetWidth;
    setWater(waterY(isPayday ? 1 : state.left));
    slosh();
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
    slosh();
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

  loadBalance();
  wake();

  if ('serviceWorker' in navigator && !preview && /^http/.test(location.protocol)) {
    try {
      navigator.serviceWorker.register('sw.js')['catch'](function () {});
    } catch (e) { /* no offline mode, the page still works */ }
  }
}());
