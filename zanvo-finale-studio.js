/* ==========================================================================
   Zanvo Pro — Finale Studio (zanvo-finale-studio.js)
   Features:
   1. Easy Studio Mode UI Toggle (Clean, High-Contrast, Single-Screen Safe)
   2. Rich Bilingual Lexicon (Search, Filter, Favorites, Slow/Normal TTS, SRS)
   3. Historical Stories Studio (Bilingual, Narration, Quiz)
   4. Multi-Game Arcade (Speed Blitz, IPA Sniper, Scramble, Spot-the-Trap)
   5. Resilient Audio Lab (Queue, Rate/Pitch Controls, Custom Text Speaker)
   Compatible with: zanvo_unified_v61, zanvo_v64_gamify, #a1-lessons-list
   ========================================================================== */

(function (global) {
  'use strict';

  var FINALE_KEY = 'zanvo_finale_v82';

  function defaultState() {
    return {
      easyMode: false,
      activeTab: 'lexicon', // 'lexicon' | 'stories' | 'arcade' | 'audio'
      favorites: {},
      srsAdded: {},
      highScore: 0,
      gamesPlayed: 0,
      storiesRead: {},
      audioRate: 0.72,
      audioPitch: 1.0
    };
  }

  function readState() {
    try {
      var raw = global.localStorage.getItem(FINALE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return Object.assign(defaultState(), parsed || {});
    } catch (e) {
      return defaultState();
    }
  }

  function writeState(st) {
    try {
      global.localStorage.setItem(FINALE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function notify(msg) {
    if (global.ZanvoCore && typeof global.ZanvoCore.showToast === 'function') {
      global.ZanvoCore.showToast(msg);
    }
  }

  function awardXp(amount, reason) {
    if (global.ZanvoCore && typeof global.ZanvoCore.addXp === 'function') {
      global.ZanvoCore.addXp(amount, reason || 'finale-studio');
    }
  }

  /* ===================== AUDIO ENGINE ===================== */
  function speakText(text, customRate, customPitch) {
    if (!text) return;
    if (!('speechSynthesis' in global)) {
      notify('دەنگ (TTS) لەم وێبگەڕەدا بەردەست نییە.');
      return;
    }
    var st = readState();
    try {
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = typeof customRate === 'number' ? customRate : (st.audioRate || 0.72);
      u.pitch = typeof customPitch === 'number' ? customPitch : (st.audioPitch || 1.0);
      global.speechSynthesis.speak(u);
    } catch (e) {
      notify('کێشەیەک لە خوێندنەوەی دەنگ ڕوویدا.');
    }
  }

  /* ===================== LEXICON DATABASE ===================== */
  var LEXICON = [
    // A0 Foundations
    { id: 'lx-01', lvl: 'A0', cat: 'Daily', en: 'morning', ipa: '/ˈmɔːr.nɪŋ/', ku: 'بەیانی', ex: 'Good morning, my friend!' },
    { id: 'lx-02', lvl: 'A0', cat: 'Daily', en: 'water', ipa: '/ˈwɔː.tər/', ku: 'ئاو', ex: 'I drink clean water every day.' },
    { id: 'lx-03', lvl: 'A0', cat: 'Daily', en: 'bread', ipa: '/brɛd/', ku: 'نان', ex: 'We buy fresh bread in the morning.' },
    { id: 'lx-04', lvl: 'A0', cat: 'Daily', en: 'family', ipa: '/ˈfæm.ə.li/', ku: 'خێزان', ex: 'My family lives in Kalar.' },
    { id: 'lx-05', lvl: 'A0', cat: 'Daily', en: 'friend', ipa: '/frɛnd/', ku: 'هاوڕێ', ex: 'He is my best friend.' },
    { id: 'lx-06', lvl: 'A0', cat: 'Daily', en: 'house', ipa: '/haʊs/', ku: 'خانوو / ماڵ', ex: 'Our house has a small garden.' },
    { id: 'lx-07', lvl: 'A0', cat: 'Daily', en: 'school', ipa: '/skuːl/', ku: 'قوتابخانە', ex: 'The children walk to school.' },
    { id: 'lx-08', lvl: 'A0', cat: 'Daily', en: 'book', ipa: '/bʊk/', ku: 'کتێب', ex: 'This English book is easy.' },
    { id: 'lx-09', lvl: 'A0', cat: 'Daily', en: 'time', ipa: '/taɪm/', ku: 'کات', ex: 'What time is it now?' },
    { id: 'lx-10', lvl: 'A0', cat: 'Daily', en: 'today', ipa: '/təˈdeɪ/', ku: 'ئەمڕۆ', ex: 'Today is sunny and warm.' },
    // A1 Core
    { id: 'lx-11', lvl: 'A1', cat: 'Travel', en: 'ticket', ipa: '/ˈtɪk.ɪt/', ku: 'بلیتی سەفەر', ex: 'I need a return ticket.' },
    { id: 'lx-12', lvl: 'A1', cat: 'Travel', en: 'station', ipa: '/ˈsteɪ.ʃən/', ku: 'وێستگە', ex: 'The bus station is near here.' },
    { id: 'lx-13', lvl: 'A1', cat: 'Travel', en: 'passport', ipa: '/ˈpæs.pɔːrt/', ku: 'پاسپۆرت', ex: 'Keep your passport safe.' },
    { id: 'lx-14', lvl: 'A1', cat: 'Travel', en: 'luggage', ipa: '/ˈlʌɡ.ɪdʒ/', ku: 'جانتا و کەلوپەلی سەفەر', ex: 'My luggage is very heavy.' },
    { id: 'lx-15', lvl: 'A1', cat: 'Work', en: 'meeting', ipa: '/ˈmiː.tɪŋ/', ku: 'کۆبوونەوە', ex: 'We have a team meeting at ten.' },
    { id: 'lx-16', lvl: 'A1', cat: 'Work', en: 'office', ipa: '/ˈɒf.ɪs/', ku: 'ئۆفیس / نووسینگە', ex: 'She works in a modern office.' },
    { id: 'lx-17', lvl: 'A1', cat: 'Work', en: 'salary', ipa: '/ˈsæl.ər.i/', ku: 'مووچە', ex: 'He receives his salary monthly.' },
    { id: 'lx-18', lvl: 'A1', cat: 'Work', en: 'manager', ipa: '/ˈmæn.ɪ.dʒər/', ku: 'بەڕێوەبەر', ex: 'Ask the manager for help.' },
    { id: 'lx-19', lvl: 'A1', cat: 'Tech', en: 'screen', ipa: '/skriːn/', ku: 'شاشە', ex: 'Clean the phone screen gently.' },
    { id: 'lx-20', lvl: 'A1', cat: 'Tech', en: 'password', ipa: '/ˈpæs.wɜːrd/', ku: 'وشەی نهێنی', ex: 'Never share your password.' },
    { id: 'lx-21', lvl: 'A1', cat: 'Tech', en: 'battery', ipa: '/ˈbæt.ər.i/', ku: 'پاتری', ex: 'My battery is at twenty percent.' },
    { id: 'lx-22', lvl: 'A1', cat: 'Tech', en: 'download', ipa: '/ˈdaʊn.loʊd/', ku: 'داگرتن', ex: 'Download the file for offline study.' },
    { id: 'lx-23', lvl: 'A1', cat: 'Daily', en: 'market', ipa: '/ˈmɑːr.kɪt/', ku: 'بازاڕ', ex: 'They buy vegetables at the market.' },
    { id: 'lx-24', lvl: 'A1', cat: 'Daily', en: 'kitchen', ipa: '/ˈkɪtʃ.ən/', ku: 'چێشتخانە', ex: 'The tea is ready in the kitchen.' },
    { id: 'lx-25', lvl: 'A1', cat: 'Daily', en: 'weather', ipa: '/ˈwɛð.ər/', ku: 'کەشوهەوا', ex: 'The weather is cold tonight.' },
    // A2–B1 Bridge
    { id: 'lx-26', lvl: 'A2', cat: 'Mind', en: 'confident', ipa: '/ˈkɒn.fɪ.dənt/', ku: 'متمانەبەخۆبوو', ex: 'Practice makes you confident.' },
    { id: 'lx-27', lvl: 'A2', cat: 'Mind', en: 'patience', ipa: '/ˈpeɪ.ʃəns/', ku: 'سەبر / ئارامگری', ex: 'Learning a language needs patience.' },
    { id: 'lx-28', lvl: 'A2', cat: 'Mind', en: 'improve', ipa: '/ɪmˈpruːv/', ku: 'باشترکردن', ex: 'I want to improve my speaking.' },
    { id: 'lx-29', lvl: 'A2', cat: 'Science', en: 'energy', ipa: '/ˈɛn.ər.dʒi/', ku: 'وزە', ex: 'Solar energy is clean and renewable.' },
    { id: 'lx-30', lvl: 'A2', cat: 'Science', en: 'history', ipa: '/ˈhɪs.tər.i/', ku: 'مێژوو', ex: 'Ancient history is fascinating.' },
    { id: 'lx-31', lvl: 'B1', cat: 'Science', en: 'discovery', ipa: '/dɪˈskʌv.ər.i/', ku: 'دۆزینەوە', ex: 'It was a major scientific discovery.' },
    { id: 'lx-32', lvl: 'B1', cat: 'Business', en: 'agreement', ipa: '/əˈɡriː.mənt/', ku: 'ڕێککەوتن', ex: 'Both sides signed the agreement.' },
    { id: 'lx-33', lvl: 'B1', cat: 'Business', en: 'strategy', ipa: '/ˈstræt.ə.dʒi/', ku: 'ستراتیژی', ex: 'We need a clear study strategy.' },
    { id: 'lx-34', lvl: 'B1', cat: 'Phrases', en: 'give up', ipa: '/ɡɪv ʌp/', ku: 'وازهێنان / کۆڵدان', ex: 'Never give up on your goals.' },
    { id: 'lx-35', lvl: 'B1', cat: 'Phrases', en: 'look forward to', ipa: '/lʊk ˈfɔːr.wərd tuː/', ku: 'بە تامەزرۆیی چاوەڕێ بوون', ex: 'I look forward to seeing you.' }
  ];

  /* ===================== HISTORICAL STORIES ===================== */
  var STORIES = [
    {
      id: 'st-mesopotamia',
      title: 'مێزۆپۆتامیا و سەرەتای نووسین (Cuneiform)',
      era: '3200 BCE',
      en: 'Over five thousand years ago, in the fertile land of Mesopotamia between the Tigris and Euphrates rivers, people invented one of the earliest writing systems in human history. They pressed a reed stylus into soft clay tablets to record grain harvests, trade deals, and laws. Because these clay tablets hardened in the sun, thousands of them still survive today, letting us hear the voices of ancient cities.',
      ku: 'زیاتر لە پێنج هەزار ساڵ لەمەوبەر، لە خاکی بەپیتی مێزۆپۆتامیا لە نێوان ڕووباری دیجلە و فورات، مرۆڤ یەکێک لە کۆنترین سیستمەکانی نووسینی لە مێژووی مرۆڤایەتیدا داهێنا. ئەوان قەڵەمێکی قامیشیان لەسەر تابلێتی قوڕی نەرم دەدا بۆ تۆمارکردنی بەرهەمی دانەوێڵە، بازرگانی و یاساکان. لەبەر ئەوەی ئەم تابلێتانە لە بەر خۆردا وشک و ڕەق دەبوونەوە، هەزاران دانەیان تا ئەمڕۆ ماونەتەوە و ڕێگەمان پێ دەدەن دەنگی شارە کۆنەکان ببیستین.',
      q: 'Why did Mesopotamians use clay tablets?',
      opts: ['To record trade, harvests, and laws', 'To paint modern cars', 'To build smartphones'],
      ans: 0
    },
    {
      id: 'st-house-of-wisdom',
      title: 'بیت الحکمة لە بەغدا (House of Wisdom)',
      era: '9th Century',
      en: 'In the ninth century, Baghdad became a global center of knowledge thanks to the House of Wisdom. Scholars from many cultures gathered there to translate Greek, Persian, and Indian texts into Arabic. Mathematicians developed algebra, astronomers mapped the stars, and physicians advanced medicine. Their curiosity preserved ancient science and opened the door for future discoveries across the world.',
      ku: 'لە سەدەی نۆیەمدا، بەغدا بوو بە ناوەندێکی جیهانیی زانست بەهۆی «بیت الحکمة»ـوە. زانایان لە کولتوورە جیاوازەکانەوە لەوێ کۆبوونەوە بۆ وەرگێڕانی دەقە یۆنانی، فارسی و هیندییەکان بۆ سەر زمانی عەرەبی. ماتماتیکزانان جەبریان پەرەپێدا، ئەستێرەناسان نەخشەی ئەستێرەکانیان کێشا، و پزیشکان زانستی پزیشکییان پێشخست. کنجکۆڵیی ئەوان زانستە کۆنەکانی پاراست و دەرگای بۆ دۆزینەوەکانی داهاتوو لە سەرتاسەری جیهاندا کردەوە.',
      q: 'What did mathematicians develop at the House of Wisdom?',
      opts: ['Algebra', 'Steam trains', 'Television'],
      ans: 0
    },
    {
      id: 'st-silk-road',
      title: 'ڕێگای ئاوریشم (The Silk Road)',
      era: '130 BCE – 1453 CE',
      en: 'The Silk Road was not a single road, but a vast network of trade routes connecting East Asia with the Middle East and Europe. Merchants traveled for months across deserts and mountains carrying silk, spices, paper, and precious stones. Along with goods, travelers exchanged languages, stories, music, and new inventions that reshaped civilizations.',
      ku: 'ڕێگای ئاوریشم تەنها یەک شەقام نەبوو، بەڵکو تۆڕێکی فراوانی ڕێگا بازرگانییەکان بوو کە ڕۆژهەڵاتی ئاسیای بە ڕۆژهەڵاتی ناوەڕاست و ئەوروپاوە دەبەستەوە. بازرگانان بە مانگان بە ناو بیابان و شاخەکاندا گەشتیان دەکرد و ئاوریشم، بەهارات، کاغەز و بەردی بەنرخیان دەگواستەوە. لەگەڵ کاڵاکانیشدا، گەشتیاران زمان، چیرۆک، مۆسیقا و داهێنانی نوێیان ئاڵوگۆڕ دەکرد کە شارستانییەتەکانیان گۆڕی.',
      q: 'What besides goods traveled along the Silk Road?',
      opts: ['Languages, stories, and inventions', 'Only snow', 'Nothing else'],
      ans: 0
    }
  ];

  /* ===================== ARCADE GAMES ===================== */
  var TRAP_QUESTIONS = [
    { q: 'کام ڕستە هەڵەی تێدا نییە؟', opts: ['I have 20 years.', 'I am 20 years old.', 'I be 20 years.'], ans: 1, exp: 'بۆ تەمەن کرداری to be (am/is/are) بەکاردێت.' },
    { q: 'کام ڕستە دروستە؟', opts: ["She doesn't likes tea.", "She doesn't like tea.", "She don't like tea."], ans: 1, exp: 'دوای doesn\'t کردار بێ -s دێت.' },
    { q: 'بۆ پرسیاری پارە کامیان دروستە؟', opts: ['How many money?', 'How much is it?', 'How much apples?'], ans: 1, exp: 'بۆ نرخ و ناوی نەژماردراو How much بەکاردێت.' },
    { q: 'کام ڕستە لە ڕابردوودا دروستە؟', opts: ["I didn't went.", "I didn't go.", "I didn't going."], ans: 1, exp: 'دوای didn\'t کردار دەگەڕێتەوە بناغە.' }
  ];

  /* ===================== CSS INJECTION ===================== */
  function injectFinaleCss() {
    if (document.getElementById('zv-finale-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-finale-css';
    s.textContent = [
      'body.zv-easy-mode .top-quiz-shell,body.zv-easy-mode .level-desc{display:none!important;}',
      'body.zv-easy-mode .app-header{padding:8px 12px!important;}',
      '.zv-fin-overlay{position:fixed;inset:0;z-index:99500;background:var(--bg-canvas,#060a13);display:flex;flex-direction:column;overflow:hidden;color:var(--text-primary,#f8fafc);}',
      '.zv-fin-overlay[hidden]{display:none!important;}',
      '.zv-fin-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:var(--bg-elevated,#0d1526);border-bottom:1px solid var(--border-subtle,rgba(148,163,184,0.2));}',
      '.zv-fin-tabs{flex:0 0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:8px 12px;background:var(--bg-elevated,#0d1526);border-bottom:1px solid var(--border-subtle,rgba(148,163,184,0.16));}',
      '.zv-fin-tab{padding:8px 6px;border-radius:10px;border:1px solid var(--border-subtle,rgba(148,163,184,0.2));background:var(--bg-input,#080e1a);color:var(--text-muted,#94a3b8);font-family:inherit;font-size:0.78rem;font-weight:700;cursor:pointer;}',
      '.zv-fin-tab.active{background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));color:#06101d;border-color:transparent;}',
      '.zv-fin-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px;display:flex;flex-direction:column;gap:10px;}',
      '.zv-fin-card{padding:12px;border-radius:14px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-subtle,rgba(148,163,184,0.2));display:flex;flex-direction:column;gap:6px;}',
      '.zv-fin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
      '.zv-fin-launch{display:inline-flex;align-items:center;gap:6px;}',
      '@media (max-width:600px){.zv-fin-grid{grid-template-columns:1fr;}.zv-fin-tabs{grid-template-columns:repeat(2,minmax(0,1fr));}}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ===================== STUDIO MODAL / OVERLAY ===================== */
  function openFinaleStudio(tabName) {
    var st = readState();
    if (tabName) st.activeTab = tabName;
    writeState(st);

    var overlay = document.getElementById('zv-finale-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'zv-finale-overlay';
      overlay.className = 'zv-fin-overlay';
      document.body.appendChild(overlay);
    }

    function render() {
      var cur = readState();
      var tab = cur.activeTab || 'lexicon';

      overlay.innerHTML =
        '<div class="zv-fin-head">' +
          '<div><strong>Zanvo Finale Studio</strong> <span style="font-size:0.75rem;color:var(--text-muted);">• بەرزترین نمرەی یاری: ' + (cur.highScore || 0) + '</span></div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="btn-ghost-sm" id="zv-fin-easy-btn">' + (cur.easyMode ? 'دۆخی ئاسایی' : 'دۆخی ئاسان') + '</button>' +
            '<button type="button" class="btn-secondary-sm" id="zv-fin-close">داخستن ✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="zv-fin-tabs">' +
          '<button type="button" class="zv-fin-tab' + (tab === 'lexicon' ? ' active' : '') + '" data-ft="lexicon">📚 فەرهەنگ</button>' +
          '<button type="button" class="zv-fin-tab' + (tab === 'stories' ? ' active' : '') + '" data-ft="stories">📜 چیرۆکی مێژوو</button>' +
          '<button type="button" class="zv-fin-tab' + (tab === 'arcade' ? ' active' : '') + '" data-ft="arcade">🎮 یارییەکان</button>' +
          '<button type="button" class="zv-fin-tab' + (tab === 'audio' ? ' active' : '') + '" data-ft="audio">🔊 تاقیگەی دەنگ</button>' +
        '</div>' +
        '<div class="zv-fin-body" id="zv-fin-body"></div>';

      overlay.querySelector('#zv-fin-close').onclick = function () { overlay.hidden = true; };
      overlay.querySelector('#zv-fin-easy-btn').onclick = function () {
        cur.easyMode = !cur.easyMode;
        writeState(cur);
        document.body.classList.toggle('zv-easy-mode', cur.easyMode);
        render();
      };

      overlay.querySelectorAll('.zv-fin-tab').forEach(function (btn) {
        btn.onclick = function () {
          cur.activeTab = btn.getAttribute('data-ft');
          writeState(cur);
          render();
        };
      });

      var body = overlay.querySelector('#zv-fin-body');
      if (tab === 'lexicon') renderLexicon(body, cur);
      else if (tab === 'stories') renderStories(body, cur);
      else if (tab === 'arcade') renderArcade(body, cur);
      else renderAudioLab(body, cur);
    }

    overlay.hidden = false;
    render();
  }

  function renderLexicon(body, st) {
    body.innerHTML =
      '<div class="zv-fin-card" style="flex-direction:row;gap:8px;flex-wrap:wrap;">' +
        '<input type="text" class="search-input" id="zv-lx-q" placeholder="گەڕان لە وشەی کوردی یان ئینگلیزی..." style="flex:1;min-width:160px;">' +
        '<select class="filter-select" id="zv-lx-lvl">' +
          '<option value="ALL">هەموو ئاستەکان</option>' +
          '<option value="A0">A0</option>' +
          '<option value="A1">A1</option>' +
          '<option value="A2">A2</option>' +
          '<option value="B1">B1</option>' +
        '</select>' +
      '</div>' +
      '<div class="zv-fin-grid" id="zv-lx-grid"></div>';

    var qInp = body.querySelector('#zv-lx-q');
    var lvlSel = body.querySelector('#zv-lx-lvl');
    var grid = body.querySelector('#zv-lx-grid');

    function draw() {
      var q = (qInp.value || '').trim().toLowerCase();
      var lv = lvlSel.value;
      var items = LEXICON.filter(function (w) {
        if (lv !== 'ALL' && w.lvl !== lv) return false;
        if (!q) return true;
        return w.en.toLowerCase().indexOf(q) !== -1 ||
               w.ku.indexOf(q) !== -1 ||
               w.cat.toLowerCase().indexOf(q) !== -1;
      });
      grid.innerHTML = items.map(function (w) {
        var fav = !!(st.favorites && st.favorites[w.id]);
        var srs = !!(st.srsAdded && st.srsAdded[w.id]);
        return (
          '<div class="zv-fin-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<strong dir="ltr" style="font-size:1.05rem;">' + esc(w.en) + '</strong>' +
              '<span class="level-status status-ready">' + esc(w.lvl) + '</span>' +
            '</div>' +
            '<span class="ipa-tag" dir="ltr">' + esc(w.ipa) + '</span>' +
            '<div style="color:#34d399;font-weight:700;">' + esc(w.ku) + '</div>' +
            '<div dir="ltr" style="font-size:0.82rem;color:var(--text-muted);">' + esc(w.ex) + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
              '<button type="button" class="btn-ghost-sm zv-lx-spk" data-t="' + esc(w.en + '. ' + w.ex) + '">🐢 هێواش</button>' +
              '<button type="button" class="btn-secondary-sm zv-lx-fav" data-id="' + w.id + '">' + (fav ? '★ دڵخواز' : '☆ دڵخواز') + '</button>' +
              '<button type="button" class="btn-primary-sm zv-lx-srs" data-id="' + w.id + '">' + (srs ? '✓ لە SRS' : '+ SRS') + '</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      grid.querySelectorAll('.zv-lx-spk').forEach(function (b) {
        b.onclick = function () { speakText(b.getAttribute('data-t'), 0.65); };
      });
      grid.querySelectorAll('.zv-lx-fav').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-id');
          st.favorites[id] = !st.favorites[id];
          writeState(st);
          draw();
        };
      });
      grid.querySelectorAll('.zv-lx-srs').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-id');
          if (!st.srsAdded[id]) {
            st.srsAdded[id] = true;
            writeState(st);
            awardXp(5, 'finale-srs:' + id);
            notify('وشەکە زیاد کرا بۆ SRS (+5 XP)');
            draw();
          }
        };
      });
    }

    qInp.addEventListener('input', draw);
    lvlSel.addEventListener('change', draw);
    draw();
  }

  function renderStories(body, st) {
    body.innerHTML = STORIES.map(function (story) {
      var read = !!(st.storiesRead && st.storiesRead[story.id]);
      return (
        '<div class="zv-fin-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong>' + esc(story.title) + ' (' + esc(story.era) + ')</strong>' +
            '<button type="button" class="btn-primary-sm zv-st-spk" data-t="' + esc(story.en) + '">🔊 گوێگرتن</button>' +
          '</div>' +
          '<p dir="ltr" style="margin:4px 0;line-height:1.65;">' + esc(story.en) + '</p>' +
          '<p style="margin:4px 0;color:#34d399;font-size:0.88rem;line-height:1.65;">' + esc(story.ku) + '</p>' +
          '<div style="padding-top:6px;border-top:1px solid var(--border-subtle);">' +
            '<div style="font-size:0.84rem;font-weight:700;margin-bottom:6px;">تاقیکردنەوە: ' + esc(story.q) + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              story.opts.map(function (o, oi) {
                return '<button type="button" class="btn-secondary-sm zv-st-opt" data-sid="' + story.id + '" data-oi="' + oi + '" data-ans="' + story.ans + '">' + esc(o) + '</button>';
              }).join('') +
            '</div>' +
            '<div class="zv-st-fb" style="margin-top:6px;font-size:0.82rem;color:#34d399;">' + (read ? '✓ خوێندراوەتەوە (+20 XP)' : '') + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    body.querySelectorAll('.zv-st-spk').forEach(function (b) {
      b.onclick = function () { speakText(b.getAttribute('data-t'), 0.78); };
    });
    body.querySelectorAll('.zv-st-opt').forEach(function (b) {
      b.onclick = function () {
        var sid = b.getAttribute('data-sid');
        var oi = Number(b.getAttribute('data-oi'));
        var ans = Number(b.getAttribute('data-ans'));
        var fb = b.parentNode.parentNode.querySelector('.zv-st-fb');
        if (oi === ans) {
          if (!st.storiesRead[sid]) {
            st.storiesRead[sid] = Date.now();
            writeState(st);
            awardXp(20, 'story:' + sid);
          }
          if (fb) fb.textContent = '✓ نایابە! وەڵامەکە دروست بوو (+20 XP).';
        } else if (fb) {
          fb.textContent = 'هەڵە بوو — دووبارە چیرۆکەکە بخوێنەرەوە.';
        }
      };
    });
  }

  function renderArcade(body, st) {
    var score = 0;
    body.innerHTML =
      '<div class="zv-fin-card">' +
        '<strong>🎮 یاریگەی خێرای Zanvo Pro</strong>' +
        '<div style="font-size:0.82rem;color:var(--text-muted);">خاڵی ئێستا: <span id="zv-arc-score">0</span> • بەرزترین نمرە: ' + (st.highScore || 0) + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">' +
          '<button type="button" class="btn-primary-sm" id="zv-game-blitz">⚡ Speed Word Blitz</button>' +
          '<button type="button" class="btn-secondary-sm" id="zv-game-trap">🎯 Spot-the-Trap</button>' +
          '<button type="button" class="btn-accent-sm" id="zv-game-ipa">🔤 IPA Sniper</button>' +
        '</div>' +
      '</div>' +
      '<div class="zv-fin-card" id="zv-arc-stage">یەکێک لە یارییەکان هەڵبژێرە بۆ دەستپێکردن!</div>';

    var stage = body.querySelector('#zv-arc-stage');
    var scoreEl = body.querySelector('#zv-arc-score');

    function addScore(pts) {
      score += pts;
      if (scoreEl) scoreEl.textContent = String(score);
      if (score > (st.highScore || 0)) {
        st.highScore = score;
        writeState(st);
      }
      awardXp(pts, 'arcade');
    }

    function launchBlitz() {
      var target = LEXICON[Math.floor(Math.random() * LEXICON.length)];
      var opts = [target];
      while (opts.length < 4) {
        var r = LEXICON[Math.floor(Math.random() * LEXICON.length)];
        if (opts.indexOf(r) === -1) opts.push(r);
      }
      opts.sort(function () { return Math.random() - 0.5; });

      stage.innerHTML =
        '<div><strong>واتای کوردیی «<span dir="ltr">' + esc(target.en) + '</span>» چییە؟</strong></div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px;">' +
          opts.map(function (o) {
            return '<button type="button" class="btn-secondary-sm zv-bz-opt" data-ok="' + (o.id === target.id ? '1' : '0') + '">' + esc(o.ku) + '</button>';
          }).join('') +
        '</div>' +
        '<div id="zv-bz-fb" style="margin-top:8px;font-size:0.86rem;"></div>';

      stage.querySelectorAll('.zv-bz-opt').forEach(function (btn) {
        btn.onclick = function () {
          var fb = stage.querySelector('#zv-bz-fb');
          if (btn.getAttribute('data-ok') === '1') {
            addScore(10);
            if (fb) fb.textContent = '✓ دروستە (+10 XP)';
            setTimeout(launchBlitz, 500);
          } else if (fb) {
            fb.textContent = 'هەڵە بوو — دووبارە هەوڵ بدە.';
          }
        };
      });
    }

    function launchTrap() {
      var item = TRAP_QUESTIONS[Math.floor(Math.random() * TRAP_QUESTIONS.length)];
      stage.innerHTML =
        '<div><strong>' + esc(item.q) + '</strong></div>' +
        '<div style="display:grid;gap:6px;margin-top:8px;">' +
          item.opts.map(function (o, i) {
            return '<button type="button" class="btn-secondary-sm zv-tr-opt" data-ok="' + (i === item.ans ? '1' : '0') + '">' + esc(o) + '</button>';
          }).join('') +
        '</div>' +
        '<div id="zv-tr-fb" style="margin-top:8px;font-size:0.84rem;color:#34d399;"></div>';

      stage.querySelectorAll('.zv-tr-opt').forEach(function (btn) {
        btn.onclick = function () {
          var fb = stage.querySelector('#zv-tr-fb');
          if (btn.getAttribute('data-ok') === '1') {
            addScore(15);
            if (fb) fb.textContent = '✓ نایابە! ' + item.exp;
            setTimeout(launchTrap, 900);
          } else if (fb) {
            fb.textContent = 'هەڵە بوو — ' + item.exp;
          }
        };
      });
    }

    function launchIpa() {
      var target = LEXICON[Math.floor(Math.random() * LEXICON.length)];
      var opts = [target];
      while (opts.length < 3) {
        var r = LEXICON[Math.floor(Math.random() * LEXICON.length)];
        if (opts.indexOf(r) === -1) opts.push(r);
      }
      opts.sort(function () { return Math.random() - 0.5; });

      stage.innerHTML =
        '<div><strong>ئەم IPAـە هی کام وشەیەیە؟</strong> <span class="ipa-tag" dir="ltr">' + esc(target.ipa) + '</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
          opts.map(function (o) {
            return '<button type="button" class="btn-secondary-sm zv-ipa-opt" data-ok="' + (o.id === target.id ? '1' : '0') + '">' + esc(o.en) + '</button>';
          }).join('') +
        '</div>' +
        '<div id="zv-ipa-fb" style="margin-top:8px;font-size:0.86rem;"></div>';

      stage.querySelectorAll('.zv-ipa-opt').forEach(function (btn) {
        btn.onclick = function () {
          var fb = stage.querySelector('#zv-ipa-fb');
          if (btn.getAttribute('data-ok') === '1') {
            addScore(15);
            speakText(target.en, 0.65);
            if (fb) fb.textContent = '✓ ڕێکە! (+15 XP)';
            setTimeout(launchIpa, 700);
          } else if (fb) {
            fb.textContent = 'هێشتا دروست نییە — دووبارە تاقی بکەرەوە.';
          }
        };
      });
    }

    body.querySelector('#zv-game-blitz').onclick = launchBlitz;
    body.querySelector('#zv-game-trap').onclick = launchTrap;
    body.querySelector('#zv-game-ipa').onclick = launchIpa;
  }

  function renderAudioLab(body, st) {
    body.innerHTML =
      '<div class="zv-fin-card">' +
        '<strong>🔊 تاقیگەی دەنگ و خوێندنەوە</strong>' +
        '<label style="font-size:0.84rem;">خێرایی دەنگ: <span id="zv-rate-val">' + (st.audioRate || 0.72) + 'x</span></label>' +
        '<input type="range" id="zv-rate-slider" min="0.5" max="1.3" step="0.05" value="' + (st.audioRate || 0.72) + '">' +
        '<label style="font-size:0.84rem;">بەرزیی دەنگ (Pitch): <span id="zv-pitch-val">' + (st.audioPitch || 1.0) + '</span></label>' +
        '<input type="range" id="zv-pitch-slider" min="0.7" max="1.3" step="0.05" value="' + (st.audioPitch || 1.0) + '">' +
        '<textarea id="zv-custom-tts" class="search-input" dir="ltr" rows="3" placeholder="Type any English sentence here to listen..."></textarea>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn-primary-sm" id="zv-play-custom">🔊 خوێندنەوە</button>' +
          '<button type="button" class="btn-ghost-sm" id="zv-stop-custom">⏹ وەستاندن</button>' +
        '</div>' +
      '</div>';

    var rateS = body.querySelector('#zv-rate-slider');
    var pitchS = body.querySelector('#zv-pitch-slider');
    rateS.oninput = function () {
      st.audioRate = Number(rateS.value);
      body.querySelector('#zv-rate-val').textContent = st.audioRate + 'x';
      writeState(st);
    };
    pitchS.oninput = function () {
      st.audioPitch = Number(pitchS.value);
      body.querySelector('#zv-pitch-val').textContent = String(st.audioPitch);
      writeState(st);
    };
    body.querySelector('#zv-play-custom').onclick = function () {
      var txt = (body.querySelector('#zv-custom-tts').value || '').trim();
      speakText(txt || 'Welcome to Zanvo Pro Audio Lab.', st.audioRate, st.audioPitch);
    };
    body.querySelector('#zv-stop-custom').onclick = function () {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    };
  }

  function mountLauncher() {
    var banner = document.getElementById('zv-master-studio-banner');
    if (banner && !document.getElementById('zv-finale-open-btn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'zv-finale-open-btn';
      btn.className = 'btn-primary-sm zv-fin-launch';
      btn.textContent = '✨ ستۆدیۆی کۆتایی';
      btn.onclick = function () { openFinaleStudio('lexicon'); };
      banner.appendChild(btn);
    }
  }

  global.ZanvoFinaleStudio = {
    open: openFinaleStudio,
    lexicon: LEXICON,
    stories: STORIES
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectFinaleCss();
    var st = readState();
    document.body.classList.toggle('zv-easy-mode', !!st.easyMode);
    setTimeout(mountLauncher, 350);
  });
})(window);
