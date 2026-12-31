(function () {
'use strict';
if (window.ZanvoSRSArena) return;

const KEY = 'zanvo_srs_arena_v80', XPKEY = 'zanvo_v64_gamify', QUOTA = 30;
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => new Date().toLocaleDateString('en-CA');

/* ---------- Lexicon: en|ipa|ku|example|collocation|wrong form ---------- */
const VOCAB = `water|ˈwɔːtə|ئاو|I drink water.|a glass of water|one water are cold
bread|bred|نان|We eat bread.|fresh bread|a bread
apple|ˈæpəl|سێو|She has an apple.|a red apple|a apple
book|bʊk|کتێب|This is my book.|read a book|I have book
house|haʊs|خانوو|Their house is big.|at home|go to home
school|skuːl|قوتابخانە|He goes to school.|after school|go to school with foot
teacher|ˈtiːtʃə|مامۆستا|My teacher is kind.|an English teacher|She is teacher
mother|ˈmʌðə|دایک|My mother cooks.|mother tongue|the my mother
father|ˈfɑːðə|باوک|His father works.|father and son|father of him
brother|ˈbrʌðə|برا|I have a brother.|older brother|big brothers of me
sister|ˈsɪstə|خوشک|Her sister is nine.|younger sister|sister of she
friend|frend|هاوڕێ|Ali is my friend.|best friend|my friend's are here
family|ˈfæməli|خێزان|My family is large.|family member|my family are five person
child|tʃaɪld|منداڵ|The child is happy.|only child|two childs
man|mæn|پیاو|That man is tall.|young man|two mans
woman|ˈwʊmən|ژن|The woman is a doctor.|business woman|two womans
city|ˈsɪti|شار|Erbil is a city.|city centre|two citys
street|striːt|شەقام|The street is quiet.|cross the street|cross from street the
car|kɑː|ئۆتۆمبێل|His car is new.|drive a car|go with car
food|fuːd|خواردن|The food is good.|fast food|many foods are cheap
milk|mɪlk|شیر|The baby drinks milk.|a cup of milk|a milk
tea|tiː|چا|I like tea.|make tea|do tea
coffee|ˈkɒfi|قاوە|He wants coffee.|black coffee|strong of coffee
morning|ˈmɔːnɪŋ|بەیانی|I run in the morning.|this morning|in morning
night|naɪt|شەو|Good night.|at night|in night
day|deɪ|ڕۆژ|It is a nice day.|every day|everyday I go
week|wiːk|هەفتە|See you next week.|last week|the week next
month|mʌnθ|مانگ|May is a month.|next month|two month
year|jɪə|ساڵ|I am ten years old.|new year|I have ten years
time|taɪm|کات|What time is it?|on time|how is the time
money|ˈmʌni|پارە|I need money.|save money|moneys
work|wɜːk|کار|I start work at eight.|go to work|a work
big|bɪɡ|گەورە|A big dog.|a big city|a dog big
small|smɔːl|بچووک|A small room.|a small child|more small
good|ɡʊd|باش|This is a good idea.|good at maths|good in maths
bad|bæd|خراپ|Bad weather today.|bad news|a bad news
happy|ˈhæpi|دڵخۆش|They are happy.|happy birthday|they happy
tired|ˈtaɪəd|ماندوو|I am tired.|very tired|I have tired
hungry|ˈhʌŋɡri|برسی|Are you hungry?|feel hungry|I have hunger
cold|kəʊld|سارد|It is cold.|cold water|is cold
hot|hɒt|گەرم|The soup is hot.|hot day|I am hot food
go|ɡəʊ|ڕۆیشتن|We go by bus.|go home|he gos
come|kʌm|هاتن|Come here, please.|come back|he come
eat|iːt|خواردن (فرمان)|They eat rice.|eat lunch|she eat
drink|drɪŋk|خواردنەوە|Drink some water.|drink tea|he drink
sleep|sliːp|خەوتن|I sleep early.|go to sleep|I am sleep
speak|spiːk|قسەکردن|I speak Kurdish.|speak English|speak with English
thank you|ˈθæŋk juː|سوپاس|Thank you for your help.|thank you very much|thanks you
three|θriː|سێ|I have three pens.|three times|three pen
think|θɪŋk|بیرکردنەوە|I think so.|think about|I am think
very|ˈveri|زۆر|It is very good.|very much|I very like it
village|ˈvɪlɪdʒ|گوند|She lives in a village.|a small village|in village
shop|ʃɒp|دوکان|The shop is open.|go shopping|go to shopping
chair|tʃeə|کورسی|Sit on the chair.|a wooden chair|sit in the floor chair`;

const BRIDGE = `How are you?|haʊ ɑː juː|چۆنی؟
My name is Sara.|maɪ neɪm ɪz ˈsɑːrə|ناوم سارایە.
I am from Kurdistan.|aɪ əm frəm ˌkɜːdɪˈstɑːn|من خەڵکی کوردستانم.
Where do you live?|weə də juː lɪv|لە کوێ دەژیت؟
How old are you?|haʊ əʊld ɑː juː|تەمەنت چەندە؟
Nice to meet you.|naɪs tə miːt juː|خۆشحاڵم بە ناسینت.
What is this?|wɒt ɪz ðɪs|ئەمە چییە؟
I don't understand.|aɪ dəʊnt ˌʌndəˈstænd|تێناگەم.
Can you help me?|kən juː help miː|دەتوانیت یارمەتیم بدەیت؟
How much is it?|haʊ mʌtʃ ɪz ɪt|نرخی چەندە؟`;

const NOTES = { vocab: 'وشەکە لە ڕستەدا بڵێ.', bridge: 'دەستەواژەکە وەک یەک پارچە لەبەر بکە.', a0: 'دەنگەکە گوێ لێ بگرە و دووبارەی بکەوە.', '3rd-s': 'لەگەڵ he/she کردارەکە s وەردەگرێت.', negation: 'ڕستەی نەرێ: do not / does not + کرداری سادە.', present: 'کاتی ئێستای سادە: بۆ خوو و ڕاستی.' };

const cards = [], byId = new Map();
function add(c) { if (!c || !c.id || !c.en || byId.has(c.id)) return false; c = Object.assign({ ipa: '', ku: '', ex: c.en, col: '', trap: '', level: 'A1', tag: 'vocab' }, c); byId.set(c.id, c); cards.push(c); return true; }

/* A0: letters and numbers */
'eɪ biː siː diː iː ef dʒiː eɪtʃ aɪ dʒeɪ keɪ el em en əʊ piː kjuː ɑː es tiː juː viː ˈdʌbəljuː eks waɪ zed'.split(' ').forEach((ipa, i) => {
  const L = String.fromCharCode(65 + i); add({ id: 'a0-' + L, en: L, ipa, ku: 'پیتی ' + L, level: 'A0', tag: 'a0', col: L + ' ' + L.toLowerCase() });
});
'one:wʌn:یەک two:tuː:دوو three:θriː:سێ four:fɔː:چوار five:faɪv:پێنج six:sɪks:شەش seven:ˈsevən:حەوت eight:eɪt:هەشت nine:naɪn:نۆ ten:ten:دە'.split(' ').forEach(x => {
  const [en, ipa, ku] = x.split(':'); add({ id: 'a0-n-' + en, en, ipa, ku, level: 'A0', tag: 'a0' });
});
BRIDGE.split('\n').forEach((l, i) => { const [en, ipa, ku] = l.split('|'); add({ id: 'br-' + i, en, ipa, ku, level: 'A0', tag: 'bridge' }); });
const phon = ipa => /[θð]/.test(ipa) ? '/θ ð/' : /ŋ/.test(ipa) ? '/ŋ/' : /v/.test(ipa) ? '/v/' : /ʃ/.test(ipa) ? '/ʃ tʃ/' : /iː|ɪ/.test(ipa) ? '/iː ɪ/' : '';
VOCAB.split('\n').forEach(l => { const [en, ipa, ku, ex, col, trap] = l.split('|'); add({ id: 'v-' + en, en, ipa, ku, ex, col, trap, ph: phon(ipa) }); });

/* Grammar sentences: 11 verbs × 6 subjects × affirmative/negative */
const SUBJ = [['I','من','م'],['You','تۆ','یت'],['He','ئەو (نێر)','ێت'],['She','ئەو (مێ)','ێت'],['We','ئێمە','ین'],['They','ئەوان','ن']];
const VERBS = [['write','writes','نووس','a letter','نامەیەک'],['buy','buys','کڕ','bread','نان'],['sell','sells','فرۆش','cars','ئۆتۆمبێل'],['see','sees','بین','birds','باڵندە'],['hear','hears','بیست','music','مۆسیقا'],['know','knows','زان','the answer','وەڵامەکە'],['send','sends','نێر','emails','ئیمەیڵ'],['bring','brings','هێن','coffee','قاوە'],['ask','asks','پرس','a question','پرسیارێک'],['study','studies','خوێن','English','ئینگلیزی'],['wear','wears','پۆش','a hat','کڵاوێک']];
VERBS.forEach(([v, vs, stem, obj, kobj]) => SUBJ.forEach(([s, ks, end]) => [false, true].forEach(neg => {
  const third = s === 'He' || s === 'She';
  const en = `${s} ${neg ? (third ? 'does not ' : 'do not ') + v : (third ? vs : v)} ${obj}.`;
  const trap = `${s} ${neg ? (third ? 'do not ' + v : 'does not ' + v) : (third ? v : vs)} ${obj}.`;
  add({ id: `g-${v}-${s}-${+neg}`, en, ku: `${ks} ${kobj} ${neg ? 'نا' : 'دە'}${stem}${end}.`, col: `${v} ${obj}`, trap, tag: neg ? 'negation' : third ? '3rd-s' : 'present' });
})));

/* ---------- State ---------- */
let S = { srs: {}, stats: {}, mistakes: [], day: '', done: 0, rate: 1, accent: 'en-US' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('پاشەکەوتکردن سەرکەوتوو نەبوو'); } };
const roll = () => { if (S.day !== today()) { S.day = today(); S.done = 0; } };
function record(c, ok) {
  [c.tag, c.ph].filter(Boolean).forEach(t => { const x = S.stats[t] || (S.stats[t] = [0, 0]); x[ok ? 0 : 1]++; });
}
function addXP(n) {
  try { const g = JSON.parse(localStorage.getItem(XPKEY)); if (g && typeof g.xp === 'number') { g.xp += n; localStorage.setItem(XPKEY, JSON.stringify(g)); } } catch (e) {}
  window.dispatchEvent(new CustomEvent('zanvo:xp', { detail: { amount: n, source: 'srs-arena' } }));
}

/* ---------- SM-2 ---------- */
function sm2(prev, q) {
  const p = Object.assign({ ef: 2.5, reps: 0, ivl: 0, due: 0 }, prev);
  p.ef = Math.max(1.3, p.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (q < 3) { p.reps = 0; p.ivl = 0; p.due = Date.now() + 6e5; return p; }
  p.ivl = p.reps === 0 ? (q === 5 ? 4 : 1) : p.reps === 1 ? (q === 3 ? 3 : q === 5 ? 8 : 6) : Math.max(p.ivl + 1, Math.round(p.ivl * (q === 3 ? 1.2 : p.ef * (q === 5 ? 1.3 : 1))));
  p.reps++; p.due = Date.now() + p.ivl * 864e5; return p;
}
const dueList = () => cards.filter(c => S.srs[c.id] && S.srs[c.id].due <= Date.now()).sort((a, b) => S.srs[a.id].due - S.srs[b.id].due);
function queue() { roll(); const d = dueList(); return d.concat(cards.filter(c => !S.srs[c.id]).slice(0, Math.max(0, QUOTA - S.done - d.length))); }

/* ---------- Voice ---------- */
function toast(m) {
  let t = $('#zv80-toast');
  if (!t) { t = document.createElement('div'); t.id = 'zv80-toast'; t.setAttribute('role', 'status'); t.dir = 'rtl'; document.body.appendChild(t); }
  t.textContent = m; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 2800);
}
const synth = window.speechSynthesis;
if (synth) synth.getVoices();
function speak(texts) {
  if (!synth || !window.SpeechSynthesisUtterance) { toast('دەنگ لەم ئامێرەدا بەردەست نییە'); return false; }
  synth.cancel();
  [].concat(texts).forEach(text => {
    const u = new SpeechSynthesisUtterance(text); u.lang = S.accent; u.rate = S.rate;
    const v = synth.getVoices().find(v => v.lang.replace('_', '-') === S.accent); if (v) u.voice = v;
    u.onerror = e => { if (!/cancel|interrupt/.test(e.error)) toast('لێدانی دەنگ سەرکەوتوو نەبوو'); };
    synth.speak(u);
  });
  return true;
}
let rec = null;
function listen(target, out) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { out.textContent = 'ناسینەوەی دەنگ پشتگیری ناکرێت. بە خۆهەڵسەنگاندن ڕاهێنان بکە.'; return; }
  try {
    if (rec) rec.abort();
    rec = new R(); rec.lang = S.accent;
    const norm = s => s.toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);
    rec.onresult = e => { const said = e.results[0][0].transcript, h = norm(said), w = norm(target); out.textContent = `${said} — ${Math.round(w.filter(x => h.includes(x)).length / (w.length || 1) * 100)}%`; };
    rec.onerror = e => out.textContent = e.error === 'not-allowed' ? 'مۆڵەتی مایکرۆفۆن نەدرا' : 'دەنگەکە نەناسرایەوە، دووبارە هەوڵ بدە';
    out.textContent = 'گوێم لێیە…'; rec.start();
  } catch (e) { out.textContent = 'مایک دەستی پێ نەکرد'; }
}

/* ---------- UI ---------- */
const CSS = `#view-srs.zv-on>:not(#zv80){display:none!important}
#zv80,#zv80-stats{direction:rtl;box-sizing:border-box;color:inherit;font-size:15px}#zv80 *{box-sizing:border-box}
#zv80{display:flex;flex-direction:column;height:100%;min-height:0;max-height:100dvh;overflow:hidden;gap:8px;padding:8px}
#zv80 .pane{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
#zv80 .row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
#zv80 button,#zv80 select,#zv80-stats button{font:inherit;color:inherit;background:transparent;border:1px solid #0f8b8d;border-radius:8px;padding:8px 10px;min-height:40px}
#zv80 button[aria-pressed=true],#zv80-stats button{background:#0f8b8d;color:#fff}
#zv80 select option{color:#000}#zv80 .en{direction:ltr;unicode-bidi:isolate;text-align:center}
#zv80 .big{font-size:24px;font-weight:700;margin:10px 0}#zv80 progress{width:100%;height:6px;accent-color:#e0a100}
#zv80 .opt{display:block;width:100%;margin:6px 0}
#zv80-toast{position:fixed;z-index:99999;bottom:80px;left:16px;right:16px;padding:10px;border-radius:8px;background:#173f40;color:#fff;text-align:center}#zv80-toast[hidden]{display:none}`;

let root, tab = 'review', cur = null, shown = false, mode = 'k2e', level = 'A1', game = null;
const btn = (act, label, val, on) => `<button type="button" data-a="${act}" data-v="${esc(val == null ? '' : val)}"${on == null ? '' : ` aria-pressed="${on}"`}>${label}</button>`;
const voiceBar = () => `<div class="row"><select data-a="accent" aria-label="accent">${['en-US','en-GB'].map(a => `<option value="${a}"${a === S.accent ? ' selected' : ''}>${a === 'en-US' ? 'US' : 'UK'}</option>`).join('')}</select>${[0.55,0.75,1].map(r => btn('rate', r + 'x', r, r === S.rate)).join('')}</div>`;

function reviewHTML() {
  const q = queue(); cur = cur && q.includes(cur) ? cur : q[0];
  const head = `<div class="row">ماوە: ${dueList().length} | ئەمڕۆ: ${S.done}/${QUOTA}</div><progress max="${QUOTA}" value="${S.done}"></progress>`;
  if (!cur) return head + '<p>هیچ کارتێک نەماوە. سبەینێ بگەڕێوە یان یاری بکە.</p>';
  if (!shown) return head + `<p class="big" dir="rtl" style="text-align:center">${esc(cur.tag === 'a0' && cur.en.length === 1 ? cur.en : cur.ku)}</p><div class="row">${btn('flip','وەڵام پیشان بدە')}</div>`;
  const ivl = q => q === 1 ? '10 خولەک' : sm2(S.srs[cur.id], q).ivl + ' ڕۆژ';
  return head + `<p class="en big">${esc(cur.en)}</p><p class="en">${cur.ipa ? '/' + esc(cur.ipa) + '/' : ''}</p><p>${esc(cur.ku)}</p>
  <p class="en">${esc(cur.ex)}<br><small>${esc(cur.col)}</small></p><p>${NOTES[cur.tag] || ''}</p>${cur.trap ? `<p>هەڵەی باو: <bdi dir="ltr"><s>${esc(cur.trap)}</s></bdi></p>` : ''}
  <div class="row">${btn('say','🔊 گوێ بگرە',cur.ex)}${btn('mic','🎙 قسە بکە',cur.ex)}</div><p class="en" id="zv80-heard" aria-live="polite"></p>${voiceBar()}
  <div class="row">${['دەنگەکان ڕوون بوون','فشارم ڕاست دانا','بێ وەستان وتم'].map(x => `<label><input type="checkbox"> ${x}</label>`).join('')}</div>
  <div class="row">${[[1,'دووبارە'],[3,'سەخت'],[4,'باش'],[5,'ئاسان']].map(([q, l]) => btn('grade', `${l}<br><small>${ivl(q)}</small>`, q)).join('')}</div>`;
}
function arenaHTML() {
  if (game && !game.over) {
    const g = game;
    return `<div class="row">⏱ <b id="zv80-t">${g.left}</b> | خاڵ ${g.score} | کۆمبۆ ×${mult()} | ${g.n ? Math.round(g.ok / g.n * 100) : 100}%</div>
    <p class="big ${mode === 'k2e' ? '' : 'en'}" style="text-align:center">${mode === 'k2e' ? esc(g.c.ku) : mode === 'listen' ? btn('say','🔊 دووبارە',g.c.en) : 'Choose the correct form'}</p>
    ${g.opts.map((o, i) => `<button type="button" class="opt en" data-a="ans" data-v="${i}">${esc(o)}</button>`).join('')}`;
  }
  return `<div class="row">${[['k2e','کوردی ← ئینگلیزی'],['listen','گوێگرتن'],['error','دۆزینەوەی هەڵە']].map(([v, l]) => btn('mode', l, v, mode === v)).join('')}</div>
  <div class="row">${['A0','A1'].map(v => btn('level', v, v, level === v)).join('')}${btn('start','دەستپێکردنی 60 چرکە')}</div>
  ${game ? `<p style="text-align:center">خاڵ ${game.score} | وردی ${game.n ? Math.round(game.ok / game.n * 100) : 0}%</p>` : ''}${voiceBar()}
  <h4>تۆماری هەڵەکان</h4>${S.mistakes.map(id => byId.get(id)).filter(Boolean).map(c => `<p class="en">${esc(c.en)}</p>`).join('') || '<p>هێشتا هەڵە نییە.</p>'}`;
}
function render() {
  if (!root) return;
  root.innerHTML = `<div class="row">${btn('tab','پێداچوونەوە','review',tab === 'review')}${btn('tab','گۆڕەپانی خێرا','arena',tab === 'arena')}</div><div class="pane">${tab === 'review' ? reviewHTML() : arenaHTML()}</div>`;
  renderStats();
}
function renderStats() {
  const box = $('#zv80-stats'); if (!box) return;
  const weak = weakTags();
  box.innerHTML = `<h3>خاڵە لاوازەکان</h3>${weak.map(([t, ok, bad]) => `<p><bdi dir="ltr">${esc(t)}</bdi>: ${Math.round(bad / (ok + bad) * 100)}% هەڵە (${ok + bad})</p>`).join('') || '<p>هێشتا زانیاری بەس نییە.</p>'}${weak.length ? btn('weak','ڕاهێنان لەسەر لاوازەکان') : ''}`;
}
const weakTags = () => Object.entries(S.stats).map(([t, v]) => [t, v[0], v[1]]).filter(x => x[2]).sort((a, b) => b[2] / (b[1] + b[2]) - a[2] / (a[1] + a[2])).slice(0, 4);

/* ---------- Arena ---------- */
const mult = () => Math.min(5, 1 + (game.combo / 5 | 0));
function next() {
  const g = game;
  const pool = cards.filter(c => mode !== 'error' ? c.level === level : level === 'A0' ? c.tag === 'vocab' : c.tag !== 'vocab' && c.trap);
  g.c = shuffle(pool.filter(c => c !== g.c))[0];
  g.answer = g.c.en; let wrong;
  if (mode === 'error') {
    if (g.c.tag === 'vocab') g.answer = g.c.col;
    wrong = [g.c.trap];
  } else wrong = shuffle(pool.filter(c => c.en !== g.c.en && c.ku !== g.c.ku)).slice(0, 3).map(c => c.en);
  g.opts = shuffle([g.answer, ...wrong]);
  if (mode === 'listen') speak(g.c.en);
}
function start() {
  if (game) clearInterval(game.timer);
  game = { left: 60, end: Date.now() + 60000, score: 0, combo: 0, ok: 0, n: 0, over: false };
  game.timer = setInterval(() => {
    game.left = Math.max(0, Math.ceil((game.end - Date.now()) / 1000));
    const t = $('#zv80-t'); if (t) t.textContent = game.left;
    if (!game.left || document.hidden || !root.getClientRects().length) finish();
  }, 500);
  next();
}
function finish() {
  if (!game || game.over) return;
  clearInterval(game.timer); game.over = true; if (synth) synth.cancel();
  if (game.score) addXP(game.score); save(); render();
}
function answer(i) {
  const g = game; if (!g || g.over) return;
  if (Date.now() >= g.end) return finish();
  const ok = g.opts[i] === g.answer; g.n++; record(g.c, ok);
  if (ok) { g.ok++; g.combo++; g.score += mult(); }
  else {
    g.combo = 0; S.srs[g.c.id] = Object.assign(sm2(S.srs[g.c.id], 1), { due: Date.now() });
    S.mistakes = [g.c.id, ...S.mistakes.filter(x => x !== g.c.id)].slice(0, 30); toast('وەڵامی ڕاست: ' + g.answer);
  }
  save(); next(); render();
}

/* ---------- Events and mounting ---------- */
function act(e) {
  const el = e.target.closest('[data-a],[data-zv-speak]'); if (!el) return;
  if (el.dataset.zvSpeak) return speak(el.dataset.zvSpeak);
  if (!el.closest('#zv80,#zv80-stats')) return;
  const a = el.dataset.a, v = el.dataset.v;
  if ((a === 'accent') !== (e.type === 'change')) return;
  if (a === 'say') return speak(v);
  if (a === 'mic') return listen(v, $('#zv80-heard'));
  if (a === 'ans') return answer(+v);
  if (a === 'accent') S.accent = el.value;
  if (a === 'rate') S.rate = +v;
  if (a === 'tab') { finish(); tab = v; }
  if (a === 'mode') { mode = v; game = null; }
  if (a === 'level') level = v;
  if (a === 'start') start();
  if (a === 'flip') { shown = true; if (cur) speak(cur.en); }
  if (a === 'grade' && cur && shown) {
    roll(); S.srs[cur.id] = sm2(S.srs[cur.id], +v); S.done++; record(cur, +v > 1); addXP(+v > 1 ? 2 : 0); cur = null; shown = false;
  }
  if (a === 'weak') {
    const tags = weakTags().map(x => x[0]);
    shuffle(cards.filter(c => tags.includes(c.tag) || tags.includes(c.ph))).slice(0, 15).forEach(c => S.srs[c.id] = Object.assign({ ef: 2.5, reps: 0, ivl: 0 }, S.srs[c.id], { due: Date.now() }));
    finish(); tab = 'review'; cur = null; shown = false; toast('کارتە لاوازەکان خرانە ڕیزی پێداچوونەوە — بڕۆ بۆ بەشی SRS');
  }
  save(); render();
}
function mount() {
  if (!$('#zv80-css')) { const s = document.createElement('style'); s.id = 'zv80-css'; s.textContent = CSS; document.head.appendChild(s); }
  const srs = $('#view-srs'), stats = $('#view-stats'); let fresh = false;
  if (srs && !$('#zv80')) { root = document.createElement('div'); root.id = 'zv80'; srs.appendChild(root); srs.classList.add('zv-on'); fresh = true; }
  if (stats && !$('#zv80-stats')) { const d = document.createElement('div'); d.id = 'zv80-stats'; stats.appendChild(d); fresh = true; }
  if (fresh) render();
}
function onChange() { mount(); if (!game || game.over) { if (!shown) render(); else renderStats(); } }

function init() {
  mount();
  document.addEventListener('click', act); document.addEventListener('change', act);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { finish(); if (rec) rec.abort(); } });
  window.addEventListener('zanvo:change', onChange);
  if (window.ZanvoCore && typeof window.ZanvoCore.on === 'function') window.ZanvoCore.on('change', onChange);
}
window.ZanvoSRSArena = {
  mount, speak,
  addCards(list) { const n = (list || []).filter(add).length; render(); return n; },
  count: () => cards.length
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
