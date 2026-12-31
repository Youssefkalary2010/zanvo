(function () {
'use strict';
if (window.ZanvoUltra) return;

var W = window, D = document;
var KEY = 'zanvo_ultra_v1', GAM = 'zanvo_v64_gamify';
var KEYS = ['zanvo_unified_v61', GAM, 'zanvo_theme_v70', 'zanvo_a1_engine_v78', 'zanvo_onboarding_v75', KEY];
var IDS = ['a1-lessons-list', 'zanvo-a2-top-quiz', 'settings-modal', 'view-roadmap', 'view-srs', 'view-stats'];
var errors = [];
W.addEventListener('error', function (e) {
  errors.push(e.message || ('load failed: ' + (e.target && (e.target.src || e.target.href))));
}, true);

/* title|ku|explanation|rule|wrong|right|word|ipa|story|dialogue */
var RAW = [
'To Be|فرمانی بوون|بۆ ناساندن و باسی حاڵەت و شوێن بەکاردێت.|I am, he/she/it is, you/we/they are|She are happy.|She is happy.|happy|/ˈhæpi/|I am Dara.=من دارام.~My sister is a nurse.=خوشکەکەم پەرستارە.~We are at home.=ئێمە لە ماڵەوەین.|Are you tired?=ماندوویت؟~No, I am fine.=نەخێر، باشم.',
'Present Simple|ڕانەبردووی سادە|بۆ خووی ڕۆژانە و ڕاستییە گشتییەکان.|he/she/it + verb+s; do/does for questions|He work here.|He works here.|works|/wɜːks/|I wake up at seven.=من کاتژمێر حەوت لە خەو هەڵدەستم.~Lana drinks tea.=لانە چا دەخواتەوە.~They study English.=ئەوان ئینگلیزی دەخوێنن.|Do you like coffee?=حەزت لە قاوەیە؟~Yes, I do.=بەڵێ.',
'Present Continuous|ڕانەبردووی بەردەوام|بۆ کارێک کە ئێستا ڕوودەدات.|am/is/are + verb-ing|I am read now.|I am reading now.|reading|/ˈriːdɪŋ/|I am writing a message.=من نامەیەک دەنووسم.~The baby is sleeping.=منداڵەکە خەوتووە.~They are playing football.=ئەوان تۆپی پێ دەکەن.|What are you doing?=چی دەکەیت؟~I am cooking.=خواردن لێدەنێم.',
'Past Simple|ڕابردووی سادە|بۆ کارێک کە تەواو بووە.|verb+ed or irregular; did + base verb|I did not went.|I did not go.|went|/went/|I visited Erbil.=سەردانی هەولێرم کرد.~We saw the citadel.=قەڵاکەمان بینی.~She bought a book.=ئەو کتێبێکی کڕی.|Did you enjoy it?=چێژت لێ وەرگرت؟~Yes, it was great.=بەڵێ، زۆر خۆش بوو.',
'Going to and Will|داهاتوو|going to بۆ پلان، will بۆ بڕیاری ئەو کاتە و پێشبینی.|am/is/are going to + base; will + base|I will to call you.|I will call you.|going|/ˈɡəʊɪŋ/|I am going to study tonight.=ئەمشەو دەخوێنم.~It will rain tomorrow.=سبەینێ باران دەبارێت.~We are going to travel.=ئێمە گەشت دەکەین.|The phone is ringing.=تەلەفۆنەکە زەنگ لێدەدات.~I will answer it.=من وەڵامی دەدەمەوە.',
'Countable and Uncountable|ژمێردراو و نەژمێردراو|هەندێک ناو ناژمێردرێن و کۆ ناکرێنەوە.|many + countable; much + uncountable|I need some informations.|I need some information.|water|/ˈwɔːtə/|There are three apples.=سێ سێو هەیە.~There is some milk.=هەندێک شیر هەیە.~We do not have much time.=کاتی زۆرمان نییە.|How much is it?=نرخی چەندە؟~It is five dollars.=پێنج دۆلارە.',
'Comparatives|بەراوردکردن|بۆ بەراوردی دوو شت.|short: adj-er than; long: more + adj + than|This is more cheap.|This is cheaper.|cheaper|/ˈtʃiːpə/|My bag is bigger than yours.=جانتاکەم لە هی تۆ گەورەترە.~English is more popular.=ئینگلیزی باوترە.~Today is better than yesterday.=ئەمڕۆ لە دوێنێ باشترە.|Which one is faster?=کامیان خێراترە؟~The train is faster.=شەمەندەفەرەکە خێراترە.',
'Modals|فرمانە یاریدەدەرەکان|can توانا، should ئامۆژگاری، must پێویستی.|modal + base verb (no to, no s)|She can to swim.|She can swim.|should|/ʃʊd/|I can speak Kurdish.=دەتوانم کوردی قسە بکەم.~You should rest.=باشترە پشوو بدەیت.~We must stop here.=دەبێت لێرە بوەستین.|Can you help me?=دەتوانیت یارمەتیم بدەیت؟~Of course I can.=بێگومان دەتوانم.',
'Prepositions|ئامرازەکانی پەیوەندی|in و on و at بۆ شوێن و کات.|at 5 o’clock, on Monday, in July|I was born on 2000.|I was born in 2000.|between|/bɪˈtwiːn/|The keys are on the table.=کلیلەکان لەسەر مێزەکەن.~The cat is under the chair.=پشیلەکە لەژێر کورسییەکەیە.~The class starts at nine.=وانەکە کاتژمێر نۆ دەستپێدەکات.|Where is the bank?=بانکەکە لە کوێیە؟~It is next to the park.=لەتەنیشت پارکەکەیە.',
'Wh Questions|پرسیارکردن|what و where و when و why و how بۆ وەرگرتنی زانیاری.|Wh + do/does/be + subject + verb|Where you live?|Where do you live?|where|/weə/|What is your name?=ناوت چییە؟~Why are you late?=بۆچی دواکەوتوویت؟~How do you go to work?=چۆن دەچیتە سەر کار؟|When does it open?=کەی دەکرێتەوە؟~It opens at eight.=کاتژمێر هەشت دەکرێتەوە.',
'Travel and Hotel|گەشت و هۆتێل|دەربڕینی بەسوود بۆ فڕۆکەخانە و هۆتێل.|I would like to + verb; Could I + verb?|I want book a room.|I want to book a room.|reservation|/ˌrezəˈveɪʃən/|I have a reservation.=حجزم هەیە.~Here is my passport.=فەرموو پاسپۆرتەکەم.~Could I have the key?=دەتوانم کلیلەکە وەربگرم؟|How many nights?=چەند شەو؟~Three nights, please.=سێ شەو، تکایە.',
'Work and Tech|کار و تەکنەلۆژیا|وشە و ڕستەی کار و تەکنەلۆژیا.|send to, log in to, work on|I am working in this file.|I am working on this file.|software|/ˈsɒftweə/|I work as a developer.=وەک گەشەپێدەر کار دەکەم.~Please send me the file.=تکایە فایلەکەم بۆ بنێرە.~The app needs an update.=ئەپەکە پێویستی بە نوێکردنەوەیە.|Did you save it?=پاشەکەوتت کرد؟~Yes, I saved it.=بەڵێ، پاشەکەوتم کرد.'
];

function pairs(s) { return s.split('~').map(function (p) { return p.split('='); }); }
function parse(s) {
  var f = s.split('|');
  return { en: f[0], ku: f[1], ex: f[2], rule: f[3], bad: f[4], good: f[5], word: f[6], ipa: f[7], story: pairs(f[8]), talk: pairs(f[9]) };
}
var units = RAW.map(parse);

/* ---------- storage ---------- */
function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function load(k) {
  var s = raw(k);
  if (s === null) return {};
  try { var o = JSON.parse(s); return isObj(o) ? o : null; }
  catch (e) {
    try { localStorage.setItem(k + '__bak', s); return {}; } catch (x) { return null; }
  }
}
var state = load(KEY) || {};
state.v = 1;
state.done = isObj(state.done) ? state.done : {};
state.srs = Array.isArray(state.srs) ? state.srs : [];
state.speed = state.speed || 0.75;
var timer = 0, xpPending = 0, frozen = false;

function flush() {
  clearTimeout(timer);
  if (frozen) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (xpPending) {
      var g = load(GAM);
      if (g && (g.xp === undefined || typeof g.xp === 'number')) {
        g.xp = (g.xp || 0) + xpPending;
        localStorage.setItem(GAM, JSON.stringify(g));
        xpPending = 0;
        W.dispatchEvent(new CustomEvent('zanvo:xp', { detail: g.xp }));
      }
    }
  } catch (e) { errors.push('storage: ' + e.message); }
}
function save() { clearTimeout(timer); timer = setTimeout(flush, 300); }

function exportData() {
  flush();
  var out = { app: 'zanvo', v: 1, data: {} };
  KEYS.forEach(function (k) { var s = raw(k); if (s !== null) out.data[k] = s; });
  return JSON.stringify(out);
}
function importData(text) {
  var o = JSON.parse(text);
  if (!isObj(o) || o.app !== 'zanvo' || o.v !== 1 || !isObj(o.data)) throw new Error('bad file');
  var names = Object.keys(o.data);
  names.forEach(function (k) {
    var v = o.data[k];
    if (KEYS.indexOf(k) < 0 || typeof v !== 'string') throw new Error('bad key ' + k);
    if (/^\s*[\[{]/.test(v)) JSON.parse(v);
  });
  var before = {};
  names.forEach(function (k) { before[k] = raw(k); });
  clearTimeout(timer);
  frozen = true;
  try { names.forEach(function (k) { localStorage.setItem(k, o.data[k]); }); }
  catch (e) {
    names.forEach(function (k) {
      if (before[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, before[k]);
    });
    frozen = false;
    throw e;
  }
  W.location.reload();
}

/* ---------- DOM helpers ---------- */
function $(id) { return D.getElementById(id); }
function el(tag, cls, text, fn) {
  var n = D.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  if (fn) n.onclick = fn;
  return n;
}
function btn(text, fn, cls) { var b = el('button', 'zu-b ' + (cls || ''), text, fn); b.type = 'button'; return b; }
function ltr(text) { var n = el('div', 'zu-ltr', text); n.dir = 'ltr'; n.lang = 'en'; return n; }
function toast(m) {
  var t = el('div', 'zu-toast', m);
  D.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 2500);
}
function shuffle(a) { return a.slice().sort(function () { return Math.random() - 0.5; }); }

/* ---------- speech queue ---------- */
var run = 0, current = null;
function plugin(name) { return W.Capacitor && W.Capacitor.Plugins && W.Capacitor.Plugins[name]; }
function stop() {
  run++;
  var cap = plugin('TextToSpeech');
  if (cap) cap.stop();
  else if (W.speechSynthesis) W.speechSynthesis.cancel();
}
function speak(lines, rate) {
  var cap = plugin('TextToSpeech');
  if (!cap && !W.speechSynthesis) { toast('دەنگ بەردەست نییە، IPA بخوێنەوە'); return; }
  stop();
  var id = run, i = 0;
  function fail() { if (id === run) toast('دەنگ کار ناکات، IPA بخوێنەوە'); }
  (function next() {
    if (id !== run || i >= lines.length) return;
    var text = lines[i++];
    if (cap) { cap.speak({ text: text, lang: 'en-US', rate: rate }).then(next, fail); return; }
    current = new SpeechSynthesisUtterance(text);
    current.lang = 'en-US';
    current.rate = rate;
    current.onend = next;
    current.onerror = function (e) { if (e.error !== 'interrupted' && e.error !== 'canceled') fail(); };
    W.speechSynthesis.speak(current);
  })();
}

/* ---------- overlay and 5-tab studio ---------- */
var overlay = null;
function close() { stop(); if (overlay) { overlay.remove(); overlay = null; } }
function open(title) {
  close();
  overlay = el('div', 'zu-ov');
  overlay.dir = 'rtl';
  var cs = getComputedStyle(D.body), bg = cs.backgroundColor;
  var clear = bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)';
  overlay.style.background = clear ? '#fff' : bg;
  overlay.style.color = clear ? '#111' : cs.color;
  var head = el('div', 'zu-row');
  head.appendChild(btn('✕', close));
  head.appendChild(el('strong', '', title));
  overlay.appendChild(head);
  D.body.appendChild(overlay);
  return overlay;
}

function studio(index) {
  var u = units[index], ov = open(u.ku), tab = 0;
  var bar = el('div', 'zu-row zu-tabs'), body = el('div', 'zu-body');
  ov.appendChild(bar);
  ov.appendChild(body);

  function card() { var c = el('div', 'zu-card'); body.appendChild(c); return c; }
  function speeds(lines) {
    var r = el('div', 'zu-row');
    [0.55, 0.75, 1].forEach(function (s) {
      r.appendChild(btn('▶ ' + s + 'x', function () { state.speed = s; save(); speak(lines, s); }));
    });
    body.appendChild(r);
  }
  function lines(list, names) {
    speeds(list.map(function (p) { return p[0]; }));
    list.forEach(function (p, i) {
      var c = card();
      c.appendChild(ltr((names ? names[i % 2] + ': ' : '') + p[0]));
      c.appendChild(el('div', '', p[1]));
      c.appendChild(btn('🔊', function () { speak([p[0]], state.speed); }));
    });
  }
  function grammar() {
    speeds([u.word, u.good]);
    card().textContent = u.ex;
    card().appendChild(ltr(u.rule));
    var c = card();
    c.appendChild(el('strong', '', 'هەڵەی باو'));
    c.appendChild(ltr('✗ ' + u.bad));
    c.appendChild(ltr('✓ ' + u.good));
    card().appendChild(ltr('IPA: ' + u.word + ' ' + u.ipa));
  }
  function drill() {
    u.story.forEach(function (p) {
      var c = card(), out = ltr(''), pool = el('div'), picked = [];
      var words = p[0].split(' ');
      out.className += ' zu-out';
      pool.dir = 'ltr';
      function reset() {
        picked = [];
        out.textContent = '';
        [].forEach.call(pool.children, function (b) { b.disabled = false; });
      }
      c.appendChild(el('div', '', p[1]));
      c.appendChild(out);
      c.appendChild(pool);
      shuffle(words).forEach(function (w) {
        var b = btn(w, function () {
          picked.push(w);
          b.disabled = true;
          out.textContent = picked.join(' ');
          if (picked.length === words.length) {
            var ok = out.textContent === p[0];
            toast(ok ? 'ڕاستە ✓' : 'دووبارە هەوڵ بدە');
            if (!ok) setTimeout(reset, 900);
          }
        });
        pool.appendChild(b);
      });
      c.appendChild(btn('↺', reset));
    });
  }
  function quiz() {
    var all = u.story.map(function (p) { return p[0]; });
    var qs = [{ q: 'کام ڕستە ڕاستە؟', a: u.good, o: [u.good, u.bad] }].concat(u.story.map(function (p) {
      return { q: p[1], a: p[0], o: all };
    }));
    var left = qs.length, score = 0;
    qs.forEach(function (q) {
      var c = card(), opts = [];
      c.appendChild(el('strong', '', q.q));
      shuffle(q.o).forEach(function (o) {
        var b = btn(o, function () {
          opts.forEach(function (x) {
            x.disabled = true;
            if (x.textContent === q.a) x.className += ' ok';
          });
          if (o === q.a) score++; else b.className += ' no';
          if (--left === 0) finish(score, qs.length);
        }, 'zu-opt');
        b.dir = 'ltr';
        opts.push(b);
        c.appendChild(b);
      });
    });
  }
  function finish(score, total) {
    var passed = score / total >= 0.75;
    if (passed && !state.done[u.en]) {
      state.done[u.en] = Date.now();
      xpPending += 50;
      u.story.forEach(function (p) { state.srs.push({ en: p[0], ku: p[1], due: Date.now() + 86400000 }); });
      save();
      render();
    }
    var c = card();
    c.textContent = score + ' / ' + total + (passed ? ' — سەرکەوتوو بوویت 🎉' : ' — دووبارە هەوڵ بدە');
    if (!passed) c.appendChild(btn('↺', function () { show(4); }));
    c.scrollIntoView({ block: 'nearest' });
  }
  var views = [grammar, function () { lines(u.story); }, function () { lines(u.talk, ['A', 'B']); }, drill, quiz];
  function show(n) {
    stop();
    tab = Math.max(0, Math.min(4, n));
    [].forEach.call(bar.children, function (b, i) { b.classList.toggle('on', i === tab); });
    body.textContent = '';
    body.scrollTop = 0;
    views[tab]();
  }
  ['ڕێزمان', 'چیرۆک', 'گفتوگۆ', 'ڕاهێنان', 'تاقیکردنەوە'].forEach(function (t, i) {
    bar.appendChild(btn(t, function () { show(i); }));
  });
  ov.step = function (d) { show(tab + d); };
  show(0);
}

/* ---------- lesson list ---------- */
var fab = null;
function render() {
  var list = $('a1-lessons-list');
  if (!list) return;
  var root = $('zu-root');
  if (!root) {
    root = el('div');
    root.id = 'zu-root';
    root.dir = 'rtl';
    list.insertBefore(root, list.firstChild);
  }
  root.textContent = '';
  units.forEach(function (u, i) {
    var done = state.done[u.en], locked = i > 0 && !done && !state.done[units[i - 1].en];
    var label = (done ? '✅ ' : locked ? '🔒 ' : '▶ ') + (i + 1) + '. ' + u.ku + ' (\u2068' + u.en + '\u2069)';
    var b = btn(label, function () { studio(i); }, 'zu-unit');
    b.disabled = locked;
    root.appendChild(b);
  });
  root.appendChild(btn('🩺 پشکنین و چاککردنەوە', diagnose));
}

/* ---------- layout engine ---------- */
var compact = W.innerWidth <= 600, chosen = false, hidden = [], pending = 0;
function visible(n) { return !!n && n.getClientRects().length > 0; }
function viewHeight() { return W.visualViewport ? W.visualViewport.height : W.innerHeight; }
function navHeight() {
  var n = D.querySelector('nav, .bottom-nav');
  if (!n) return 0;
  var r = n.getBoundingClientRect();
  return r.top > W.innerHeight / 2 && r.bottom >= W.innerHeight - 8 ? r.height : 0;
}
function setHud(on) {
  hidden.forEach(function (n) { n.classList.remove('zu-hide'); });
  hidden = [];
  var n = $('a1-lessons-list');
  if (!on || !visible(n)) return;
  for (; n && n !== D.body; n = n.parentElement) {
    for (var s = n.previousElementSibling; s; s = s.previousElementSibling) {
      var keep = /^(SCRIPT|STYLE|NAV)$/.test(s.tagName) || /^(view-|settings-modal|zu-)/.test(s.id) ||
        /nav|modal|toast/i.test(s.getAttribute('class') || '') || getComputedStyle(s).position === 'fixed';
      if (!keep) { s.classList.add('zu-hide'); hidden.push(s); }
    }
  }
}
function size(n) {
  if (!visible(n)) return 0;
  var pos = n.scrollTop;
  n.classList.add('zu-scroll');
  var h = Math.max(120, Math.floor(viewHeight() - n.getBoundingClientRect().top - navHeight()));
  n.style.setProperty('height', h + 'px', 'important');
  n.scrollTop = pos;
  return h;
}
function fit() {
  var list = $('a1-lessons-list');
  if (list) D.documentElement.classList.add('zu-lock');
  setHud(compact);
  var h = size(list);
  if (h && !compact && !chosen && h < W.innerHeight * 0.55) { compact = true; setHud(true); size(list); }
  ['view-roadmap', 'view-srs', 'view-stats'].forEach(function (id) {
    var v = $(id);
    if (v && !(list && v.contains(list))) size(v);
  });
  if (fab) fab.style.display = visible(list) ? '' : 'none';
}
function later() {
  clearTimeout(pending);
  pending = setTimeout(function () {
    if (!$('zu-root')) render();
    fit();
  }, 80);
}
function resetLayout() {
  close();
  compact = true;
  chosen = false;
  render();
  fit();
  var list = $('a1-lessons-list');
  if (visible(list)) list.scrollTop = 0; else toast('بڕۆ بۆ بەشی ڕۆدماپ');
}

/* ---------- diagnostics ---------- */
function diagnose() {
  var ov = open('پشکنین'), body = el('div', 'zu-body');
  ov.appendChild(body);
  function row(ok, text) { var c = ltr((ok ? '✅ ' : '❌ ') + text); c.className += ' zu-card'; body.appendChild(c); }
  IDS.forEach(function (id) { row(!!$(id), '#' + id); });
  row(!errors.length, 'Script errors: ' + (errors.join(' | ') || 'none'));
  try {
    localStorage.setItem('zu_test', new Array(65536).join('x'));
    localStorage.removeItem('zu_test');
    row(true, 'localStorage writable');
  } catch (e) { row(false, 'localStorage: ' + e.name); }
  var voices = W.speechSynthesis ? W.speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }).length : 0;
  row(voices > 0 || !!plugin('TextToSpeech'), 'English voices: ' + voices);
  var over = D.documentElement.scrollWidth > W.innerWidth + 1;
  row(!over, 'Horizontal overflow: ' + (over ? 'yes' : 'no'));
  var list = $('a1-lessons-list');
  var pct = visible(list) ? Math.round(list.offsetHeight / W.innerHeight * 100) : 0;
  row(pct >= 55, 'Lessons height: ' + pct + '% of screen');
  body.appendChild(btn('ڕێکخستنەوە / وانەکان پیشان بدە', resetLayout));
  var area = el('textarea', 'zu-area');
  area.dir = 'ltr';
  body.appendChild(btn('Export JSON', function () { area.value = exportData(); area.select(); }));
  body.appendChild(btn('Import JSON', function () {
    if (!W.confirm('داتای ئێستا دەگۆڕدرێت. دڵنیایت؟')) return;
    try { importData(area.value); } catch (e) { toast('Import: ' + e.message); }
  }));
  body.appendChild(area);
}

/* ---------- boot ---------- */
var CSS = 'html.zu-lock,html.zu-lock body{height:100vh;height:100dvh;overflow:hidden!important;overscroll-behavior:none}' +
'.zu-scroll{overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;min-height:0!important;max-height:none!important;padding-bottom:calc(72px + env(safe-area-inset-bottom))!important}' +
'.zu-hide{display:none!important}.zu-ltr{direction:ltr;unicode-bidi:isolate;text-align:left}' +
'.zu-badge{white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;line-height:1.6!important}' +
'.zu-ov{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99990;display:flex;flex-direction:column;box-sizing:border-box;padding:env(safe-area-inset-top) 10px env(safe-area-inset-bottom)}' +
'.zu-body{flex:1;min-height:0;overflow-y:auto}.zu-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 0}' +
'.zu-tabs{flex:none;flex-wrap:nowrap;overflow-x:auto}' +
'.zu-b{font:inherit;color:inherit;background:rgba(127,127,127,.14);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:8px 10px;margin:2px;min-height:40px}' +
'.zu-b.on{background:#0f766e;color:#fff}.zu-b.ok{background:#15803d;color:#fff}.zu-b.no{background:#b91c1c;color:#fff}.zu-b:disabled{opacity:.5}' +
'.zu-unit,.zu-opt{display:block;width:100%;text-align:start}' +
'.zu-card{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:10px;margin:8px 0;line-height:1.8}' +
'.zu-out{min-height:2em;border-bottom:1px dashed}.zu-area{width:100%;height:120px}' +
'.zu-fab{position:fixed;left:10px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:99980;background:#0f766e;color:#fff}' +
'.zu-toast{position:fixed;left:16px;right:16px;bottom:calc(130px + env(safe-area-inset-bottom));z-index:99999;background:#111;color:#fff;padding:10px;border-radius:10px;text-align:center}';

function badges() {
  [].forEach.call(D.body.querySelectorAll('span,button,small,b,div'), function (n) {
    if (n.children.length) return;
    var t = n.textContent.trim();
    if (/^(A\d\s*[-–]\s*C2|\d+\s*XP|XP(\s*\d+)?|IPA)$/i.test(t)) {
      n.classList.add('zu-badge');
      n.classList.add('zu-ltr');
      n.dir = 'ltr';
    } else if (t.length < 30 && t.indexOf('دامەزراندن') > -1) n.classList.add('zu-badge');
  });
}

function init() {
  var style = el('style', '', CSS);
  D.head.appendChild(style);
  fab = btn('☰ HUD', function () { compact = !compact; chosen = true; }, 'zu-fab');
  fab.id = 'zu-fab';
  D.body.appendChild(fab);
  render();
  badges();
  fit();

  var sx = 0, sy = 0;
  D.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!overlay || !overlay.step) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) overlay.step(dx > 0 ? 1 : -1);
  }, { passive: true });
  D.addEventListener('keydown', function (e) {
    if (!overlay) return;
    if (e.key === 'Escape') close();
    else if (overlay.step && e.key === 'ArrowLeft') overlay.step(1);
    else if (overlay.step && e.key === 'ArrowRight') overlay.step(-1);
  });
  D.addEventListener('click', later);
  D.addEventListener('visibilitychange', function () { if (D.hidden) flush(); });
  W.addEventListener('pagehide', flush);
  W.addEventListener('resize', later);
  W.addEventListener('load', later);
  W.addEventListener('offline', function () { toast('ئۆفلاینیت، وانەکان هەر کار دەکەن'); });
  var app = plugin('App');
  if (app) app.addListener('backButton', function () { if (overlay) close(); else W.history.back(); });
  setTimeout(later, 800);
}

W.ZanvoUltra = {
  diagnose: diagnose,
  resetLayout: resetLayout,
  exportData: exportData,
  importData: importData,
  addUnits: function (rows) { units = units.concat(rows.map(parse)); render(); fit(); }
};

if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
else init();
})();
