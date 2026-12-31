/* ==========================================================================
   Zanvo Pro — Progressive Unlock, 6 Theme Engine & Learner Lexicon (Part 8)
   Sequential Lock • Unlock Banner/Toast • 6 Themes • Word/Sentence Bank
   ========================================================================== */

(function (global) {
  'use strict';

  var THEME_STORAGE_KEY = 'zanvo_theme_v70';
  var UNLOCK_STORAGE_KEY = 'zanvo_unlocked_v70';

  var THEMES = [
    { id: 'aurora-night', name: 'ئۆرۆرای شەو', mode: 'dark', bg: '#070b14', surface: '#0f172a', text: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8', accent2: '#818cf8' },
    { id: 'obsidian-gold', name: 'ڕەشی زێڕین', mode: 'dark', bg: '#09090b', surface: '#18181b', text: '#fafafa', muted: '#a1a1aa', accent: '#fbbf24', accent2: '#f59e0b' },
    { id: 'alabaster-ink', name: 'سپیی مەرەکەب', mode: 'light', bg: '#f8fafc', surface: '#ffffff', text: '#09090b', muted: '#475569', accent: '#0f172a', accent2: '#2563eb' },
    { id: 'emerald-mint', name: 'زمردی سەوز', mode: 'dark', bg: '#04140f', surface: '#0b261e', text: '#ecfdf5', muted: '#86efac', accent: '#34d399', accent2: '#2dd4bf' },
    { id: 'sunset-coral', name: 'مەرجانیی خۆرئاوا', mode: 'dark', bg: '#160910', surface: '#28111e', text: '#fff1f2', muted: '#fda4af', accent: '#fb7185', accent2: '#f97316' },
    { id: 'cyber-violet', name: 'مۆری سایبەر', mode: 'dark', bg: '#0c071b', surface: '#1a1036', text: '#f5f3ff', muted: '#c4b5fd', accent: '#a78bfa', accent2: '#38bdf8' }
  ];

  // Rich A0/A1 learner bank (words, IPA, Kurdish meaning, slow example, collocation)
  var LEARNER_BANK = [
    ['apple', '/ˈæp.əl/', 'سێو', 'A red apple is on the desk.', 'eat a fresh apple'],
    ['book', '/bʊk/', 'کتێب', 'I read one English book daily.', 'open the book'],
    ['water', '/ˈwɔː.tər/', 'ئاو', 'Drink clean water every morning.', 'a glass of water'],
    ['sun', '/sʌn/', 'خۆر', 'The sun rises in the east.', 'bright morning sun'],
    ['moon', '/muːn/', 'مانگ', 'The moon shines at night.', 'full moon tonight'],
    ['pen', '/pɛn/', 'پێنووس', 'Write your name with a blue pen.', 'black ink pen'],
    ['door', '/dɔːr/', 'دەرگا', 'Please close the front door.', 'open the door'],
    ['home', '/hoʊm/', 'ماڵ / ماڵەوە', 'I go home after class.', 'welcome home'],
    ['school', '/skuːl/', 'قوتابخانە', 'Children walk to school early.', 'primary school'],
    ['teacher', '/ˈtiː.tʃər/', 'مامۆستا', 'Our teacher speaks slowly.', 'English teacher'],
    ['student', '/ˈstjuː.dənt/', 'قوتابی / فێرخواز', 'Every student practices daily.', 'new student'],
    ['friend', '/frɛnd/', 'هاوڕێ', 'A good friend helps you.', 'best friend'],
    ['family', '/ˈfæm.əl.i/', 'خێزان', 'My family lives in Kalar.', 'big family'],
    ['bread', '/brɛd/', 'نان', 'Fresh bread smells good.', 'warm bread'],
    ['milk', '/mɪlk/', 'شیر', 'Drink warm milk before sleep.', 'cup of milk'],
    ['tea', '/tiː/', 'چا', 'Would you like hot tea?', 'sweet tea'],
    ['coffee', '/ˈkɒf.i/', 'قاوە', 'Coffee wakes me up.', 'black coffee'],
    ['time', '/taɪm/', 'کات', 'Time is valuable for learning.', 'free time'],
    ['day', '/deɪ/', 'ڕۆژ', 'Today is a great day.', 'every day'],
    ['night', '/naɪt/', 'شەو', 'Good night and sweet dreams.', 'quiet night'],
    ['morning', '/ˈmɔːr.nɪŋ/', 'بەیانی', 'Good morning, everyone.', 'early morning'],
    ['evening', '/ˈiːv.nɪŋ/', 'ئێوارە', 'We study in the evening.', 'late evening'],
    ['city', '/ˈsɪt.i/', 'شار', 'This city grows fast.', 'busy city'],
    ['road', '/roʊd/', 'ڕێگا', 'Drive carefully on the road.', 'main road'],
    ['car', '/kɑːr/', 'ئۆتۆمبێل', 'The car stops at the light.', 'new car'],
    ['bus', '/bʌs/', 'پاس', 'The bus arrives in five minutes.', 'school bus'],
    ['train', '/treɪn/', 'شەمەندەفەر', 'The train is on time.', 'fast train'],
    ['hand', '/hænd/', 'دەست', 'Wash your hands with soap.', 'left hand'],
    ['eye', '/aɪ/', 'چاو', 'Close your eyes and rest.', 'open eyes'],
    ['ear', '/ɪər/', 'گوێ', 'Listen carefully with your ears.', 'good ear'],
    ['voice', '/vɔɪs/', 'دەنگ', 'Speak with a clear voice.', 'calm voice'],
    ['word', '/wɜːrd/', 'وشە', 'Learn ten new words today.', 'key word'],
    ['sentence', '/ˈsɛn.təns/', 'ڕستە', 'Read this sentence slowly.', 'short sentence'],
    ['question', '/ˈkwɛs.tʃən/', 'پرسیار', 'Ask a simple question.', 'easy question'],
    ['answer', '/ˈɑːn.sər/', 'وەڵام', 'Write the correct answer.', 'right answer'],
    ['learn', '/lɜːrn/', 'فێربوون', 'We learn step by step.', 'learn English'],
    ['listen', '/ˈlɪs.ən/', 'گوێگرتن', 'Listen to the slow audio.', 'listen closely'],
    ['speak', '/spiːk/', 'قسەکردن', 'Speak slowly and clearly.', 'speak English'],
    ['read', '/riːd/', 'خوێندنەوە', 'Read aloud for two minutes.', 'read books'],
    ['write', '/raɪt/', 'نووسین', 'Write each letter carefully.', 'write notes']
  ];

  function safeReadJson(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJson(key, val) {
    try {
      global.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { /* ignore */ }
  }

  function findTheme(id) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function applyTheme(themeId) {
    var t = findTheme(themeId);
    var root = document.documentElement;
    root.setAttribute('data-zanvo-theme', t.id);
    root.setAttribute('data-zanvo-mode', t.mode);
    root.style.setProperty('--bg-canvas', t.bg);
    root.style.setProperty('--bg-elevated', t.surface);
    root.style.setProperty('--bg-card', t.surface);
    root.style.setProperty('--bg-card-solid', t.surface);
    root.style.setProperty('--text-primary', t.text);
    root.style.setProperty('--text-secondary', t.muted);
    root.style.setProperty('--accent-sky', t.accent);
    root.style.setProperty('--accent-indigo', t.accent2);

    document.body.style.backgroundColor = t.bg;
    document.body.style.color = t.text;

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', t.bg);

    safeWriteJson(THEME_STORAGE_KEY, t.id);
    notifyUnlock('ڕووکاری «' + t.name + '» چالاک کرا.');
  }

  function getUnlockedMap() {
    var saved = safeReadJson(UNLOCK_STORAGE_KEY, {});
    saved['a0-l01-a-e'] = true;
    return saved;
  }

  function syncUnlocksFromCompletion() {
    var core = global.ZanvoCore;
    var batches = global.ZANVO_A0_BATCHES || [];
    var unlocked = getUnlockedMap();
    var completed = (core && core.state && core.state.unified && core.state.unified.completedLessons) || {};

    unlocked['a0-l01-a-e'] = true;
    for (var i = 0; i < batches.length; i++) {
      var lesson = batches[i];
      if (!lesson || !lesson.id) continue;
      if (i === 0) {
        unlocked[lesson.id] = true;
      } else {
        var prev = batches[i - 1];
        if (prev && completed[prev.id] && !unlocked[lesson.id]) {
          unlocked[lesson.id] = true;
          notifyUnlock('پیرۆزە! وانەی «' + lesson.title + '» بۆت کرایەوە.');
        }
      }
    }
    safeWriteJson(UNLOCK_STORAGE_KEY, unlocked);
    return unlocked;
  }

  function notifyUnlock(message) {
    var host = document.getElementById('zanvo-toast-container');
    if (!host) return;
    var banner = document.createElement('div');
    banner.className = 'toast-msg zv-unlock-banner';
    banner.style.animation = 'zvCardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both';
    banner.textContent = message;
    host.appendChild(banner);
    setTimeout(function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
    }, 3400);
  }

  function mountThemeSwitcher() {
    var modalBody = document.querySelector('#settings-modal .modal-body');
    if (!modalBody || document.getElementById('zanvo-theme-switcher')) return;

    var wrap = document.createElement('div');
    wrap.id = 'zanvo-theme-switcher';
    wrap.className = 'setting-row';
    wrap.style.flexDirection = 'column';
    wrap.style.alignItems = 'stretch';

    var label = document.createElement('strong');
    label.textContent = '٦ ڕەنگی مۆدێرن (لەگەڵ ڕەش و سپی)';
    wrap.appendChild(label);

    var grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
    grid.style.gap = '8px';
    grid.style.marginTop = '8px';

    THEMES.forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary-sm';
      btn.style.justifyContent = 'flex-start';
      btn.style.borderColor = t.accent;
      btn.innerHTML = '<span style="width:12px;height:12px;border-radius:99px;background:' + t.accent + ';display:inline-block;"></span> ' + t.name;
      btn.addEventListener('click', function () {
        applyTheme(t.id);
      });
      grid.appendChild(btn);
    });

    wrap.appendChild(grid);
    modalBody.insertBefore(wrap, modalBody.firstChild);
  }

  function applySequentialLocksToDom() {
    var list = document.getElementById('a1-lessons-list');
    var core = global.ZanvoCore;
    if (!list || !core || core.state.unified.activeLevel !== 'A0') return;

    var unlocked = syncUnlocksFromCompletion();
    var cards = list.querySelectorAll('.lesson-card');
    cards.forEach(function (card) {
      var lid = card.getAttribute('data-lesson-id');
      var isOpen = !!unlocked[lid];
      var lockBadge = card.querySelector('.zv-lock-tag');

      if (!isOpen) {
        card.style.opacity = '0.58';
        card.style.filter = 'grayscale(0.55)';
        if (!lockBadge) {
          lockBadge = document.createElement('div');
          lockBadge.className = 'zv-lock-tag lesson-mistake';
          lockBadge.textContent = '🔒 قوفڵە — سەرەتا وانەی پێشوو تەواو بکە و تاقیکردنەوەکەی ببە.';
          card.insertBefore(lockBadge, card.firstChild);
        }
        card.querySelectorAll('.zv-complete-btn, .zv-quiz-opt').forEach(function (el) {
          el.disabled = true;
        });
      } else {
        card.style.opacity = '1';
        card.style.filter = 'none';
        if (lockBadge && lockBadge.parentNode) lockBadge.parentNode.removeChild(lockBadge);
        card.querySelectorAll('.zv-complete-btn, .zv-quiz-opt').forEach(function (el) {
          el.disabled = false;
        });
      }
    });
  }

  function injectLearnerPhrasebook() {
    var statsSection = document.getElementById('view-stats');
    if (!statsSection || document.getElementById('zanvo-phrasebook-card')) return;

    var card = document.createElement('div');
    card.id = 'zanvo-phrasebook-card';
    card.className = 'backup-card';
    card.style.marginTop = '14px';

    var rows = LEARNER_BANK.map(function (item) {
      return (
        '<div class="lesson-topic-block">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong class="en-phrase">' + item[0] + '</strong>' +
            '<span class="ipa-tag">' + item[1] + '</span>' +
          '</div>' +
          '<div style="color:#34d399;font-weight:700;">' + item[2] + '</div>' +
          '<div dir="ltr" style="font-size:0.86rem;color:#cbd5e1;">' + item[3] + '</div>' +
          '<div dir="ltr" style="font-size:0.8rem;color:#94a3b8;">Collocation: ' + item[4] + '</div>' +
        '</div>'
      );
    }).join('');

    card.innerHTML = '<h3>فەرهەنگی دەنگی و ڕستەی بنەڕەتی (٤٠ وشەی یەکەم)</h3>' + rows;
    statsSection.appendChild(card);
  }

  global.ZanvoUnlockThemes = {
    themes: THEMES,
    lexicon: LEARNER_BANK,
    applyTheme: applyTheme,
    syncUnlocksFromCompletion: syncUnlocksFromCompletion,
    applySequentialLocksToDom: applySequentialLocksToDom
  };

  document.addEventListener('DOMContentLoaded', function () {
    var savedTheme = safeReadJson(THEME_STORAGE_KEY, 'aurora-night');
    applyTheme(savedTheme);
    mountThemeSwitcher();
    injectLearnerPhrasebook();
    syncUnlocksFromCompletion();
    setTimeout(applySequentialLocksToDom, 120);

    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () {
        setTimeout(applySequentialLocksToDom, 60);
      });
    }
  });
})(window);
