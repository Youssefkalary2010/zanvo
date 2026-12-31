/* ==========================================================================
   Zanvo Pro — Part 14: A0+ Bridge (Pre-A1 Readiness Studio)
   File: a0-bridge-v7.js
   Sight Words • Contractions • SVO Micro-Grammar • Games • Gate to A1
   ========================================================================== */

(function (global) {
  'use strict';

  var BRIDGE_KEY = 'zanvo_a0_bridge_v74';

  function readState() {
    try {
      var raw = global.localStorage.getItem(BRIDGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return data && typeof data === 'object'
        ? data
        : { passedModules: {}, gameScore: 0, streak: 0 };
    } catch (e) {
      return { passedModules: {}, gameScore: 0, streak: 0 };
    }
  }

  function writeState(st) {
    try {
      global.localStorage.setItem(BRIDGE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speak(text, rate) {
    if (!text || !('speechSynthesis' in global)) return;
    var core = global.ZanvoCore;
    if (core && core.state && core.state.unified && core.state.unified.settings && !core.state.unified.settings.ttsEnabled) {
      if (core.showToast) core.showToast('دەنگ لە ڕێکخستنەکاندا کوژاوەتەوە');
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate || 0.64;
      global.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  var BRIDGE_MODULES = [
    {
      id: 'br-1-sight-words',
      code: 'B1',
      title: 'وشە پڕبەکارهاتووەکان (Sight Words 1–30)',
      subtitle: 'ئەو وشانەی لە هەموو ڕستەیەکی A1دا دووبارە دەبنەوە',
      rule: 'لە جیاتی هجێکردنی هەر پیتێک لە کاتی خوێندنەوەدا، ئەم وشانە وەک وێنەی دەنگی بناسەوە.',
      mistake: 'تێکەڵکردنی their (هی ئەوان) لەگەڵ there (لەوێ) و they\'re (ئەوانن).',
      items: [
        { en: 'the', ipa: '/ðə ~ ðiː/', ku: 'دیارخەری ناسراو', ex: 'The book is on the desk.' },
        { en: 'and', ipa: '/ænd ~ ən/', ku: 'و / لەگەڵ', ex: 'Tea and bread, please.' },
        { en: 'have', ipa: '/hæv/', ku: 'هەبوون', ex: 'I have two notebooks.' },
        { en: 'there', ipa: '/ðɛər/', ku: 'لەوێ / هەیە', ex: 'There is a pen here.' },
        { en: 'their', ipa: '/ðɛər/', ku: 'هی ئەوان', ex: 'Their house is near.' },
        { en: 'because', ipa: '/bɪˈkɒz/', ku: 'چونکە', ex: 'I stay home because it rains.' },
        { en: 'every', ipa: '/ˈɛv.ri/', ku: 'هەموو / هەر', ex: 'I practice every day.' },
        { en: 'again', ipa: '/əˈɡɛn/', ku: 'دووبارە', ex: 'Say that word again.' }
      ],
      game: {
        type: 'cloze',
        q: 'بۆشاییەکە پڕ بکەرەوە: "___ is a cup of tea on the table."',
        options: ['There', 'Their', 'And'],
        ans: 'There',
        explain: 'بۆ بوونی شتێک لە شوێنێکدا There is بەکاردێت.'
      }
    },
    {
      id: 'br-2-contractions',
      code: 'B2',
      title: 'کورتکراوەکان (Contractions) و قسەکردنی سروشتی',
      subtitle: 'چۆن ئینگلیزییەکان بە شێوەی ڕۆژانە کورت دەکەنەوە',
      rule: 'لە قسەکردندا I am دەبێتە I\'m، do not دەبێتە don\'t، و cannot دەبێتە can\'t.',
      mistake: 'نووسینی its بەبێ فاریزە بۆ "it is" (it\'s = it is؛ its = هی ئەو شتە).',
      items: [
        { en: "I'm", ipa: '/aɪm/', ku: 'منم (I am)', ex: "I'm ready to start." },
        { en: "don't", ipa: '/doʊnt/', ku: 'ناکەم / ناکەن (do not)', ex: "I don't know yet." },
        { en: "can't", ipa: '/kænt/', ku: 'ناتوانم (cannot)', ex: "I can't hear you well." },
        { en: "it's", ipa: '/ɪts/', ku: 'ئەوە / ئەوەیە (it is)', ex: "It's a quiet morning." },
        { en: "we're", ipa: '/wɪər/', ku: 'ئێمەین (we are)', ex: "We're learning together." },
        { en: "let's", ipa: '/lɛts/', ku: 'با ... بکەین (let us)', ex: "Let's review A0 words." }
      ],
      game: {
        type: 'match',
        q: 'کورتکراوەی دروستی "do not" چییە؟',
        options: ["don't", "do'nt", "does'nt"],
        ans: "don't",
        explain: 'فاریزە (apostrophe) جێگەی پیتی o لە not دەگرێتەوە.'
      }
    },
    {
      id: 'br-3-svo-builder',
      code: 'B3',
      title: 'ڕستەسازیی سێ-بەشی (Subject + Verb + Object)',
      subtitle: 'دروستکردنی ڕستەی تەواو پێش چوونە ناو کاتەکانی A1',
      rule: 'بە پێچەوانەی کوردییەوە، لە ئینگلیزیدا کردار دەکەوێتە نێوان بکەر و بەرکار.',
      mistake: 'دانانی کردار لە کۆتایی ڕستەدا وەک کوردی (I coffee drink هەڵەیە).',
      items: [
        { en: 'I drink water.', ipa: '/aɪ drɪŋk ˈwɔː.tər/', ku: 'من ئاو دەخۆمەوە.', ex: 'I drink water every morning.' },
        { en: 'She reads books.', ipa: '/ʃiː riːdz bʊks/', ku: 'ئەو کتێب دەخوێنێتەوە.', ex: 'She reads books at night.' },
        { en: 'We speak English.', ipa: '/wiː spiːk ˈɪŋ.ɡlɪʃ/', ku: 'ئێمە ئینگلیزی قسە دەکەین.', ex: 'We speak English slowly.' },
        { en: 'They open doors.', ipa: '/ðeɪ ˈoʊ.pən dɔːrz/', ku: 'ئەوان دەرگاکان دەکەنەوە.', ex: 'They open doors early.' }
      ],
      game: {
        type: 'order',
        q: 'وشەکان ڕێک بخەرەوە بۆ دروستکردنی ڕستەی "من چا دەخۆمەوە":',
        tokens: ['tea.', 'drink', 'I'],
        ans: 'I drink tea.',
        explain: 'ڕیزبەندی: بکەر (I) + کردار (drink) + بەرکار (tea).'
      }
    },
    {
      id: 'br-4-linking-stress',
      code: 'B4',
      title: 'بەستنەوەی دەنگ و جەخت (Linking & Stress)',
      subtitle: 'تێگەیشتن لە دەنگی سروشتیی قسەکەرانی ئینگلیزی',
      rule: 'کاتێک وشەیەک بە نەرمکۆڵە کۆتایی بێت و دواتری بە بزوێن دەست پێ بکات، دەنگەکان دەلکێن بە یەکەوە.',
      mistake: 'پچڕاندنی هەر وشەیەک بە وەستانی قورس وەک ڕۆبۆت.',
      items: [
        { en: 'turn it on', ipa: '/ˌtɜːr.nɪˈtɒn/', ku: 'داگیرساندن', ex: 'Please turn it on slowly.' },
        { en: 'pick it up', ipa: '/ˌpɪ.kɪˈtʌp/', ku: 'هەڵگرتنەوە', ex: 'Pick it up from the floor.' },
        { en: 'at all', ipa: '/əˈtɔːl/', ku: 'بە هیچ شێوەیەک', ex: 'Not difficult at all.' },
        { en: 'stand up', ipa: '/ˈstæn.dʌp/', ku: 'هەستانە سەرپێ', ex: 'Stand up and listen.' }
      ],
      game: {
        type: 'match',
        q: 'واتای دەستەواژەی "pick it up" چییە؟',
        options: ['هەڵگرتنەوە', 'داخستن', 'خەوتن'],
        ans: 'هەڵگرتنەوە',
        explain: 'بۆ هەڵگرتنەوەی شتێک لەسەر زەوی یان مێز بەکاردێت.'
      }
    }
  ];

  function injectBridgeCss() {
    if (document.getElementById('zv-bridge-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-bridge-css';
    s.textContent = [
      '.zv-bridge-shell{display:flex;flex-direction:column;gap:10px;padding:10px;border-radius:16px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-subtle,rgba(148,163,184,0.22));}',
      '.zv-bridge-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.zv-bridge-pills{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;}',
      '.zv-bridge-pill{padding:8px 6px;border-radius:10px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-muted);font-family:inherit;font-size:0.78rem;font-weight:700;cursor:pointer;}',
      '.zv-bridge-pill.active{background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));color:#06101d;border-color:transparent;}',
      '.zv-bridge-pill.done{border-color:#34d399;color:#34d399;}',
      '.zv-bridge-word-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
      '.zv-bridge-word{padding:10px;border-radius:12px;background:var(--bg-input);border:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:4px;}',
      '.zv-bridge-game{padding:12px;border-radius:14px;background:rgba(56,189,248,0.08);border:1px solid var(--border-strong);}',
      '.zv-bridge-gate{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.35);}',
      '@media (max-width:600px){.zv-bridge-word-grid{grid-template-columns:1fr;}.zv-bridge-pills{grid-template-columns:repeat(2,minmax(0,1fr));}}'
    ].join('');
    document.head.appendChild(s);
  }

  function countPassed(st) {
    var n = 0;
    BRIDGE_MODULES.forEach(function (m) {
      if (st.passedModules && st.passedModules[m.id]) n++;
    });
    return n;
  }

  function renderBridgeShell(container, activeIdx) {
    var st = readState();
    var idx = Math.max(0, Math.min(activeIdx || 0, BRIDGE_MODULES.length - 1));
    var mod = BRIDGE_MODULES[idx];
    var passedCount = countPassed(st);
    var readyForA1 = passedCount >= BRIDGE_MODULES.length;

    var pillsHtml = BRIDGE_MODULES.map(function (m, i) {
      var done = !!(st.passedModules && st.passedModules[m.id]);
      var cls = 'zv-bridge-pill' + (i === idx ? ' active' : '') + (done ? ' done' : '');
      return '<button type="button" class="' + cls + '" data-bidx="' + i + '">' + esc(m.code) + (done ? ' ✓' : '') + '</button>';
    }).join('');

    var wordsHtml = mod.items.map(function (it) {
      return (
        '<div class="zv-bridge-word">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
            '<strong dir="ltr" style="font-size:1rem;">' + esc(it.en) + '</strong>' +
            '<button type="button" class="btn-ghost-sm zv-br-speak" data-text="' + esc(it.en + '. ' + it.ex) + '">🐢 هێواش</button>' +
          '</div>' +
          '<span class="ipa-tag" dir="ltr">' + esc(it.ipa) + '</span>' +
          '<div style="color:var(--accent-emerald,#34d399);font-size:0.84rem;font-weight:700;">' + esc(it.ku) + '</div>' +
          '<div dir="ltr" style="font-size:0.8rem;color:var(--text-muted);">' + esc(it.ex) + '</div>' +
        '</div>'
      );
    }).join('');

    var gameOpts = (mod.game.options || mod.game.tokens || []).map(function (opt) {
      return '<button type="button" class="btn-secondary-sm zv-br-opt" data-val="' + esc(opt) + '">' + esc(opt) + '</button>';
    }).join('');

    container.innerHTML =
      '<div class="zv-bridge-shell" data-active-idx="' + idx + '">' +
        '<div class="zv-bridge-top">' +
          '<div>' +
            '<strong>پردی A0 → A1 (ئامادەکاریی پێش A1)</strong>' +
            '<div style="font-size:0.78rem;color:var(--text-muted);">تێپەڕاندن: ' + passedCount + ' / ' + BRIDGE_MODULES.length + ' • خاڵی یاری: ' + (st.gameScore || 0) + '</div>' +
          '</div>' +
          '<button type="button" class="btn-ghost-sm" id="zv-br-back-a0">↩ گەڕانەوە بۆ A0</button>' +
        '</div>' +
        '<div class="zv-bridge-pills">' + pillsHtml + '</div>' +
        '<div>' +
          '<h3 style="margin:0 0 4px;">' + esc(mod.title) + '</h3>' +
          '<div style="font-size:0.82rem;color:var(--text-muted);">' + esc(mod.subtitle) + '</div>' +
        '</div>' +
        '<div class="lesson-rule"><strong>یاسا:</strong> ' + esc(mod.rule) + '</div>' +
        '<div class="lesson-mistake"><strong>هەڵەی باو:</strong> ' + esc(mod.mistake) + '</div>' +
        '<div class="zv-bridge-word-grid">' + wordsHtml + '</div>' +
        '<div class="zv-bridge-game">' +
          '<div style="font-weight:700;margin-bottom:6px;">🎮 یاری و تاقیکردنەوەی پرد</div>' +
          '<div style="margin-bottom:8px;">' + esc(mod.game.q) + '</div>' +
          (mod.game.type === 'order'
            ? '<div id="zv-br-order-tray" dir="ltr" style="min-height:34px;padding:6px 10px;border-radius:10px;background:var(--bg-input);margin-bottom:8px;font-weight:700;color:var(--accent-sky);"></div>'
            : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + gameOpts + '</div>' +
          (mod.game.type === 'order'
            ? '<div style="display:flex;gap:6px;margin-top:8px;"><button type="button" class="btn-primary-sm" id="zv-br-order-check">پشکنینی ڕستە</button><button type="button" class="btn-ghost-sm" id="zv-br-order-clear">پاککردنەوە</button></div>'
            : '') +
          '<div id="zv-br-fb" style="margin-top:8px;font-size:0.86rem;font-weight:700;">' +
            (st.passedModules && st.passedModules[mod.id] ? '✓ ئەم بەشەی پرد تێپەڕێنراوە.' : '') +
          '</div>' +
        '</div>' +
        '<div class="zv-bridge-gate">' +
          '<span style="font-size:0.82rem;">' +
            (readyForA1
              ? '✅ ئامادەیت بۆ دەستپێکردنی A1!'
              : '🔒 بۆ کردنەوەی A1 هەر ٤ بەشی پرد تێپەڕێنە.') +
          '</span>' +
          '<button type="button" class="btn-primary-sm" id="zv-br-enter-a1"' + (readyForA1 ? '' : ' disabled') + '>چوونە ناو A1 ▶</button>' +
        '</div>' +
      '</div>';

    var pickedTokens = [];
    var tray = container.querySelector('#zv-br-order-tray');
    var fb = container.querySelector('#zv-br-fb');

    function markPassed() {
      var cur = readState();
      if (!cur.passedModules[mod.id]) {
        cur.passedModules[mod.id] = Date.now();
        cur.gameScore = (cur.gameScore || 0) + 25;
        writeState(cur);
        if (global.ZanvoCore && typeof global.ZanvoCore.addXp === 'function') {
          global.ZanvoCore.addXp(25, 'bridge:' + mod.id);
        }
        if (global.ZanvoCore && typeof global.ZanvoCore.showToast === 'function') {
          global.ZanvoCore.showToast('بەشی ' + mod.code + 'ـی پرد تێپەڕێنرا (+25 XP)');
        }
      }
      if (fb) fb.textContent = '✓ نایابە! ' + mod.game.explain;
      setTimeout(function () {
        if (idx < BRIDGE_MODULES.length - 1) renderBridgeShell(container, idx + 1);
        else renderBridgeShell(container, idx);
      }, 650);
    }

    container.querySelectorAll('.zv-bridge-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderBridgeShell(container, Number(btn.getAttribute('data-bidx') || 0));
      });
    });

    container.querySelectorAll('.zv-br-speak').forEach(function (btn) {
      btn.addEventListener('click', function () {
        speak(btn.getAttribute('data-text') || '', 0.62);
      });
    });

    container.querySelectorAll('.zv-br-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-val') || '';
        if (mod.game.type === 'order') {
          pickedTokens.push(val);
          if (tray) tray.textContent = pickedTokens.join(' ');
          return;
        }
        if (val === mod.game.ans) {
          markPassed();
        } else if (fb) {
          fb.textContent = 'هەڵە بوو — دووبارە هەوڵ بدەرەوە.';
        }
      });
    });

    var orderClear = container.querySelector('#zv-br-order-clear');
    if (orderClear) {
      orderClear.addEventListener('click', function () {
        pickedTokens = [];
        if (tray) tray.textContent = '';
      });
    }

    var orderCheck = container.querySelector('#zv-br-order-check');
    if (orderCheck) {
      orderCheck.addEventListener('click', function () {
        var built = pickedTokens.join(' ').trim().toLowerCase();
        if (built === String(mod.game.ans).toLowerCase()) markPassed();
        else if (fb) fb.textContent = 'ڕیزبەندییەکە هێشتا دروست نییە — پاک بکەرەوە و دووبارە هەوڵ بدە.';
      });
    }

    var backA0 = container.querySelector('#zv-br-back-a0');
    if (backA0) {
      backA0.addEventListener('click', function () {
        var host = document.getElementById('zv-bridge-host');
        if (host) host.hidden = true;
        var list = document.getElementById('a1-lessons-list');
        if (list) list.style.display = '';
      });
    }

    var enterA1 = container.querySelector('#zv-br-enter-a1');
    if (enterA1) {
      enterA1.addEventListener('click', function () {
        if (!readyForA1) return;
        var host = document.getElementById('zv-bridge-host');
        if (host) host.hidden = true;
        var list = document.getElementById('a1-lessons-list');
        if (list) list.style.display = '';
        var tabA1 = document.querySelector('#level-selector-grid .level-card[data-level="A1"]');
        if (tabA1) tabA1.click();
      });
    }
  }

  function mountBridgeEntry() {
    var banner = document.getElementById('zv-master-studio-banner');
    var list = document.getElementById('a1-lessons-list');
    if (!banner || !list || !list.parentNode) return;

    if (!document.getElementById('zv-bridge-open-btn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-accent-sm';
      btn.id = 'zv-bridge-open-btn';
      btn.textContent = '🌉 پردی A0→A1';
      banner.appendChild(btn);

      btn.addEventListener('click', function () {
        var host = document.getElementById('zv-bridge-host');
        if (!host) {
          host = document.createElement('div');
          host.id = 'zv-bridge-host';
          host.style.flex = '1 1 auto';
          host.style.minHeight = '0';
          host.style.overflowY = 'auto';
          list.parentNode.insertBefore(host, list);
        }
        host.hidden = false;
        list.style.display = 'none';
        renderBridgeShell(host, 0);
      });
    }
  }

  global.ZanvoBridge = {
    modules: BRIDGE_MODULES,
    isReadyForA1: function () {
      return countPassed(readState()) >= BRIDGE_MODULES.length;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectBridgeCss();
    setTimeout(mountBridgeEntry, 240);
    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () {
        setTimeout(mountBridgeEntry, 140);
      });
    }
  });
})(window);
