/*! Zanvo final engine v2.0.0 | Vazirmatn font: SIL Open Font License 1.1 */
(function () {
'use strict';
if (window.__zanvoFinal) return;
window.__zanvoFinal = '2.0.0';

var KEY = 'zanvo_final_v1', LOGO = './assets/zanvo-logo.png';
var STEPS = { learn: 'فێربوون', listen: 'گوێگرتن', drill: 'ڕاهێنان', quiz: 'تاقیکردنەوە', story: 'چیرۆک' };

/* Unit: [title, کوردی, "word|ipa|کوردی|example;...", story, وەرگێڕان] */
var RAW = [
['Greetings','سڵاوکردن','hello|həˈləʊ|سڵاو|Hello, my friend.;goodbye|ˌɡʊdˈbaɪ|خوات لەگەڵ|Goodbye, see you soon.;please|pliːz|تکایە|Tea, please.;thanks|θæŋks|سوپاس|No, thanks.;morning|ˈmɔːnɪŋ|بەیانی|Good morning, Sara.;night|naɪt|شەو|Good night, Dad.','Hello! Good morning, Ali. Thanks for the tea. Goodbye!','سڵاو! بەیانیت باش عەلی. سوپاس بۆ چاکە. خوات لەگەڵ!'],
['About me','دەربارەی من','name|neɪm|ناو|My name is Lana.;from|frɒm|لە، خەڵکی|I am from Erbil.;live|lɪv|ژیان|I live in Duhok.;city|ˈsɪti|شار|This city is big.;student|ˈstjuːdənt|خوێندکار|I am a student.;friend|frend|هاوڕێ|He is my friend.','My name is Lana. I am from Erbil. I am a student.','ناوم لانەیە. خەڵکی هەولێرم. خوێندکارم.'],
['Numbers','ژمارەکان','one|wʌn|یەک|I have one book.;two|tuː|دوو|I have two hands.;three|θriː|سێ|She has three cats.;five|faɪv|پێنج|Five pens, please.;ten|ten|دە|He is ten.;twenty|ˈtwenti|بیست|I am twenty.','I am twenty. I have one brother and two sisters.','تەمەنم بیست ساڵە. یەک برا و دوو خوشکم هەیە.'],
['Family','خێزان','mother|ˈmʌðə|دایک|My mother is kind.;father|ˈfɑːðə|باوک|My father is tall.;sister|ˈsɪstə|خوشک|My sister is young.;brother|ˈbrʌðə|برا|My brother is funny.;baby|ˈbeɪbi|کۆرپە|The baby is small.;family|ˈfæməli|خێزان|I love my family.','This is my family. My mother is a teacher. The baby is happy.','ئەمە خێزانەکەمە. دایکم مامۆستایە. کۆرپەکە دڵخۆشە.'],
['Colours','ڕەنگەکان','red|red|سوور|The apple is red.;blue|bluː|شین|The sky is blue.;green|ɡriːn|سەوز|The tree is green.;white|waɪt|سپی|Snow is white.;black|blæk|ڕەش|My bag is black.;yellow|ˈjeləʊ|زەرد|The sun is yellow.','The sky is blue. The tree is green. My car is red.','ئاسمان شینە. دارەکە سەوزە. ئۆتۆمبێلەکەم سوورە.'],
['Food','خواردن','bread|bred|نان|I eat bread.;water|ˈwɔːtə|ئاو|I drink water.;apple|ˈæpəl|سێو|This apple is sweet.;rice|raɪs|برنج|We like rice.;milk|mɪlk|شیر|The milk is cold.;egg|eɡ|هێلکە|I want an egg.','I am hungry. I eat bread and an egg. I drink milk.','برسیمە. نان و هێلکە دەخۆم. شیر دەخۆمەوە.'],
['Home','ماڵ','house|haʊs|خانوو|Our house is new.;room|ruːm|ژوور|My room is clean.;door|dɔː|دەرگا|Open the door.;window|ˈwɪndəʊ|پەنجەرە|Close the window.;table|ˈteɪbəl|مێز|The cup is on the table.;bed|bed|جێگای نووستن|The cat is on the bed.','Our house has five rooms. My room has a bed and a big window.','ماڵەکەمان پێنج ژووری هەیە. ژوورەکەم جێگا و پەنجەرەیەکی گەورەی تێدایە.'],
['Daily routine','ڕۆتینی ڕۆژانە','wake|weɪk|بەئاگابوونەوە|I wake up at six.;wash|wɒʃ|شتن|I wash my face.;eat|iːt|خواردن|We eat at noon.;work|wɜːk|کارکردن|They work every day.;read|riːd|خوێندنەوە|I read a book.;sleep|sliːp|خەوتن|I sleep at ten.','I wake up early. I wash my face. I work, then I sleep.','زوو بەئاگا دێم. دەموچاوم دەشۆم. کار دەکەم و پاشان دەخەوم.'],
['Time and days','کات و ڕۆژەکان','today|təˈdeɪ|ئەمڕۆ|Today is Friday.;tomorrow|təˈmɒrəʊ|سبەینێ|See you tomorrow.;week|wiːk|هەفتە|A week has seven days.;hour|ˈaʊə|کاتژمێر|Wait one hour.;Monday|ˈmʌndeɪ|دووشەممە|I start on Monday.;Friday|ˈfraɪdeɪ|هەینی|We rest on Friday.','Today is Monday. I have English for one hour. Friday is my free day.','ئەمڕۆ دووشەممەیە. یەک کاتژمێر ئینگلیزیم هەیە. هەینی ڕۆژی پشوومە.'],
['School','قوتابخانە','school|skuːl|قوتابخانە|My school is near.;teacher|ˈtiːtʃə|مامۆستا|The teacher is nice.;book|bʊk|کتێب|Open your book.;pen|pen|پێنووس|This is my pen.;class|klɑːs|پۆل|Our class is quiet.;lesson|ˈlesən|وانە|The lesson is easy.','I go to school. My teacher opens the book. The lesson is fun.','دەچمە قوتابخانە. مامۆستاکەم کتێبەکە دەکاتەوە. وانەکە خۆشە.'],
['Jobs','پیشەکان','doctor|ˈdɒktə|پزیشک|She is a doctor.;nurse|nɜːs|پەرستار|The nurse helps me.;driver|ˈdraɪvə|شۆفێر|He is a bus driver.;cook|kʊk|چێشتلێنەر|The cook makes soup.;farmer|ˈfɑːmə|جووتیار|The farmer grows food.;job|dʒɒb|کار، پیشە|I like my job.','My father is a driver. My sister is a nurse. She likes her job.','باوکم شۆفێرە. خوشکم پەرستارە. حەزی لە کارەکەیەتی.'],
['Weather','کەشوهەوا','sun|sʌn|خۆر|The sun is hot.;rain|reɪn|باران|I like the rain.;snow|snəʊ|بەفر|The snow is white.;wind|wɪnd|با|The wind is strong.;hot|hɒt|گەرم|It is hot today.;cold|kəʊld|سارد|Winter is cold.','It is cold today. There is rain and wind. I stay at home.','ئەمڕۆ ساردە. باران و با هەیە. لە ماڵەوە دەمێنمەوە.'],
['Shopping','بازاڕکردن','shop|ʃɒp|دوکان|The shop is open.;money|ˈmʌni|پارە|I have some money.;price|praɪs|نرخ|What is the price?;buy|baɪ|کڕین|I want to buy shoes.;cheap|tʃiːp|هەرزان|This bag is cheap.;expensive|ɪkˈspensɪv|گران|That car is expensive.','I go to the shop. The shoes are cheap. I buy them.','دەچمە دوکان. پێڵاوەکان هەرزانن. دەیانکڕم.']
];
var UNITS = window.ZANVO_UNITS || RAW.map(function (r) {
  return { title: r[0], ku: r[1], words: r[2].split(';').map(function (w) { return w.split('|'); }), story: [r[3], r[4]] };
});

/* ---------- State ---------- */
var S = { done: {}, vault: {}, log: [], day: '', today: 0, xp: 0, goal: 50, streak: 0, last: '', voice: '' };
var saved;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (saved) Object.keys(saved).forEach(function (k) { S[k] = saved[k]; });
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function ymd(offset) {
  var d = new Date(); d.setDate(d.getDate() + (offset || 0));
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
function log(t) { S.log.push({ time: new Date().toISOString(), event: t }); S.log = S.log.slice(-200); save(); }
function addXP(n) {
  if (S.day !== ymd()) { S.day = ymd(); S.today = 0; }
  if (S.last !== ymd()) { S.streak = S.last === ymd(-1) ? S.streak + 1 : 1; S.last = ymd(); }
  S.today += n; S.xp += n; save();
}

/* ---------- Helpers ---------- */
var view = { screen: 'home', u: 0, tab: null }, quiz = null, drill = null, card = null, pending = null, root, main, modal, toastTimer;
function $(s) { return root.querySelector(s); }
function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function en(v) { return '<bdi class="en" dir="ltr">' + esc(v) + '</bdi>'; }
function btn(label, act, arg, cls, off) {
  return '<button type="button" class="' + (cls || '') + '" data-a="' + act + '" data-v="' + esc(arg == null ? '' : arg) + '"' + (off ? ' disabled' : '') + '>' + label + '</button>';
}
function shuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function choices(words, w, col) {
  return shuffle([w[col]].concat(shuffle(words.filter(function (x) { return x !== w; })).slice(0, 2).map(function (x) { return x[col]; })));
}
function toast(t) {
  var el = $('#z-toast'); el.textContent = t; el.className = 'show';
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.className = ''; }, 2200);
}
function logo(size) { return '<img class="z-logo" alt="Zanvo" width="' + size + '" height="' + size + '" src="' + LOGO + '">'; }
function steps(i) { return Object.keys(STEPS).filter(function (k) { return k !== 'story' || UNITS[i].story; }); }
function done(i, k) { return !!(S.done[i] && S.done[i][k]); }
function open(i) { return i === 0 || done(i - 1, 'quiz'); }
function canEnter(i, k) { var s = steps(i), n = s.indexOf(k); return n === 0 || done(i, s[n - 1]) || done(i, k); }
function nextStep(i) { return steps(i).filter(function (k) { return !done(i, k); })[0]; }
function complete(k, xp) {
  var i = view.u;
  if (done(i, k)) return;
  (S.done[i] = S.done[i] || {})[k] = 1;
  addXP(xp); log('unit ' + (i + 1) + ' ' + k + ' done');
}

/* ---------- Speech ---------- */
var tts = window.speechSynthesis;
function voices() { return tts ? tts.getVoices().filter(function (v) { return /^en/i.test(v.lang); }) : []; }
function stop() { if (tts) tts.cancel(); }
function speak(text, rate) {
  if (!tts || !window.SpeechSynthesisUtterance) return toast('ئەم ئامێرە دەنگی نییە');
  stop();
  var u = new SpeechSynthesisUtterance(text);
  var v = voices().filter(function (x) { return x.voiceURI === S.voice; })[0];
  if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-US'; u.rate = rate;
  tts.speak(u);
}
function audio(t) {
  return '<div class="row" dir="rtl">' + btn('▶ ئاسایی', 'say', t) + btn('هێواش', 'slow', t) + btn('■ وەستان', 'stop') + '</div>';
}

/* ---------- Screens ---------- */
function home() {
  var today = S.day === ymd() ? S.today : 0, streak = S.last === ymd() || S.last === ymd(-1) ? S.streak : 0;
  var due = dueWords().length;
  return '<section class="goal"><div class="between"><b>ئامانجی ئەمڕۆ</b>' + en(today + ' / ' + S.goal + ' XP') + '</div>' +
    '<progress max="' + S.goal + '" value="' + Math.min(today, S.goal) + '"></progress><small>ڕۆژی بەردەوام: ' + en(streak) + '</small></section>' +
    btn('پێداچوونەوەی هەڵەکان (' + en(due) + ')', 'review', '', 'wide') +
    '<h2>ئاستی ' + en('A1') + '</h2><ol class="path">' + UNITS.map(function (u, i) {
      return '<li class="' + (done(i, 'quiz') ? 'ok' : '') + '">' + btn('<i>' + (i + 1) + '</i><span><b>' + esc(u.ku) + '</b><small>' + en(u.title) + '</small></span>' + (open(i) ? '' : '<em>قفڵە</em>'), 'unit', i, 'node', !open(i)) + '</li>';
    }).join('') + '</ol>' +
    ['A2', 'B1', 'B2', 'C1', 'C2'].map(function (l) { return '<div class="card between muted">' + en(l) + '<span>چاوەڕوان</span></div>'; }).join('');
}
function unit() {
  var i = view.u, u = UNITS[i], tab = view.tab, locked = quizLive(), next = nextStep(i);
  var head = btn('گەڕانەوە', 'home', '', 'link') + '<h2>' + esc(u.ku) + ' <small>' + en(u.title) + '</small></h2><nav class="tabs">' +
    steps(i).map(function (k) {
      return btn(STEPS[k] + (done(i, k) ? ' ✓' : ''), 'tab', k, k === tab ? 'on' : '', (locked && k !== 'quiz') || !canEnter(i, k));
    }).join('') + '</nav>';
  if (!tab) {
    return head + '<div class="card"><p>' + (next ? 'هەنگاوی دواتر: <b>' + STEPS[next] + '</b>' : 'ئەم یەکەیەت تەواو کرد. دەست خۆش!') + '</p>' +
      (next ? btn('دەستپێبکە', 'tab', next, 'main') : (i + 1 < UNITS.length ? btn('یەکەی دواتر', 'unit', i + 1, 'main') : btn('گەڕانەوە بۆ سەرەتا', 'home', '', 'main'))) + '</div>';
  }
  return head + PANELS[tab](u);
}
var PANELS = {
  learn: function (u) {
    return u.words.map(function (w) {
      return '<article class="card"><div class="between">' + btn('▶', 'say', w[0], 'round') + '<div class="en" dir="ltr"><b class="big">' + esc(w[0]) + '</b><small>/' + esc(w[1]) + '/</small></div></div><p>' + esc(w[2]) + '</p><p class="en" dir="ltr">' + esc(w[3]) + '</p></article>';
    }).join('') + btn('تەواوم کرد', 'finish', 'learn', 'main');
  },
  listen: function (u) {
    return '<p>گوێ بگرە، دووبارەی بکەرەوە، پاشان وشەکە ببینە.</p>' + u.words.map(function (w) {
      return '<div class="card">' + audio(w[3]) + '<details><summary>دەقەکە ببینە</summary><p class="en" dir="ltr">' + esc(w[3]) + '</p></details></div>';
    }).join('') + btn('تەواوم کرد', 'finish', 'listen', 'main');
  },
  drill: function (u) {
    var w = u.words[drill.n];
    if (!w) return '<div class="card"><p>ڕاهێنانەکە تەواو بوو.</p>' + btn('بڕۆ بۆ تاقیکردنەوە', 'tab', 'quiz', 'main') + '</div>';
    var gap = w[3].replace(new RegExp(w[0], 'i'), '_____');
    return '<div class="card"><small>' + en((drill.n + 1) + ' / ' + u.words.length) + '</small><p class="en big" dir="ltr">' + esc(gap) + '</p><p>' + esc(w[2]) + '</p>' +
      drill.opts.map(function (o) { return btn(en(o), 'pick', o, 'opt' + (drill.picked === o ? (o === w[0] ? ' right' : ' wrong') : '')); }).join('') +
      btn('هەنگاوی دواتر', 'drillNext', '', 'main', drill.picked !== w[0]) + '</div>';
  },
  quiz: function (u) {
    if (quiz.n >= quiz.q.length) {
      var pct = Math.round(quiz.score / quiz.q.length * 100), pass = pct >= 60;
      return '<div class="card center"><b class="huge">' + en(pct + '%') + '</b><p>' + (pass ? 'دەرچوویت!' : 'بۆ دەرچوون ' + en('60%') + ' پێویستە. دووبارە هەوڵ بدە.') + '</p>' +
        (pass ? btn('هەنگاوی دواتر', 'close', '', 'main') : '') + btn('دووبارەکردنەوە', 'retry', '', pass ? 'wide' : 'main') + '</div>';
    }
    var q = quiz.q[quiz.n], a = q.w[q.col];
    return '<div class="card"><small>' + en((quiz.n + 1) + ' / ' + quiz.q.length) + '</small><p class="big">' + (q.col === 2 ? en(q.w[0]) : esc(q.w[2])) + '</p>' +
      q.opts.map(function (o) {
        var c = quiz.picked === null ? '' : o === a ? ' right' : o === quiz.picked ? ' wrong' : '';
        return btn(q.col === 0 ? en(o) : esc(o), 'answer', o, 'opt' + c, quiz.picked !== null);
      }).join('') + btn('هەنگاوی دواتر', 'quizNext', '', 'main', quiz.picked === null) + '</div>';
  },
  story: function (u) {
    return '<div class="card"><p class="en big" dir="ltr">' + esc(u.story[0]) + '</p>' + audio(u.story[0]) + '<details><summary>وەرگێڕان</summary><p>' + esc(u.story[1]) + '</p></details></div>' +
      btn('تەواوم کرد', 'finish', 'story', 'main');
  }
};
function dueWords() { return Object.keys(S.vault).filter(function (k) { return S.vault[k].due <= Date.now(); }); }
function miss(w) { S.vault[w[0]] = { ku: w[2], box: 0, due: Date.now() }; save(); }
function review() {
  var k = dueWords()[0];
  var head = btn('گەڕانەوە', 'home', '', 'link') + '<h2>پێداچوونەوەی هەڵەکان</h2>';
  if (!k) return head + '<div class="card"><p>ئێستا هیچ وشەیەک بۆ پێداچوونەوە نییە. وشە هەڵەکانت لێرە دەردەکەون.</p></div>';
  return head + '<div class="card center"><p class="big">' + esc(S.vault[k].ku) + '</p>' + (card === k
    ? '<p class="en huge" dir="ltr">' + esc(k) + '</p>' + audio(k) + btn('دەمزانی', 'knew', k, 'main') + btn('نەمزانی', 'forgot', k, 'wide')
    : btn('وەڵام ببینە', 'reveal', k, 'main')) + '</div>';
}
function about() {
  return btn('گەڕانەوە', 'home', '', 'link') + '<div class="card center">' + logo(96) + '<h2>' + en('Zanvo') + '</h2><p>فێربوونی ئینگلیزی بە کوردی، ئاستی ' + en('A1') + '.</p><p>کۆی خاڵەکان: ' + en(S.xp + ' XP') + '</p><small>فۆنتی ' + en('Vazirmatn (OFL)') + ' · وەشانی ' + en('2.0.0') + '</small></div>';
}
function render(top) {
  var y = main.scrollTop;
  main.innerHTML = view.screen === 'unit' ? unit() : view.screen === 'review' ? review() : view.screen === 'about' ? about() : home();
  main.scrollTop = top ? 0 : y;
}

/* ---------- Settings and dialogs ---------- */
function sheet(html) { modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>'; modal.style.display = 'flex'; }
function shut() { modal.style.display = 'none'; modal.innerHTML = ''; pending = null; }
function settings() {
  sheet('<div class="between"><div class="row">' + logo(36) + '<b>ڕێکخستنەکان</b></div>' + btn('داخستن', 'shut') + '</div>' +
    '<label>دەنگی ئینگلیزی<select id="z-voice" dir="ltr"><option value="">Default</option>' + voices().map(function (v) {
      return '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === S.voice ? ' selected' : '') + '>' + esc(v.name + ' (' + v.lang + ')') + '</option>';
    }).join('') + '</select></label>' + audio('Hello, welcome to Zanvo.') +
    '<label>ئامانجی ڕۆژانە<select id="z-goal" dir="ltr">' + [20, 50, 100].map(function (g) { return '<option' + (g === S.goal ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label>' +
    '<h3>تۆماری چالاکی</h3><div class="log" dir="ltr">' + (S.log.slice(-20).reverse().map(function (l) { return '<small>' + esc(l.time.slice(0, 16).replace('T', ' ') + '  ' + l.event) + '</small>'; }).join('') || '<small>—</small>') + '</div>' +
    '<div class="row">' + btn('هەناردەکردن', 'export') + btn('سڕینەوەی تۆمار', 'clear') + '</div><div id="z-out"></div>');
}
/* Runs go() at once, or after a simple confirmation if a quiz is in progress */
function quizLive() { return view.screen === 'unit' && view.tab === 'quiz' && quiz && quiz.n < quiz.q.length; }
function leave(go) {
  if (!quizLive()) return go();
  sheet('<p>دەتەوێت تاقیکردنەوەکە جێبهێڵیت؟</p>' + btn('بەردەوام بە', 'shut', '', 'main') + btn('جێیبهێڵە', 'quit', '', 'wide'));
  pending = function () { quiz = null; view.tab = null; go(); };
}
function go(screen) { stop(); view.screen = screen; view.tab = null; card = null; render(true); }
function startQuiz() {
  var words = UNITS[view.u].words;
  quiz = { n: 0, score: 0, picked: null, q: shuffle(words).map(function (w, i) { var col = i % 2 ? 0 : 2; return { w: w, col: col, opts: choices(words, w, col) }; }) };
}
function setTab(k) {
  if (!canEnter(view.u, k) || (quizLive() && k === 'quiz')) return;
  stop(); view.tab = k;
  if (k === 'quiz') startQuiz();
  if (k === 'drill') { var w = UNITS[view.u].words; drill = { n: 0, picked: null, opts: choices(w, w[0], 0) }; }
  render(true);
}

var ACT = {
  home: function () { leave(function () { go('home'); }); },
  about: function () { leave(function () { go('about'); }); },
  review: function () { go('review'); },
  unit: function (v) { if (open(+v)) { view.u = +v; go('unit'); } },
  tab: setTab,
  settings: settings,
  shut: shut,
  quit: function () { var p = pending; shut(); if (p) p(); },
  say: function (v) { speak(v, 0.95); },
  slow: function (v) { speak(v, 0.6); },
  stop: stop,
  finish: function (k) { stop(); complete(k, 10); view.tab = null; render(true); toast(STEPS[k] + ' تەواو بوو ✓'); },
  close: function () { view.tab = null; render(true); },
  pick: function (v) {
    var w = UNITS[view.u].words[drill.n];
    drill.picked = v;
    if (v !== w[0]) { miss(w); toast('دووبارە هەوڵ بدە'); }
    render();
  },
  drillNext: function () {
    var words = UNITS[view.u].words, w = words[++drill.n];
    drill.picked = null;
    if (w) drill.opts = choices(words, w, 0); else complete('drill', 10);
    render(true);
  },
  answer: function (v) {
    if (quiz.picked !== null) return;
    var q = quiz.q[quiz.n];
    quiz.picked = v;
    if (v === q.w[q.col]) quiz.score++; else miss(q.w);
    render();
  },
  quizNext: function () {
    quiz.n++; quiz.picked = null;
    if (quiz.n === quiz.q.length) {
      var pct = Math.round(quiz.score / quiz.q.length * 100);
      log('unit ' + (view.u + 1) + ' quiz ' + pct + '%');
      if (pct >= 60) complete('quiz', 20);
    }
    render(true);
  },
  retry: function () { startQuiz(); render(true); },
  reveal: function (k) { card = k; render(); },
  knew: function (k) {
    var c = S.vault[k], wait = [1, 3, 7, 14][c.box];
    if (wait) { c.box++; c.due = Date.now() + wait * 864e5; } else delete S.vault[k];
    card = null; addXP(2); log('review ' + k); render(true);
  },
  forgot: function (k) { S.vault[k].box = 0; S.vault[k].due = Date.now() + 6e5; card = null; save(); render(true); },
  clear: function () { S.log = []; save(); settings(); toast('تۆمارەکە سڕایەوە'); },
  export: function () {
    var json = JSON.stringify(S.log, null, 2), a = document.createElement('a');
    var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.href = url; a.download = 'zanvo-activity-log.json';
    modal.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    /* WebView fallback: copyable text */
    $('#z-out').innerHTML = '<p>ئەگەر فایلەکە دانەبەزی، ئەمە کۆپی بکە:</p><textarea dir="ltr" rows="5" readonly>' + esc(json) + '</textarea>';
  }
};

/* ---------- Boot ---------- */
var CSS = "@font-face{font-family:Vazirmatn;src:url('./assets/Vazirmatn.ttf') format('truetype');font-display:swap}" +
'#z-root{--bg:#eef4f3;--card:#fff;--ink:#132b33;--soft:#55707a;--line:#cfdedd;--main:#08766d;--sun:#f2ae1c;position:fixed;inset:0;height:100vh;height:100dvh;z-index:2147483647;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font:16px/1.7 Vazirmatn,Tahoma,sans-serif;direction:rtl;text-align:right}' +
'@media(prefers-color-scheme:dark){#z-root{--bg:#0d1d22;--card:#152c33;--ink:#e8f3f2;--soft:#9db8bc;--line:#2b474f;--main:#0e8a7f;color-scheme:dark}}' +
'#z-root *{box-sizing:border-box}#z-root .en{font-family:Inter,system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;unicode-bidi:isolate;text-align:left}' +
'#z-root header{display:flex;justify-content:space-between;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 14px 8px;border-bottom:1px solid var(--line);background:var(--card)}' +
'#z-root main{flex:1;min-height:0;overflow-y:auto;padding:14px 14px calc(32px + env(safe-area-inset-bottom));width:100%;max-width:620px;margin:auto}' +
'#z-root button,#z-root select,#z-root textarea{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 12px;min-height:44px}' +
'#z-root button{cursor:pointer}#z-root button:disabled{opacity:.45;cursor:default}#z-root :focus-visible{outline:3px solid var(--sun)}' +
'#z-root button.main{background:var(--main);color:#fff;border:0;width:100%;margin-top:12px;font-weight:700}#z-root .wide,#z-root .opt{width:100%;margin-top:8px}#z-root button.link{border:0;background:none;padding:0}' +
'#z-root button.on{border:2px solid var(--main);font-weight:700}#z-root button.right{border:2px solid #1c9a52;background:#1c9a5230}#z-root button.wrong{border:2px solid #d34a3c;background:#d34a3c30}' +
'#z-root .card,#z-root .goal{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-top:10px;overflow-wrap:anywhere}#z-root .goal{border-inline-start:6px solid var(--sun)}' +
'#z-root .between,#z-root .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#z-root .between{justify-content:space-between}' +
'#z-root small{display:block;color:var(--soft)}#z-root .muted{opacity:.6}#z-root .center{text-align:center}#z-root p.en.center{text-align:center}#z-root .big{font-size:1.35rem}#z-root .huge{display:block;font-size:2.4rem;text-align:center}' +
'#z-root progress{width:100%;height:12px;accent-color:var(--sun)}#z-root .tabs{display:flex;flex-wrap:wrap;gap:6px}#z-root .tabs button{flex:1 0 30%}' +
'#z-root .path{list-style:none;margin:0;padding:0}#z-root .path li{position:relative;padding:5px 0}#z-root .path li:not(:last-child):after{content:"";position:absolute;right:31px;bottom:-5px;height:10px;width:3px;background:var(--main)}' +
'#z-root .node{display:flex;align-items:center;gap:12px;width:100%;text-align:right}#z-root .node i{font:700 15px Inter,system-ui,sans-serif;width:38px;height:38px;line-height:38px;text-align:center;border-radius:50%;border:2px solid var(--main)}#z-root .ok i{background:var(--sun);border-color:var(--sun);color:#132b33}#z-root .node span{flex:1}#z-root .node em{font-style:normal;color:var(--soft)}' +
'#z-root .round{border-radius:50%;width:48px;height:48px}#z-root label{display:block;margin-top:10px}#z-root select,#z-root textarea{width:100%}' +
'#z-root #settings-modal{position:absolute;inset:0;z-index:20;display:none;align-items:flex-end;justify-content:center;background:#0009;margin:0;padding:0;width:auto;height:auto;max-width:none;transform:none;opacity:1;visibility:visible}' +
'#z-root .sheet{background:var(--bg);width:100%;max-width:620px;max-height:88%;overflow-y:auto;padding:16px 16px calc(20px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0}#z-root .log{max-height:130px;overflow:auto;text-align:left;margin-bottom:8px}' +
'#z-root #z-toast{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:30;background:var(--ink);color:var(--bg);padding:8px 16px;border-radius:20px;white-space:nowrap;opacity:0;pointer-events:none}#z-root #z-toast.show{opacity:1}';

function boot() {
  var style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  modal = document.getElementById('settings-modal') || document.createElement('div');
  modal.id = 'settings-modal'; modal.className = ''; modal.removeAttribute('style'); modal.removeAttribute('hidden'); modal.innerHTML = '';
  root = document.createElement('div');
  root.id = 'z-root'; root.lang = 'ckb'; root.dir = 'rtl';
  root.innerHTML = '<header>' + btn('<span class="row">' + logo(36) + '<b class="en">Zanvo</b></span>', 'about', '', 'link') + btn('ڕێکخستن', 'settings') + '</header><main></main><div id="z-toast" role="status"></div>';
  root.appendChild(modal);
  document.body.appendChild(root);
  main = $('main');

  /* Image error does not bubble, so listen in capture phase */
  root.addEventListener('error', function (e) {
    var img = e.target;
    if (img.className !== 'z-logo') return;
    var s = img.width || 36, box = document.createElement('span');
    box.innerHTML = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-label="Zanvo"><rect width="40" height="40" rx="10" fill="#08766d"/><path d="M12 12h16L12 28h16" fill="none" stroke="#fff" stroke-width="4"/></svg>';
    img.replaceWith(box.firstChild);
  }, true);
  root.querySelectorAll('.z-logo').forEach(function (i) { i.src = LOGO; });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]');
    if (b && !b.disabled && ACT[b.getAttribute('data-a')]) ACT[b.getAttribute('data-a')](b.getAttribute('data-v'));
  });
  root.addEventListener('change', function (e) {
    if (e.target.id === 'z-voice') S.voice = e.target.value;
    if (e.target.id === 'z-goal') S.goal = +e.target.value;
    save(); render();
  });
  if (tts) {
    tts.getVoices();
    if (tts.addEventListener) tts.addEventListener('voiceschanged', function () { if ($('#z-voice')) settings(); });
  }
  window.addEventListener('pagehide', stop);
  render(true);

  /* Splash stays in the DOM; it is only hidden */
  var splash = document.getElementById('zanvo-splash-overlay');
  if (splash) setTimeout(function () { splash.style.display = 'none'; }, 1200);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
