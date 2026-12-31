'use strict';
/* ============================================================================
 * zanvo-deepseek-purge-duolingo.js
 * Zanvo Pro — 360° Purge · De-Clutter · Duolingo-Grade Architecture
 * Vanilla JS · Zero Dependencies · RTL Central Kurdish UI · LTR English/IPA
 * ========================================================================== */
(function () {

  /* ---------------------------------------------------------------------------
   * 0. CONSTANTS & CONFIG
   * ------------------------------------------------------------------------- */
  const VERSION       = '3.0.0';
  const MOUNT_ID      = 'zanvo-duolingo-root';
  const STYLE_ID      = 'zanvo-duolingo-style';

  const KEYS = Object.freeze({
    unified:    'zanvo_unified_v61',
    gamify:     'zanvo_v64_gamify',
    a1:         'zanvo_a1_engine_v78',
    onboarding: 'zanvo_onboarding_v75',
    theme:      'zanvo_theme_mode_v1',
    quarantine: 'zanvo_quarantine_v1',
    backup:     'zanvo_backup_v1'
  });

  const MODES = Object.freeze({ SYSTEM: 'system', LIGHT: 'light', DARK: 'dark' });

  const VIEWS = Object.freeze({
    PATH:     'path',
    PRACTICE: 'practice',
    LEXICON:  'lexicon',
    SRS:      'srs',
    PROFILE:  'profile'
  });

  /* ---------------------------------------------------------------------------
   * 1. LOGGING & ERROR BOUNDARY
   * ------------------------------------------------------------------------- */
  const logs = [];
  function log(tag, msg) {
    const entry = { t: Date.now(), tag: String(tag), msg: String(msg) };
    logs.push(entry);
    if (logs.length > 250) logs.shift();
  }
  function safe(fn, fallback) {
    try { return fn(); }
    catch (e) { log('error', (e && e.message) || e); return fallback; }
  }
  window.addEventListener('error', function (e) {
    log('window.error', (e && e.message) || 'unknown');
  });
  window.addEventListener('unhandledrejection', function (e) {
    log('unhandledrejection', (e && e.reason && e.reason.message) || 'unknown');
  });

  /* ---------------------------------------------------------------------------
   * 2. SAFE STORAGE + QUARANTINE
   * ------------------------------------------------------------------------- */
  function safeGet(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw);
    } catch (e) {
      quarantine(key);
      return null;
    }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { log('storage.set.fail', key + ':' + e.message); return false; }
  }
  function quarantine(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      let q = {};
      try { q = JSON.parse(localStorage.getItem(KEYS.quarantine) || '{}'); } catch (_) { q = {}; }
      q[key] = { at: Date.now(), raw: String(raw).slice(0, 4000) };
      localStorage.setItem(KEYS.quarantine, JSON.stringify(q));
      localStorage.removeItem(key);
      log('quarantine', key);
    } catch (e) { /* ignore */ }
  }

  /* ---------------------------------------------------------------------------
   * 3. ARRAY DEDUPLICATION (preserves non-empty items)
   * ------------------------------------------------------------------------- */
  function dedupe(arr, keyFn) {
    if (!Array.isArray(arr)) return arr;
    const seen = new Set();
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      if (it == null) continue;
      if (typeof it === 'object' && !Array.isArray(it) && Object.keys(it).length === 0) continue;
      if (typeof it === 'string' && it.trim() === '') continue;
      const k = keyFn ? keyFn(it) : (typeof it === 'object' ? JSON.stringify(it) : String(it));
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(it);
    }
    return out;
  }

  /* ---------------------------------------------------------------------------
   * 4. CONTENT BANK — deterministic, zero placeholders
   * ------------------------------------------------------------------------- */
  const CONTENT = {
    a0: {
      id: 'a0', title: 'A0 Foundations', titleKu: 'بنەمای A0', locked: false,
      sections: [
        {
          id: 'a0-phon', title: 'Phonetics', titleKu: 'فۆنێتیک', icon: '🔤',
          items: [
            { ku: 'ب', en: '/b/', ipa: 'b', note: 'وەک b لە "bat".', mistake: 'لە "پ" جیاکەرەوە: ب دەنگی نەرمە.' },
            { ku: 'پ', en: '/p/', ipa: 'p', note: 'وەک p لە "pat".', mistake: 'لە "ب" جیاکەرەوە: پ دەنگی توندە.' },
            { ku: 'ت', en: '/t/', ipa: 't', note: 'وەک t لە "top".', mistake: 'لە "د" جیاکەرەوە.' },
            { ku: 'ج', en: '/dʒ/', ipa: 'dʒ', note: 'وەک j لە "jam".', mistake: 'لە "چ" جیاکەرەوە.' },
            { ku: 'چ', en: '/tʃ/', ipa: 'tʃ', note: 'وەک ch لە "chat".', mistake: 'لە "ج" جیاکەرەوە.' },
            { ku: 'خ', en: '/x/', ipa: 'x', note: 'وەک ch لە "loch".', mistake: 'لە "ه" و "ق" جیاکەرەوە.' },
            { ku: 'د', en: '/d/', ipa: 'd', note: 'وەک d لە "dog".', mistake: 'لە "ت" جیاکەرەوە.' },
            { ku: 'ر', en: '/r/', ipa: 'r', note: 'وەک r لە "run" (لەرزین).', mistake: 'دەنگی ڕ توندترە: "ڕ".' },
            { ku: 'ز', en: '/z/', ipa: 'z', note: 'وەک z لە "zoo".', mistake: 'لە "س" جیاکەرەوە.' },
            { ku: 'ژ', en: '/ʒ/', ipa: 'ʒ', note: 'وەک s لە "measure".', mistake: 'لە "ش" جیاکەرەوە.' },
            { ku: 'س', en: '/s/', ipa: 's', note: 'وەک s لە "sun".', mistake: 'لە "ز" جیاکەرەوە.' },
            { ku: 'ش', en: '/ʃ/', ipa: 'ʃ', note: 'وەک sh لە "ship".', mistake: 'لە "ژ" جیاکەرەوە.' },
            { ku: 'ع', en: '/ʕ/', ipa: 'ʕ', note: 'دەنگی قوڕگ.', mistake: 'لە "ئ" جیاکەرەوە.' },
            { ku: 'غ', en: '/ɣ/', ipa: 'ɣ', note: 'وەک gh لە "ghost" (نەرم).', mistake: 'لە "خ" جیاکەرەوە.' },
            { ku: 'ف', en: '/f/', ipa: 'f', note: 'وەک f لە "fan".', mistake: 'لە "ڤ" جیاکەرەوە.' },
            { ku: 'ڤ', en: '/v/', ipa: 'v', note: 'وەک v لە "van".', mistake: 'لە "ف" جیاکەرەوە.' },
            { ku: 'ق', en: '/q/', ipa: 'q', note: 'دەنگی قوڕگ (ق).', mistake: 'لە "ک" جیاکەرەوە.' },
            { ku: 'ک', en: '/k/', ipa: 'k', note: 'وەک k لە "kite".', mistake: 'لە "ق" جیاکەرەوە.' },
            { ku: 'گ', en: '/g/', ipa: 'g', note: 'وەک g لە "go".', mistake: 'لە "ک" جیاکەرەوە.' },
            { ku: 'ل', en: '/l/', ipa: 'l', note: 'وەک l لە "leg".', mistake: 'دەنگی ڵ توندترە: "ڵ".' },
            { ku: 'م', en: '/m/', ipa: 'm', note: 'وەک m لە "man".', mistake: '—' },
            { ku: 'ن', en: '/n/', ipa: 'n', note: 'وەک n لە "no".', mistake: '—' },
            { ku: 'ه', en: '/h/', ipa: 'h', note: 'وەک h لە "hat".', mistake: 'لە "خ" جیاکەرەوە.' },
            { ku: 'و', en: '/w/', ipa: 'w', note: 'وەک w لە "water".', mistake: 'وەک بزوێنەری "و" /uː/ جیاکەرەوە.' },
            { ku: 'ی', en: '/j/', ipa: 'j', note: 'وەک y لە "yes".', mistake: 'وەک بزوێنەری "ی" /iː/ جیاکەرەوە.' }
          ]
        },
        {
          id: 'a0-num', title: 'Numbers 1–10', titleKu: 'ژمارەکان ١–١٠', icon: '🔢',
          items: [
            { ku: 'یەک', en: 'one', ipa: 'jak', note: 'ژمارەی یەکەم.', mistake: '—' },
            { ku: 'دوو', en: 'two', ipa: 'duː', note: 'ژمارەی دووەم.', mistake: '—' },
            { ku: 'سێ', en: 'three', ipa: 'seː', note: 'ژمارەی سێیەم.', mistake: '—' },
            { ku: 'چوار', en: 'four', ipa: 'tʃwaːr', note: 'ژمارەی چوارەم.', mistake: '—' },
            { ku: 'پێنج', en: 'five', ipa: 'peːndʒ', note: 'ژمارەی پێنجەم.', mistake: '—' },
            { ku: 'شەش', en: 'six', ipa: 'ʃaʃ', note: 'ژمارەی شەشەم.', mistake: '—' },
            { ku: 'حەوت', en: 'seven', ipa: 'hawt', note: 'ژمارەی حەوتەم.', mistake: '—' },
            { ku: 'هەشت', en: 'eight', ipa: 'haʃt', note: 'ژمارەی هەشتەم.', mistake: '—' },
            { ku: 'نۆ', en: 'nine', ipa: 'noː', note: 'ژمارەی نۆیەم.', mistake: '—' },
            { ku: 'دە', en: 'ten', ipa: 'da', note: 'ژمارەی دەیەم.', mistake: '—' }
          ]
        },
        {
          id: 'a0-greet', title: 'Greetings', titleKu: 'سڵاوکردن', icon: '👋',
          items: [
            { ku: 'سڵاو', en: 'hello', ipa: 'slaːw', note: 'سڵاوکردنی گشتی.', mistake: '—' },
            { ku: 'بەخێربێی', en: 'welcome', ipa: 'baxejrbɛjiː', note: 'پێشوازی کردن.', mistake: '—' },
            { ku: 'سوپاس', en: 'thank you', ipa: 'supaːs', note: 'سوپاسگوزاری.', mistake: '—' },
            { ku: 'بەڵێ', en: 'yes', ipa: 'balɛː', note: 'پەسەندکردن.', mistake: '—' },
            { ku: 'نەخێر', en: 'no', ipa: 'naxɛjr', note: 'ڕەتکردنەوە.', mistake: '—' },
            { ku: 'بەیانیت باش', en: 'good morning', ipa: 'bajaːnɪt baːʃ', note: 'بەیانی باش.', mistake: '—' },
            { ku: 'شەو باش', en: 'good night', ipa: 'ʃaw baːʃ', note: 'شەو باش.', mistake: '—' },
            { ku: 'خوات لەگەڵ', en: 'goodbye', ipa: 'xwaːt lagal', note: 'خداحافظ.', mistake: '—' }
          ]
        }
      ]
    },

    bridge: {
      id: 'bridge', title: 'Bridge', titleKu: 'پرد', locked: false,
      sections: [
        {
          id: 'br-svo', title: 'SVO Order', titleKu: 'ڕیزبەندی SVO', icon: '🧱',
          items: [
            { ku: 'من نان دەخۆم', en: 'I eat bread', ipa: 'mɪn naːn daxom', note: 'S=من، V=دەخۆم، O=نان.', mistake: 'لە ئینگلیزیدا "I bread eat" هەڵە نییە بەڵام لە کوردی ڕیزبەندی SVO یە.' },
            { ku: 'تۆ چا دەخۆیتەوە', en: 'You drink tea', ipa: 'toː tʃaː daxojtawa', note: 'S=تۆ، V=دەخۆیتەوە، O=چا.', mistake: '—' },
            { ku: 'ئەو کتێب دەخوێنێتەوە', en: 'He reads a book', ipa: 'aw kteːb daxweːneːtawa', note: 'S=ئەو، V=دەخوێنێتەوە، O=کتێب.', mistake: '—' },
            { ku: 'ئێمە قسە دەکەین', en: 'We speak', ipa: 'eːma qsa dakaːjn', note: 'S=ئێمە، V=دەکەین، O=قسە.', mistake: '—' }
          ]
        },
        {
          id: 'br-cont', title: 'Contractions', titleKu: 'کورتکراوەکان', icon: '🔗',
          items: [
            { ku: 'دەخۆم', en: 'I eat', ipa: 'daxom', note: 'دە + خۆم = دەخۆم.', mistake: 'لە "دەخۆیت" (تۆ) جیاکەرەوە.' },
            { ku: 'دەچم', en: 'I go', ipa: 'datʃɪm', note: 'دە + چم = دەچم.', mistake: 'لە "دەچیت" (تۆ) جیاکەرەوە.' },
            { ku: 'دەکەم', en: 'I do', ipa: 'dakam', note: 'دە + کەم = دەکەم.', mistake: '—' }
          ]
        },
        {
          id: 'br-q', title: 'Questions', titleKu: 'پرسیارەکان', icon: '❓',
          items: [
            { ku: 'چیت دەوێت؟', en: 'What do you want?', ipa: 'tʃiːt dawɛːt', note: 'چی = what، دەوێت = want.', mistake: '—' },
            { ku: 'کوێ دەچیت؟', en: 'Where are you going?', ipa: 'kweː datʃiːt', note: 'کوێ = where.', mistake: '—' },
            { ku: 'کێی؟', en: 'Who are you?', ipa: 'keːj', note: 'کێ = who.', mistake: '—' }
          ]
        }
      ]
    },

    a1: {
      id: 'a1', title: 'A1 Core', titleKu: 'A1 ناوەکی', locked: false,
      sections: [
        {
          id: 'a1-gram', title: 'Grammar', titleKu: 'ڕێزمان', icon: '📐',
          items: [
            { ku: 'من', en: 'I', ipa: 'mɪn', note: 'جێناوی کەسی یەکەم.', mistake: '—' },
            { ku: 'تۆ', en: 'you (sg)', ipa: 'toː', note: 'جێناوی کەسی دووەم.', mistake: '—' },
            { ku: 'ئەو', en: 'he/she', ipa: 'aw', note: 'جێناوی کەسی سێیەم.', mistake: '—' },
            { ku: 'ئێمە', en: 'we', ipa: 'eːma', note: 'جێناوی کەسی یەکەمی کۆ.', mistake: '—' },
            { ku: 'ئێوە', en: 'you (pl)', ipa: 'eːwa', note: 'جێناوی کەسی دووەمی کۆ.', mistake: '—' },
            { ku: 'ئەوان', en: 'they', ipa: 'awaːn', note: 'جێناوی کەسی سێیەمی کۆ.', mistake: '—' }
          ]
        },
        {
          id: 'a1-dial', title: 'Dialogue: At the Shop', titleKu: 'دیالۆگ: لە دوکان', icon: '🛒',
          items: [
            { ku: 'سڵاو، چەندە؟', en: 'Hello, how much?', ipa: 'slaːw, tʃanda', note: 'چەند = how much.', mistake: '—' },
            { ku: 'ئەمە دە دینارە', en: 'This is 10 dinars', ipa: 'ama da diːnaːra', note: 'ئەمە = this.', mistake: '—' },
            { ku: 'سوپاس، بەڵێ', en: 'Thanks, yes', ipa: 'supaːs, balɛː', note: '—', mistake: '—' },
            { ku: 'بەخێربێی', en: 'Welcome', ipa: 'baxejrbɛjiː', note: '—', mistake: '—' },
            { ku: 'خوات لەگەڵ', en: 'Goodbye', ipa: 'xwaːt lagal', note: '—', mistake: '—' },
            { ku: 'بەیانی باش', en: 'Good morning', ipa: 'bajaːniː baːʃ', note: '—', mistake: '—' }
          ]
        },
        {
          id: 'a1-story', title: 'Story: My Day', titleKu: 'چیرۆک: ڕۆژی من', icon: '📖',
          items: [
            { ku: 'من بەیانی هەڵدەستم', en: 'I wake up in the morning', ipa: 'mɪn bajaːniː haldastɪm', note: 'هەڵدەستم = I wake up.', mistake: '—' },
            { ku: 'نان دەخۆم', en: 'I eat bread', ipa: 'naːn daxom', note: 'نان = bread.', mistake: '—' },
            { ku: 'دەچم بۆ قوتابخانە', en: 'I go to school', ipa: 'datʃɪm boː qutaːbxana', note: 'بۆ = to.', mistake: '—' },
            { ku: 'کتێب دەخوێنمەوە', en: 'I read a book', ipa: 'kteːb daxweːnɪmawa', note: 'دەخوێنمەوە = I read.', mistake: '—' },
            { ku: 'شەو دەگەڕێمەوە ماڵ', en: 'In the evening I return home', ipa: 'ʃaw dagarɪmawa maːl', note: 'دەگەڕێمەوە = I return.', mistake: '—' }
          ]
        }
      ]
    },

    a2: { id: 'a2', title: 'A2', titleKu: 'A2', locked: true, sections: [
      { id: 'a2-past', title: 'Past Tense', titleKu: 'کاتی ڕابردوو', icon: '⏪', items: [] },
      { id: 'a2-comp', title: 'Comparatives', titleKu: 'بەراوردکاری', icon: '⚖️', items: [] }
    ]},
    b1: { id: 'b1', title: 'B1', titleKu: 'B1', locked: true, sections: [
      { id: 'b1-cond', title: 'Conditionals', titleKu: 'مەرجی', icon: '🔀', items: [] },
      { id: 'b1-pass', title: 'Passive Voice', titleKu: 'دەنگی ناچالاک', icon: '🔄', items: [] }
    ]},
    b2: { id: 'b2', title: 'B2', titleKu: 'B2', locked: true, sections: [
      { id: 'b2-idiom', title: 'Idioms', titleKu: 'ئیدیۆمەکان', icon: '💬', items: [] }
    ]},
    c1: { id: 'c1', title: 'C1', titleKu: 'C1', locked: true, sections: [
      { id: 'c1-acad', title: 'Academic Kurdish', titleKu: 'کوردی ئەکادیمی', icon: '🎓', items: [] }
    ]},
    c2: { id: 'c2', title: 'C2', titleKu: 'C2', locked: true, sections: [
      { id: 'c2-lit', title: 'Literary Kurdish', titleKu: 'کوردی وێژەیی', icon: '📜', items: [] }
    ]}
  };

  const LEVEL_ORDER = ['a0', 'bridge', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

  /* ---------------------------------------------------------------------------
   * 5. STATE (persisted + in-memory)
   * ------------------------------------------------------------------------- */
  const state = {
    view: VIEWS.PATH,
    theme: MODES.SYSTEM,
    xp: 0,
    streak: 0,
    accuracy: 0,
    attempts: 0,
    correct: 0,
    activeSectionId: null,
    activeTab: 'learn',
    drawerOpen: false,
    srsQueue: [],
    srsIndex: 0,
    logs,
    duplicatesRemoved: 0,
    quarantinedKeys: []
  };

  function loadState() {
    const g = safeGet(KEYS.gamify) || {};
    state.xp = Number(g.xp) || 0;
    state.streak = Number(g.streak) || 0;
    state.attempts = Number(g.attempts) || 0;
    state.correct = Number(g.correct) || 0;
    state.accuracy = state.attempts > 0 ? Math.round((state.correct / state.attempts) * 100) : 0;
    const t = safeGet(KEYS.theme);
    state.theme = (t && t.mode && MODES[t.mode.toUpperCase()]) || MODES.SYSTEM;
  }
  function saveState() {
    safeSet(KEYS.gamify, {
      xp: state.xp, streak: state.streak,
      attempts: state.attempts, correct: state.correct,
      updated: Date.now()
    });
    safeSet(KEYS.theme, { mode: state.theme });
  }

  /* ---------------------------------------------------------------------------
   * 6. THEME SYSTEM (strictly 3 modes)
   * ------------------------------------------------------------------------- */
  const mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function effectiveTheme() {
    if (state.theme === MODES.LIGHT) return 'light';
    if (state.theme === MODES.DARK) return 'dark';
    return (mql && mql.matches) ? 'dark' : 'light';
  }
  function applyTheme() {
    const eff = effectiveTheme();
    const root = document.getElementById(MOUNT_ID) || document.documentElement;
    root.setAttribute('data-theme', eff);
    root.setAttribute('data-theme-mode', state.theme);
    log('theme.apply', state.theme + '->' + eff);
  }
  function setTheme(mode) {
    if (!MODES[mode.toUpperCase()]) return;
    state.theme = mode;
    saveState();
    applyTheme();
    renderThemeButtons();
  }
  if (mql && mql.addEventListener) {
    mql.addEventListener('change', function () { if (state.theme === MODES.SYSTEM) applyTheme(); });
  }

  /* ---------------------------------------------------------------------------
   * 7. DOM PURGE — duplicates, clutter, stale styles, orphan overlays
   * ------------------------------------------------------------------------- */
  function purgeDOM() {
    let removed = 0;

    /* 7.1 Remove duplicate elements carrying the same data-zanvo-role */
    const seen = new Map();
    document.querySelectorAll('[data-zanvo-role]').forEach(function (el) {
      const role = el.getAttribute('data-zanvo-role');
      if (seen.has(role)) { el.remove(); removed++; }
      else { seen.set(role, el); }
    });

    /* 7.2 Remove duplicate banners / stacked toolbars */
    const bannerSelectors = ['.zanvo-banner', '.zanvo-toolbar', '.zanvo-floating-panel'];
    bannerSelectors.forEach(function (sel) {
      const list = document.querySelectorAll(sel);
      for (let i = 1; i < list.length; i++) { list[i].remove(); removed++; }
    });

    /* 7.3 Remove orphan overlays that have no content */
    document.querySelectorAll('[class*="overlay"], [class*="modal-backdrop"]').forEach(function (el) {
      if (!el.textContent || el.textContent.trim() === '') { el.remove(); removed++; }
    });

    /* 7.4 Strip stale inline styles injected by previous patches */
    const staleProps = ['position', 'top', 'left', 'right', 'bottom', 'z-index', 'transform'];
    document.querySelectorAll('[data-zanvo-stale]').forEach(function (el) {
      staleProps.forEach(function (p) { el.style.removeProperty(p); });
      el.removeAttribute('data-zanvo-stale');
      removed++;
    });
    if (document.body) {
      staleProps.forEach(function (p) { document.body.style.removeProperty(p); });
      document.body.style.removeProperty('overflow');
    }

    state.duplicatesRemoved += removed;
    log('purge.dom', 'removed=' + removed);
    return removed;
  }

  /* 7.5 Deduplicate arrays inside preserved state keys */
  function purgeState() {
    let fixed = 0;
    [KEYS.unified, KEYS.a1, KEYS.onboarding].forEach(function (key) {
      const obj = safeGet(key);
      if (!obj || typeof obj !== 'object') return;
      let changed = false;
      Object.keys(obj).forEach(function (k) {
        if (Array.isArray(obj[k])) {
          const before = obj[k].length;
          obj[k] = dedupe(obj[k]);
          if (obj[k].length !== before) changed = true;
        }
      });
      if (changed) { safeSet(key, obj); fixed++; }
    });
    log('purge.state', 'fixedKeys=' + fixed);
    return fixed;
  }

  /* 7.6 Quarantine scan — collect currently quarantined keys */
  function scanQuarantine() {
    const q = safeGet(KEYS.quarantine) || {};
    state.quarantinedKeys = Object.keys(q);
  }

  /* ---------------------------------------------------------------------------
   * 8. TTS (slow/normal queue)
   * ------------------------------------------------------------------------- */
  const tts = {
    queue: [], busy: false,
    speak: function (text, lang, rate) {
      if (!('speechSynthesis' in window)) return;
      this.queue.push({ text: text, lang: lang || 'ku', rate: rate || 1 });
      this._drain();
    },
    _drain: function () {
      const self = this;
      if (this.busy || this.queue.length === 0) return;
      this.busy = true;
      const job = this.queue.shift();
      const u = new SpeechSynthesisUtterance(job.text);
      u.lang = job.lang === 'ku' ? 'ar-SA' : 'en-US';
      u.rate = job.rate;
      u.onend = function () { self.busy = false; self._drain(); };
      u.onerror = function () { self.busy = false; self._drain(); };
      try { window.speechSynthesis.speak(u); }
      catch (e) { self.busy = false; self._drain(); }
    }
  };

  /* ---------------------------------------------------------------------------
   * 9. HAPTICS
   * ------------------------------------------------------------------------- */
  function haptic(pattern) {
    if (navigator && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) {} }
  }

  /* ---------------------------------------------------------------------------
   * 10. CSS INJECTION
   * ------------------------------------------------------------------------- */
  const CSS = `
  #${MOUNT_ID}{
    --bg:#ffffff;--surface:#f8fafc;--ink:#0f172a;--muted:#64748b;
    --border:#e2e8f0;--accent:#22c55e;--accent-2:#16a34a;
    --danger:#ef4444;--warn:#f59e0b;--radius:14px;
    --shadow:0 4px 14px rgba(0,0,0,.08);
    position:fixed;inset:0;z-index:99999;background:var(--bg);color:var(--ink);
    font-family:'Segoe UI',system-ui,-apple-system,sans-serif;
    display:flex;flex-direction:column;direction:rtl;
    height:100dvh;overflow:hidden;
    padding-top:env(safe-area-inset-top);
    padding-bottom:env(safe-area-inset-bottom);
    padding-left:env(safe-area-inset-left);
    padding-right:env(safe-area-inset-right);
  }
  #${MOUNT_ID}[data-theme="dark"]{
    --bg:#000000;--surface:#141414;--ink:#f5f5f5;--muted:#a1a1aa;
    --border:#27272a;--accent:#22c55e;--accent-2:#16a34a;
    --shadow:0 4px 14px rgba(0,0,0,.4);
  }
  #${MOUNT_ID} .z-header{
    display:flex;align-items:center;justify-content:space-between;
    padding:10px 16px;background:var(--surface);border-bottom:1px solid var(--border);
    flex-shrink:0;
  }
  #${MOUNT_ID} .z-brand{font-weight:800;font-size:17px;letter-spacing:.3px;}
  #${MOUNT_ID} .z-brand small{color:var(--muted);font-weight:400;font-size:11px;margin-inline-start:6px;}
  #${MOUNT_ID} .z-theme-btn{
    background:var(--bg);border:1px solid var(--border);color:var(--ink);
    padding:6px 12px;border-radius:999px;cursor:pointer;font-size:13px;
  }
  #${MOUNT_ID} .z-main{
    flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;
    position:relative;
  }
  #${MOUNT_ID} .z-view{display:none;padding:16px;max-width:640px;margin:0 auto;width:100%;box-sizing:border-box;}
  #${MOUNT_ID} .z-view.active{display:block;}
  #${MOUNT_ID} .z-nav{
    display:flex;background:var(--surface);border-top:1px solid var(--border);
    flex-shrink:0;
  }
  #${MOUNT_ID} .z-nav button{
    flex:1;background:transparent;border:none;color:var(--muted);
    padding:10px 4px;cursor:pointer;font-size:11px;font-family:inherit;
    display:flex;flex-direction:column;align-items:center;gap:2px;
  }
  #${MOUNT_ID} .z-nav button.active{color:var(--accent);font-weight:700;}
  #${MOUNT_ID} .z-nav button .ic{font-size:18px;}
  #${MOUNT_ID} .z-path-node{
    display:flex;align-items:center;gap:12px;padding:12px;
    background:var(--surface);border:1px solid var(--border);
    border-radius:var(--radius);margin-bottom:10px;cursor:pointer;
    transition:transform .12s,box-shadow .12s;
  }
  #${MOUNT_ID} .z-path-node:active{transform:scale(.97);}
  #${MOUNT_ID} .z-path-node.locked{opacity:.5;cursor:not-allowed;}
  #${MOUNT_ID} .z-path-node .node-icon{
    width:44px;height:44px;border-radius:50%;background:var(--accent);
    color:#fff;display:flex;align-items:center;justify-content:center;
    font-size:20px;flex-shrink:0;
  }
  #${MOUNT_ID} .z-path-node.locked .node-icon{background:var(--muted);}
  #${MOUNT_ID} .z-path-node .node-body{flex:1;min-width:0;}
  #${MOUNT_ID} .z-path-node .node-title{font-weight:700;font-size:15px;}
  #${MOUNT_ID} .z-path-node .node-sub{color:var(--muted);font-size:12px;margin-top:2px;}
  #${MOUNT_ID} .z-drawer{
    position:fixed;left:0;right:0;bottom:0;top:auto;
    background:var(--bg);border-top-left-radius:20px;border-top-right-radius:20px;
    border-top:1px solid var(--border);box-shadow:0 -8px 30px rgba(0,0,0,.2);
    max-height:85dvh;display:flex;flex-direction:column;
    transform:translateY(100%);transition:transform .22s ease;
    z-index:100000;padding-bottom:env(safe-area-inset-bottom);
  }
  #${MOUNT_ID} .z-drawer.open{transform:translateY(0);}
  #${MOUNT_ID} .z-drawer-head{
    display:flex;align-items:center;justify-content:space-between;
    padding:14px 16px;border-bottom:1px solid var(--border);flex-shrink:0;
  }
  #${MOUNT_ID} .z-drawer-head h3{margin:0;font-size:16px;}
  #${MOUNT_ID} .z-drawer-close{
    background:transparent;border:none;color:var(--muted);font-size:24px;
    cursor:pointer;line-height:1;padding:0 6px;
  }
  #${MOUNT_ID} .z-drawer-tabs{
    display:flex;border-bottom:1px solid var(--border);flex-shrink:0;
  }
  #${MOUNT_ID} .z-drawer-tabs button{
    flex:1;background:transparent;border:none;color:var(--muted);
    padding:10px;cursor:pointer;font-family:inherit;font-size:13px;
    border-bottom:2px solid transparent;
  }
  #${MOUNT_ID} .z-drawer-tabs button.active{
    color:var(--accent);border-bottom-color:var(--accent);font-weight:700;
  }
  #${MOUNT_ID} .z-drawer-body{
    flex:1;overflow-y:auto;padding:16px;-webkit-overflow-scrolling:touch;
  }
  #${MOUNT_ID} .z-item{
    background:var(--surface);border:1px solid var(--border);
    border-radius:var(--radius);padding:12px;margin-bottom:10px;
  }
  #${MOUNT_ID} .z-item .ku{font-size:17px;font-weight:700;direction:rtl;}
  #${MOUNT_ID} .z-item .en{color:var(--muted);font-size:13px;direction:ltr;margin-top:2px;}
  #${MOUNT_ID} .z-item .ipa{color:var(--accent-2);font-size:12px;direction:ltr;margin-top:2px;}
  #${MOUNT_ID} .z-item .note{color:var(--muted);font-size:12px;margin-top:6px;line-height:1.6;}
  #${MOUNT_ID} .z-item .mistake{color:var(--warn);font-size:12px;margin-top:4px;}
  #${MOUNT_ID} .z-btn{
    background:var(--accent);color:#fff;border:none;padding:10px 18px;
    border-radius:999px;cursor:pointer;font-family:inherit;font-size:14px;
    font-weight:600;transition:transform .1s;
  }
  #${MOUNT_ID} .z-btn:active{transform:scale(.96);}
  #${MOUNT_ID} .z-btn.secondary{background:var(--surface);color:var(--ink);border:1px solid var(--border);}
  #${MOUNT_ID} .z-btn.danger{background:var(--danger);}
  #${MOUNT_ID} .z-opt{
    display:block;width:100%;text-align:right;padding:12px 14px;margin-bottom:8px;
    background:var(--surface);border:1px solid var(--border);border-radius:12px;
    cursor:pointer;font-family:inherit;font-size:14px;color:var(--ink);
    transition:all .12s;
  }
  #${MOUNT_ID} .z-opt:active{transform:scale(.98);}
  #${MOUNT_ID} .z-opt.correct{background:#dcfce7;border-color:var(--accent);color:#166534;}
  #${MOUNT_ID} .z-opt.wrong{background:#fee2e2;border-color:var(--danger);color:#991b1b;}
  #${MOUNT_ID}[data-theme="dark"] .z-opt.correct{background:#052e16;color:#86efac;}
  #${MOUNT_ID}[data-theme="dark"] .z-opt.wrong{background:#450a0a;color:#fca5a5;}
  #${MOUNT_ID} .z-stats-grid{
    display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;
  }
  #${MOUNT_ID} .z-stat{
    background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);
    padding:14px;text-align:center;
  }
  #${MOUNT_ID} .z-stat .val{font-size:24px;font-weight:800;color:var(--accent);}
  #${MOUNT_ID} .z-stat .lbl{font-size:12px;color:var(--muted);margin-top:4px;}
  #${MOUNT_ID} .z-search{
    width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:999px;
    background:var(--surface);color:var(--ink);font-family:inherit;font-size:14px;
    margin-bottom:12px;box-sizing:border-box;
  }
  #${MOUNT_ID} .z-srs-card{
    background:var(--surface);border:1px solid var(--border);border-radius:20px;
    padding:32px 20px;text-align:center;min-height:220px;
    display:flex;flex-direction:column;justify-content:center;align-items:center;
    cursor:pointer;margin-bottom:16px;
  }
  #${MOUNT_ID} .z-srs-card .front{font-size:26px;font-weight:800;}
  #${MOUNT_ID} .z-srs-card .back{font-size:18px;color:var(--muted);margin-top:12px;}
  #${MOUNT_ID} .z-srs-actions{display:flex;gap:10px;justify-content:center;}
  #${MOUNT_ID} .z-srs-actions button{flex:1;max-width:140px;}
  #${MOUNT_ID} .z-empty{
    text-align:center;color:var(--muted);padding:40px 20px;font-size:14px;
  }
  #${MOUNT_ID} .z-progress{
    height:8px;background:var(--border);border-radius:999px;overflow:hidden;
    margin-bottom:16px;
  }
  #${MOUNT_ID} .z-progress > div{height:100%;background:var(--accent);transition:width .3s;}
  #${MOUNT_ID} .z-tabbar{
    display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:12px;
    -webkit-overflow-scrolling:touch;
  }
  #${MOUNT_ID} .z-tabbar button{
    flex-shrink:0;padding:8px 14px;border-radius:999px;
    background:var(--surface);border:1px solid var(--border);color:var(--ink);
    cursor:pointer;font-family:inherit;font-size:13px;
  }
  #${MOUNT_ID} .z-tabbar button.active{
    background:var(--accent);color:#fff;border-color:var(--accent);
  }
  #${MOUNT_ID} .z-section-title{
    font-size:15px;font-weight:700;margin:16px 0 8px;color:var(--ink);
  }
  #${MOUNT_ID} .z-wrong-chip{
    display:inline-block;padding:6px 12px;background:var(--surface);
    border:1px solid var(--border);border-radius:999px;margin:3px;
    cursor:pointer;font-family:inherit;font-size:14px;color:var(--ink);
  }
  #${MOUNT_ID} .z-wrong-chip.used{opacity:.3;pointer-events:none;}
  `;

  function injectStyle() {
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
    const s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------------------
   * 11. HELPER — HTML escape
   * ------------------------------------------------------------------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------------------------------------------------------------------------
   * 12. CONTENT HELPERS
   * ------------------------------------------------------------------------- */
  function getLevel(id) { return CONTENT[id]; }
  function getSection(sectionId) {
    for (const lid of LEVEL_ORDER) {
      const lvl = CONTENT[lid];
      if (!lvl) continue;
      for (const s of lvl.sections) {
        if (s.id === sectionId) return { level: lvl, section: s };
      }
    }
    return null;
  }
  function allItems() {
    const out = [];
    LEVEL_ORDER.forEach(function (lid) {
      const lvl = CONTENT[lid];
      if (!lvl || lvl.locked) return;
      lvl.sections.forEach(function (s) {
        s.items.forEach(function (it) { out.push({ item: it, section: s, level: lvl }); });
      });
    });
    return out;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------------------------------------------------------------------------
   * 13. SCORE / XP
   * ------------------------------------------------------------------------- */
  function recordAttempt(correct) {
    state.attempts++;
    if (correct) { state.correct++; state.xp += 10; }
    state.accuracy = Math.round((state.correct / state.attempts) * 100);
    saveState();
  }

  /* ---------------------------------------------------------------------------
   * 14. VIEW: PATH
   * ------------------------------------------------------------------------- */
  function renderPathView(container) {
    const html = [];
    html.push('<h2 style="margin:0 0 4px;font-size:18px;">ڕێگای فێربوون</h2>');
    html.push('<p style="margin:0 0 16px;color:var(--muted);font-size:13px;">A0 → Bridge → A1 → A2–C2</p>');

    LEVEL_ORDER.forEach(function (lid) {
      const lvl = CONTENT[lid];
      if (!lvl) return;
      lvl.sections.forEach(function (s, idx) {
        const locked = lvl.locked;
        const icon = locked ? '🔒' : (s.icon || '📘');
        const sub = locked
          ? 'قفڵکراو — ' + lvl.titleKu
          : s.items.length + ' بڕگە';
        html.push(
          '<div class="z-path-node' + (locked ? ' locked' : '') + '" ' +
          'data-section="' + esc(s.id) + '" ' +
          'data-locked="' + (locked ? '1' : '0') + '" ' +
          'data-zanvo-role="path-node-' + esc(s.id) + '">' +
            '<div class="node-icon">' + icon + '</div>' +
            '<div class="node-body">' +
              '<div class="node-title">' + esc(s.titleKu) + '</div>' +
              '<div class="node-sub">' + esc(sub) + '</div>' +
            '</div>' +
          '</div>'
        );
      });
    });

    container.innerHTML = html.join('');

    container.querySelectorAll('.z-path-node').forEach(function (node) {
      node.addEventListener('click', function () {
        if (node.getAttribute('data-locked') === '1') {
          haptic([10, 30, 10]);
          return;
        }
        haptic(10);
        openDrawer(node.getAttribute('data-section'));
      });
    });
  }

  /* ---------------------------------------------------------------------------
   * 15. LESSON DRAWER (Learn / Listen / Drill / Quiz)
   * ------------------------------------------------------------------------- */
  function openDrawer(sectionId) {
    const found = getSection(sectionId);
    if (!found) return;
    state.activeSectionId = sectionId;
    state.activeTab = 'learn';
    state.drawerOpen = true;
    renderDrawer();
  }
  function closeDrawer() {
    state.drawerOpen = false;
    state.activeSectionId = null;
    const d = document.querySelector('#' + MOUNT_ID + ' .z-drawer');
    if (d) d.classList.remove('open');
  }

  function renderDrawer() {
    const host = document.getElementById(MOUNT_ID);
    if (!host) return;
    const found = getSection(state.activeSectionId);
    if (!found) return;

    let drawer = host.querySelector('.z-drawer');
    if (!drawer) {
      drawer = el('div', { class: 'z-drawer' });
      host.appendChild(drawer);
    }

    const s = found.section;
    drawer.innerHTML =
      '<div class="z-drawer-head">' +
        '<h3>' + esc(s.titleKu) + '</h3>' +
        '<button class="z-drawer-close" aria-label="close">×</button>' +
      '</div>' +
      '<div class="z-drawer-tabs">' +
        '<button data-tab="learn">فێربوون</button>' +
        '<button data-tab="listen">گوێگرتن</button>' +
        '<button data-tab="drill">ڕاهێنان</button>' +
        '<button data-tab="quiz">تاقیکردنەوە</button>' +
      '</div>' +
      '<div class="z-drawer-body" id="z-drawer-body"></div>';

    drawer.classList.add('open');
    drawer.querySelector('.z-drawer-close').addEventListener('click', closeDrawer);

    drawer.querySelectorAll('.z-drawer-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.activeTab = b.getAttribute('data-tab');
        renderDrawerBody();
        drawer.querySelectorAll('.z-drawer-tabs button').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
      });
      if (b.getAttribute('data-tab') === state.activeTab) b.classList.add('active');
    });

    renderDrawerBody();
  }

  function renderDrawerBody() {
    const body = document.getElementById('z-drawer-body');
    if (!body) return;
    const found = getSection(state.activeSectionId);
    if (!found) return;
    const items = found.section.items;
    if (items.length === 0) {
      body.innerHTML = '<div class="z-empty">ئەم بەشە بەم زووانە دێت.</div>';
      return;
    }

    if (state.activeTab === 'learn') renderLearnTab(body, items);
    else if (state.activeTab === 'listen') renderListenTab(body, items);
    else if (state.activeTab === 'drill') renderDrillTab(body, items);
    else if (state.activeTab === 'quiz') renderQuizTab(body, items);
  }

  function renderLearnTab(body, items) {
    const html = items.map(function (it, i) {
      return (
        '<div class="z-item" data-zanvo-role="learn-item-' + i + '">' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="en">' + esc(it.en) + '</div>' +
          '<div class="ipa">/' + esc(it.ipa) + '/</div>' +
          (it.note ? '<div class="note">' + esc(it.note) + '</div>' : '') +
          (it.mistake && it.mistake !== '—'
            ? '<div class="mistake">⚠ ' + esc(it.mistake) + '</div>' : '') +
        '</div>'
      );
    }).join('');
    body.innerHTML = html;
  }

  function renderListenTab(body, items) {
    const html = items.map(function (it, i) {
      return (
        '<div class="z-item" data-zanvo-role="listen-item-' + i + '">' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="en">' + esc(it.en) + ' · /' + esc(it.ipa) + '/</div>' +
          '<div style="margin-top:8px;display:flex;gap:6px;">' +
            '<button class="z-btn" data-play="' + i + '" data-rate="0.7">گوێگرتن (هێواش)</button>' +
            '<button class="z-btn secondary" data-play="' + i + '" data-rate="1">ئاسایی</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    body.innerHTML = html;
    body.querySelectorAll('[data-play]').forEach(function (b) {
      b.addEventListener('click', function () {
        const i = Number(b.getAttribute('data-play'));
        const rate = Number(b.getAttribute('data-rate'));
        tts.speak(items[i].ku, 'ku', rate);
        haptic(8);
      });
    });
  }

  function renderDrillTab(body, items) {
    const idx = Math.floor(Math.random() * items.length);
    const target = items[idx];
    const others = shuffle(items.filter(function (x) { return x !== target; })).slice(0, 3);
    const options = shuffle([target].concat(others));

    const html =
      '<div class="z-item">' +
        '<div class="ku">' + esc(target.en) + '</div>' +
        '<div class="en">ئەمە بە کوردی چییە؟</div>' +
      '</div>' +
      '<div id="z-drill-options">' +
        options.map(function (o, i) {
          return '<button class="z-opt" data-i="' + i + '">' + esc(o.ku) + '</button>';
        }).join('') +
      '</div>';

    body.innerHTML = html;
    body.querySelectorAll('.z-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        const o = options[Number(b.getAttribute('data-i'))];
        const ok = o === target;
        b.classList.add(ok ? 'correct' : 'wrong');
        recordAttempt(ok);
        haptic(ok ? [10, 20, 10] : [40]);
        setTimeout(function () { renderDrillTab(body, items); }, 700);
      });
    });
  }

  function renderQuizTab(body, items) {
    const idx = Math.floor(Math.random() * items.length);
    const target = items[idx];
    const others = shuffle(items.filter(function (x) { return x !== target; })).slice(0, 3);
    const options = shuffle([target].concat(others));

    const html =
      '<div class="z-item">' +
        '<div class="ku">' + esc(target.ku) + '</div>' +
        '<div class="ipa">/' + esc(target.ipa) + '/</div>' +
        '<div class="en">ئەمە بە ئینگلیزی چییە؟</div>' +
      '</div>' +
      '<div id="z-quiz-options">' +
        options.map(function (o, i) {
          return '<button class="z-opt" data-i="' + i + '" style="direction:ltr;text-align:left;">' +
            esc(o.en) + '</button>';
        }).join('') +
      '</div>';

    body.innerHTML = html;
    body.querySelectorAll('.z-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        const o = options[Number(b.getAttribute('data-i'))];
        const ok = o === target;
        b.classList.add(ok ? 'correct' : 'wrong');
        recordAttempt(ok);
        haptic(ok ? [10, 20, 10] : [40]);
        setTimeout(function () { renderQuizTab(body, items); }, 700);
      });
    });
  }

  /* ---------------------------------------------------------------------------
   * 16. VIEW: PRACTICE
   * ------------------------------------------------------------------------- */
  const practiceTab = { current: 'drills' };

  function renderPracticeView(container) {
    container.innerHTML =
      '<h2 style="margin:0 0 12px;font-size:18px;">ڕاهێنان</h2>' +
      '<div class="z-tabbar" id="z-practice-tabs">' +
        '<button data-ptab="drills">ڕاهێنانی کاتی</button>' +
        '<button data-ptab="ipa">فۆنێتیک</button>' +
        '<button data-ptab="builder">ڕستەسازی</button>' +
        '<button data-ptab="trap">خەڵەت</button>' +
        '<button data-ptab="audio">ئۆدیۆ</button>' +
      '</div>' +
      '<div id="z-practice-body"></div>';

    container.querySelectorAll('#z-practice-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        practiceTab.current = b.getAttribute('data-ptab');
        container.querySelectorAll('#z-practice-tabs button').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        renderPracticeBody();
      });
      if (b.getAttribute('data-ptab') === practiceTab.current) b.classList.add('active');
    });
    renderPracticeBody();
  }

  function renderPracticeBody() {
    const body = document.getElementById('z-practice-body');
    if (!body) return;

    if (practiceTab.current === 'drills') renderDrills(body);
    else if (practiceTab.current === 'ipa') renderIPA(body);
    else if (practiceTab.current === 'builder') renderBuilder(body);
    else if (practiceTab.current === 'trap') renderTrap(body);
    else if (practiceTab.current === 'audio') renderAudio(body);
  }

  function renderDrills(body) {
    const pool = allItems();
    if (pool.length < 4) {
      body.innerHTML = '<div class="z-empty">داتای پێویست نییە.</div>';
      return;
    }
    const target = pool[Math.floor(Math.random() * pool.length)].item;
    const options = shuffle(
      pool.filter(function (x) { return x.item !== target; })
    ).slice(0, 3).map(function (x) { return x.item; });
    const all = shuffle([target].concat(options));

    body.innerHTML =
      '<div class="z-progress"><div style="width:' +
        Math.min(100, Math.round((state.accuracy || 0))) + '%"></div></div>' +
      '<div class="z-item">' +
        '<div class="ku">' + esc(target.en) + '</div>' +
        '<div class="en">وەرگێڕان بۆ کوردی</div>' +
      '</div>' +
      all.map(function (o, i) {
        return '<button class="z-opt" data-i="' + i + '">' + esc(o.ku) + '</button>';
      }).join('');

    body.querySelectorAll('.z-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        const o = all[Number(b.getAttribute('data-i'))];
        const ok = o === target;
        b.classList.add(ok ? 'correct' : 'wrong');
        recordAttempt(ok);
        haptic(ok ? [10, 20, 10] : [40]);
        setTimeout(function () { renderDrills(body); }, 700);
      });
    });
  }

  function renderIPA(body) {
    const items = CONTENT.a0.sections[0].items;
    body.innerHTML =
      '<p style="color:var(--muted);font-size:13px;margin:0 0 12px;">' +
      'کۆنسۆنەنتەکان — کرتە بکە بۆ گوێگرتن</p>' +
      items.map(function (it, i) {
        return '<button class="z-wrong-chip" data-i="' + i + '">' +
          esc(it.ku) + ' · /' + esc(it.ipa) + '/</button>';
      }).join('');

    body.querySelectorAll('.z-wrong-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        const it = items[Number(b.getAttribute('data-i'))];
        tts.speak(it.ku, 'ku', 0.8);
        haptic(6);
      });
    });
  }

  function renderBuilder(body) {
    const pool = CONTENT.bridge.sections[0].items;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const words = target.ku.split(/\s+/);
    const shuffled = shuffle(words);

    body.innerHTML =
      '<div class="z-item">' +
        '<div class="en">' + esc(target.en) + '</div>' +
        '<div class="ipa">/' + esc(target.ipa) + '/</div>' +
      '</div>' +
      '<div class="z-section-title">ڕستەکە دروست بکە:</div>' +
      '<div id="z-built" style="min-height:44px;padding:8px;background:var(--surface);' +
        'border:1px dashed var(--border);border-radius:12px;margin-bottom:10px;"></div>' +
      '<div id="z-pool">' +
        shuffled.map(function (w, i) {
          return '<button class="z-wrong-chip" data-i="' + i + '">' + esc(w) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="margin-top:12px;display:flex;gap:8px;">' +
        '<button class="z-btn" id="z-check-built">پشکنین</button>' +
        '<button class="z-btn secondary" id="z-reset-built">نوێکردنەوە</button>' +
      '</div>';

    let built = [];
    const builtEl = body.querySelector('#z-built');
    const poolEl = body.querySelector('#z-pool');

    function refresh() {
      builtEl.innerHTML = built.map(function (w) {
        return '<span class="z-wrong-chip">' + esc(w) + '</span>';
      }).join('') || '<span style="color:var(--muted);font-size:12px;">…</span>';
    }
    refresh();

    poolEl.querySelectorAll('.z-wrong-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        const w = b.textContent;
        built.push(w);
        b.classList.add('used');
        refresh();
        haptic(6);
      });
    });

    body.querySelector('#z-reset-built').addEventListener('click', function () {
      built = [];
      poolEl.querySelectorAll('.z-wrong-chip').forEach(function (b) { b.classList.remove('used'); });
      refresh();
    });

    body.querySelector('#z-check-built').addEventListener('click', function () {
      const ok = built.join(' ') === target.ku;
      recordAttempt(ok);
      haptic(ok ? [10, 20, 10] : [40]);
      if (ok) { setTimeout(function () { renderBuilder(body); }, 500); }
    });
  }

  function renderTrap(body) {
    const pool = allItems().filter(function (x) {
      return x.item.mistake && x.item.mistake !== '—';
    });
    if (pool.length === 0) {
      body.innerHTML = '<div class="z-empty">هیچ خەڵەتێک نییە.</div>';
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const it = pick.item;

    body.innerHTML =
      '<div class="z-item">' +
        '<div class="ku">' + esc(it.ku) + '</div>' +
        '<div class="en">' + esc(it.en) + ' · /' + esc(it.ipa) + '/</div>' +
        '<div class="mistake">⚠ ' + esc(it.mistake) + '</div>' +
      '</div>' +
      '<p style="color:var(--muted);font-size:13px;">ئەم تێبینییە بخوێنەوە و دواتر دوگمە دابگرە.</p>' +
      '<button class="z-btn" id="z-trap-next">تێگەیشتم</button>';

    body.querySelector('#z-trap-next').addEventListener('click', function () {
      recordAttempt(true);
      haptic(8);
      renderTrap(body);
    });
  }

  function renderAudio(body) {
    const items = CONTENT.a1.sections[2].items;
    body.innerHTML =
      '<p style="color:var(--muted);font-size:13px;margin:0 0 12px;">چیرۆک — گوێ بگرە</p>' +
      items.map(function (it, i) {
        return '<div class="z-item">' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="en">' + esc(it.en) + '</div>' +
          '<div style="margin-top:8px;display:flex;gap:6px;">' +
            '<button class="z-btn" data-i="' + i + '" data-rate="0.7">هێواش</button>' +
            '<button class="z-btn secondary" data-i="' + i + '" data-rate="1">ئاسایی</button>' +
          '</div>' +
        '</div>';
      }).join('');

    body.querySelectorAll('[data-i]').forEach(function (b) {
      b.addEventListener('click', function () {
        const it = items[Number(b.getAttribute('data-i'))];
        tts.speak(it.ku, 'ku', Number(b.getAttribute('data-rate')));
        haptic(6);
      });
    });
  }

  /* ---------------------------------------------------------------------------
   * 17. VIEW: LEXICON
   * ------------------------------------------------------------------------- */
  let lexiconQuery = '';

  function renderLexiconView(container) {
    container.innerHTML =
      '<h2 style="margin:0 0 12px;font-size:18px;">فەرهەنگ</h2>' +
      '<input class="z-search" id="z-lex-search" placeholder="گەڕان…" value="' +
        esc(lexiconQuery) + '">' +
      '<div id="z-lex-list"></div>';

    const input = container.querySelector('#z-lex-search');
    input.addEventListener('input', function () {
      lexiconQuery = input.value;
      renderLexiconList();
    });
    renderLexiconList();
  }

  function renderLexiconList() {
    const list = document.getElementById('z-lex-list');
    if (!list) return;
    const q = lexiconQuery.trim().toLowerCase();
    const pool = allItems().filter(function (x) {
      if (!q) return true;
      return x.item.ku.toLowerCase().indexOf(q) !== -1 ||
             x.item.en.toLowerCase().indexOf(q) !== -1 ||
             x.item.ipa.toLowerCase().indexOf(q) !== -1;
    });
    if (pool.length === 0) {
      list.innerHTML = '<div class="z-empty">هیچ ئەنجامێک نییە.</div>';
      return;
    }
    list.innerHTML = pool.map(function (x, i) {
      const it = x.item;
      return '<div class="z-item">' +
        '<div class="ku">' + esc(it.ku) + '</div>' +
        '<div class="en">' + esc(it.en) + '</div>' +
        '<div class="ipa">/' + esc(it.ipa) + '/</div>' +
      '</div>';
    }).join('');
  }

  /* ---------------------------------------------------------------------------
   * 18. VIEW: SRS
   * ------------------------------------------------------------------------- */
  function ensureSrsQueue() {
    if (state.srsQueue.length === 0) {
      const pool = allItems();
      state.srsQueue = shuffle(pool).slice(0, 30);
      state.srsIndex = 0;
    }
  }

  function renderSrsView(container) {
    ensureSrsQueue();
    const card = state.srsQueue[state.srsIndex];
    if (!card) {
      container.innerHTML =
        '<h2 style="margin:0 0 12px;font-size:18px;">پێداچوونەوە</h2>' +
        '<div class="z-empty">تەواو بوو! 🎉</div>' +
        '<button class="z-btn" id="z-srs-restart">دەستپێکردنەوە</button>';
      const r = container.querySelector('#z-srs-restart');
      if (r) r.addEventListener('click', function () {
        state.srsQueue = []; state.srsIndex = 0;
        renderSrsView(container);
      });
      return;
    }

    container.innerHTML =
      '<h2 style="margin:0 0 4px;font-size:18px;">پێداچوونەوە</h2>' +
      '<p style="margin:0 0 12px;color:var(--muted);font-size:13px;">' +
        (state.srsIndex + 1) + ' / ' + state.srsQueue.length + '</p>' +
      '<div class="z-srs-card" id="z-srs-card">' +
        '<div class="front">' + esc(card.item.ku) + '</div>' +
        '<div class="back" style="display:none;">' +
          esc(card.item.en) + ' · /' + esc(card.item.ipa) + '/' +
        '</div>' +
      '</div>' +
      '<div class="z-srs-actions">' +
        '<button class="z-btn secondary" id="z-srs-again">دووبارە</button>' +
        '<button class="z-btn" id="z-srs-good">باش</button>' +
      '</div>';

    const cardEl = container.querySelector('#z-srs-card');
    const backEl = cardEl.querySelector('.back');
    let revealed = false;

    cardEl.addEventListener('click', function () {
      if (!revealed) {
        backEl.style.display = 'block';
        revealed = true;
        haptic(6);
      }
    });

    function advance(known) {
      recordAttempt(known);
      haptic(known ? [10, 20, 10] : [30]);
      state.srsIndex++;
      renderSrsView(container);
    }
    container.querySelector('#z-srs-again').addEventListener('click', function () { advance(false); });
    container.querySelector('#z-srs-good').addEventListener('click', function () { advance(true); });
  }

  /* ---------------------------------------------------------------------------
   * 19. VIEW: PROFILE & STATS
   * ------------------------------------------------------------------------- */
  function renderProfileView(container) {
    const html =
      '<h2 style="margin:0 0 12px;font-size:18px;">پرۆفایل و ئامار</h2>' +
      '<div class="z-stats-grid">' +
        '<div class="z-stat"><div class="val">' + state.xp + '</div><div class="lbl">XP</div></div>' +
        '<div class="z-stat"><div class="val">' + state.streak + '</div><div class="lbl">ڕۆژی بەردەوام</div></div>' +
        '<div class="z-stat"><div class="val">' + state.accuracy + '%</div><div class="lbl">وردی</div></div>' +
        '<div class="z-stat"><div class="val">' + state.attempts + '</div><div class="lbl">هەوڵدان</div></div>' +
      '</div>' +

      '<div class="z-section-title">ڕێکخستنەکان</div>' +
      '<div class="z-item">' +
        '<div style="font-weight:700;margin-bottom:8px;">ڕەنگی ئەپ</div>' +
        '<div id="z-theme-opts" style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button class="z-btn secondary" data-mode="system">سیستەم</button>' +
          '<button class="z-btn secondary" data-mode="light">سپی</button>' +
          '<button class="z-btn secondary" data-mode="dark">ڕەش</button>' +
        '</div>' +
      '</div>' +

      '<div class="z-section-title">پاشەکەوت و گەڕاندنەوە</div>' +
      '<div class="z-item">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button class="z-btn" id="z-backup">پاشەکەوت</button>' +
          '<button class="z-btn secondary" id="z-restore">گەڕاندنەوە</button>' +
          '<button class="z-btn danger" id="z-reset">سڕینەوە</button>' +
        '</div>' +
      '</div>' +

      '<div class="z-section-title">دیبەگ</div>' +
      '<div class="z-item" id="z-diag">' +
        '<div style="font-size:12px;color:var(--muted);line-height:1.7;">' +
          'وەشان: ' + esc(VERSION) + '<br>' +
          'دووبارە سڕاوە: ' + state.duplicatesRemoved + '<br>' +
          'کلیلی کەرەنتین: ' + state.quarantinedKeys.length + '<br>' +
          'تۆمار: ' + logs.length + ' <button class="z-btn secondary" id="z-show-logs" ' +
            'style="padding:4px 10px;font-size:11px;margin-inline-start:6px;">پیشاندان</button>' +
        '</div>' +
      '</div>';

    container.innerHTML = html;

    container.querySelectorAll('#z-theme-opts button').forEach(function (b) {
      b.addEventListener('click', function () {
        setTheme(b.getAttribute('data-mode'));
        haptic(8);
      });
    });

    container.querySelector('#z-backup').addEventListener('click', function () {
      const snap = {
        at: Date.now(), version: VERSION,
        gamify: safeGet(KEYS.gamify),
        unified: safeGet(KEYS.unified),
        a1: safeGet(KEYS.a1),
        onboarding: safeGet(KEYS.onboarding),
        theme: safeGet(KEYS.theme)
      };
      safeSet(KEYS.backup, snap);
      haptic([10, 20, 10]);
      alert('پاشەکەوت کرا ✅');
    });

    container.querySelector('#z-restore').addEventListener('click', function () {
      const snap = safeGet(KEYS.backup);
      if (!snap) { alert('هیچ پاشەکەوتێک نییە'); return; }
      ['gamify', 'unified', 'a1', 'onboarding', 'theme'].forEach(function (k) {
        if (snap[k] != null) safeSet(KEYS[k], snap[k]);
      });
      loadState();
      applyTheme();
      renderActiveView();
      haptic([10, 20, 10]);
      alert('گەڕێندرایەوە ✅');
    });

    container.querySelector('#z-reset').addEventListener('click', function () {
      if (!confirm('دڵنیای؟ هەموو داتا دەسڕێتەوە.')) return;
      Object.keys(KEYS).forEach(function (k) { try { localStorage.removeItem(KEYS[k]); } catch (e) {} });
      state.xp = 0; state.streak = 0; state.attempts = 0; state.correct = 0; state.accuracy = 0;
      state.srsQueue = []; state.srsIndex = 0;
      saveState();
      renderActiveView();
      haptic([40, 20, 40]);
    });

    container.querySelector('#z-show-logs').addEventListener('click', function () {
      const diag = container.querySelector('#z-diag');
      const pre = document.createElement('pre');
      pre.style.cssText = 'font-size:11px;direction:ltr;text-align:left;max-height:220px;overflow:auto;background:var(--surface);padding:8px;border-radius:8px;margin-top:8px;';
      pre.textContent = logs.slice(-40).map(function (l) {
        return new Date(l.t).toISOString().slice(11, 19) + ' [' + l.tag + '] ' + l.msg;
      }).join('\n');
      const old = diag.querySelector('pre');
      if (old) old.remove(); else diag.appendChild(pre);
    });
  }

  /* ---------------------------------------------------------------------------
   * 20. THEME BUTTON RENDER (header)
   * ------------------------------------------------------------------------- */
  function renderThemeButtons() {
    const host = document.getElementById(MOUNT_ID);
    if (!host) return;
    const btn = host.querySelector('.z-theme-btn');
    if (!btn) return;
    const labels = { system: 'سیستەم', light: 'سپی', dark: 'ڕەش' };
    btn.textContent = '🎨 ' + (labels[state.theme] || labels.system);
    btn.onclick = function () {
      const order = [MODES.SYSTEM, MODES.LIGHT, MODES.DARK];
      const i = order.indexOf(state.theme);
      setTheme(order[(i + 1) % order.length]);
      haptic(6);
    };
  }

  /* ---------------------------------------------------------------------------
   * 21. NAVIGATION
   * ------------------------------------------------------------------------- */
  function renderActiveView() {
    const host = document.getElementById(MOUNT_ID);
    if (!host) return;
    host.querySelectorAll('.z-view').forEach(function (v) {
      v.classList.toggle('active', v.getAttribute('data-view') === state.view);
    });
    host.querySelectorAll('.z-nav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === state.view);
    });
    const view = host.querySelector('.z-view[data-view="' + state.view + '"]');
    if (!view) return;
    if (state.view === VIEWS.PATH) renderPathView(view);
    else if (state.view === VIEWS.PRACTICE) renderPracticeView(view);
    else if (state.view === VIEWS.LEXICON) renderLexiconView(view);
    else if (state.view === VIEWS.SRS) renderSrsView(view);
    else if (state.view === VIEWS.PROFILE) renderProfileView(view);
  }

  /* ---------------------------------------------------------------------------
   * 22. KEYBOARD SHORTCUTS
   * ------------------------------------------------------------------------- */
  function bindKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'Escape') { if (state.drawerOpen) closeDrawer(); return; }
      if (e.key >= '1' && e.key <= '5') {
        const map = ['path', 'practice', 'lexicon', 'srs', 'profile'];
        state.view = map[Number(e.key) - 1];
        renderActiveView();
        haptic(6);
      }
    });
  }

  /* ---------------------------------------------------------------------------
   * 23. BUILD ROOT DOM
   * ------------------------------------------------------------------------- */
  function buildRoot() {
    const existing = document.getElementById(MOUNT_ID);
    if (existing) existing.remove();

    const root = el('div', { id: MOUNT_ID });
    root.innerHTML =
      '<header class="z-header" data-zanvo-role="header">' +
        '<div class="z-brand">Zanvo Pro <small>v' + esc(VERSION) + '</small></div>' +
        '<button class="z-theme-btn" aria-label="theme">🎨</button>' +
      '</header>' +
      '<main class="z-main" data-zanvo-role="main">' +
        '<section class="z-view" data-view="path"></section>' +
        '<section class="z-view" data-view="practice"></section>' +
        '<section class="z-view" data-view="lexicon"></section>' +
        '<section class="z-view" data-view="srs"></section>' +
        '<section class="z-view" data-view="profile"></section>' +
      '</main>' +
      '<nav class="z-nav" data-zanvo-role="nav">' +
        '<button data-nav="path"><span class="ic">🧭</span>ڕێگا</button>' +
        '<button data-nav="practice"><span class="ic">🏋️</span>ڕاهێنان</button>' +
        '<button data-nav="lexicon"><span class="ic">📚</span>فەرهەنگ</button>' +
        '<button data-nav="srs"><span class="ic">🃏</span>پێداچوونەوە</button>' +
        '<button data-nav="profile"><span class="ic">👤</span>پرۆفایل</button>' +
      '</nav>';

    document.body.appendChild(root);
    root.querySelectorAll('.z-nav button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.getAttribute('data-nav');
        renderActiveView();
        haptic(6);
      });
    });
    return root;
  }

  /* ---------------------------------------------------------------------------
   * 24. SELF-CHECK API
   * ------------------------------------------------------------------------- */
  window.ZanvoPurgeEngine = {
    version: VERSION,
    inspect: function () {
      return {
        version: VERSION,
        activeMode: state.theme,
        effectiveTheme: effectiveTheme(),
        activeView: state.view,
        duplicatesRemoved: state.duplicatesRemoved,
        quarantinedKeys: state.quarantinedKeys.slice(),
        logCount: logs.length,
        stats: {
          xp: state.xp, streak: state.streak,
          accuracy: state.accuracy, attempts: state.attempts
        },
        views: ['path', 'practice', 'lexicon', 'srs', 'profile'],
        contentLevels: LEVEL_ORDER.map(function (id) {
          const l = CONTENT[id];
          return {
            id: id, title: l.title, locked: l.locked,
            sections: l.sections.length,
            items: l.sections.reduce(function (a, s) { return a + s.items.length; }, 0)
          };
        })
      };
    },
    purge: function () {
      const n = purgeDOM();
      const f = purgeState();
      return { removed: n, fixedKeys: f };
    },
    setMode: setTheme,
    getMode: function () { return state.theme; },
    openSection: openDrawer,
    closeDrawer: closeDrawer
  };

  /* ---------------------------------------------------------------------------
   * 25. BOOTSTRAP
   * ------------------------------------------------------------------------- */
  function boot() {
    injectStyle();
    loadState();
    scanQuarantine();
    const before = purgeDOM();
    purgeState();
    log('boot', 'purged=' + before);

    buildRoot();
    applyTheme();
    renderThemeButtons();
    bindKeyboard();
    renderActiveView();

    if (state.theme === MODES.SYSTEM && mql && mql.addEventListener) {
      mql.addEventListener('change', applyTheme);
    }
    log('boot', 'ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();