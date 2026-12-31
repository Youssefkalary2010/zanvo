/* ==========================================================================
   Zanvo Pro — Core Storage, SRS, Gamification & Top Quiz (Part 3)
   Keys: zanvo_unified_v61, zanvo_v64_gamify
   Levels: A0 -> A1 -> A2 -> B1 -> B2 -> C1 -> C2
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_UNIFIED_KEY = 'zanvo_unified_v61';
  var STORAGE_GAMIFY_KEY = 'zanvo_v64_gamify';

  var LEVEL_ORDER = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var DAILY_XP_GOAL = 50;

  // Ensure global batch containers exist for A0 -> C2
  global.ZANVO_A0_BATCHES = global.ZANVO_A0_BATCHES || [];
  global.ZANVO_A1_BATCHES = global.ZANVO_A1_BATCHES || [];
  global.ZANVO_A2_BATCHES = global.ZANVO_A2_BATCHES || [];
  global.ZANVO_B1_BATCHES = global.ZANVO_B1_BATCHES || [];
  global.ZANVO_B2_BATCHES = global.ZANVO_B2_BATCHES || [];
  global.ZANVO_C1_BATCHES = global.ZANVO_C1_BATCHES || [];
  global.ZANVO_C2_BATCHES = global.ZANVO_C2_BATCHES || [];

  // Seed rich A0 foundation batches (ABC, Numbers, Vowels, Phonetics, Survival)
  if (!global.ZANVO_A0_BATCHES.length) {
    global.ZANVO_A0_BATCHES = [
      {
        id: 'a0-b1-abc',
        title: 'A0 • پیتەکانی ABC و دەنگە سەرەکییەکان',
        topics: [
          {
            t: 'Alphabet A–G',
            en: 'A, B, C, D, E, F, G',
            ipa: '/eɪ, biː, siː, diː, iː, ɛf, dʒiː/',
            ku: 'کۆمەڵەی یەکەمی پیتەکانی ئەلفوبێی ئینگلیزی',
            ex: 'Apple, Book, Cat, Dog, Egg, Fish, Goat',
            rule: 'لە سەرەتای ڕستە و ناوی تایبەتدا پیتی گەورە (Capital) بەکاردێت.',
            examples: [
              'A is for Apple.',
              'B is for Book.',
              'C is for Cat.'
            ],
            mistake: 'تێکەڵکردنی دەنگی C (/siː/) لەگەڵ S لە هەندێک وشەدا.'
          },
          {
            t: 'Alphabet H–P',
            en: 'H, I, J, K, L, M, N, O, P',
            ipa: '/eɪtʃ, aɪ, dʒeɪ, keɪ, ɛl, ɛm, ɛn, oʊ, piː/',
            ku: 'کۆمەڵەی ناوەڕاستی پیتەکانی ئینگلیزی',
            ex: 'Hat, Ice, Jam, Key, Lion, Moon, Nest, Orange, Pen',
            rule: 'پیتی H وەک /eɪtʃ/ دەخوێندرێتەوە نەک /hɑː/.',
            examples: [
              'I see a Lion.',
              'The Moon is bright.',
              'This is a Pen.'
            ],
            mistake: 'خوێندنەوەی هەڵەی H یان W لە کاتی هجێکردندا (Spelling).'
          },
          {
            t: 'Alphabet Q–Z',
            en: 'Q, R, S, T, U, V, W, X, Y, Z',
            ipa: '/kjuː, ɑːr, ɛs, tiː, juː, viː, ˈdʌbəl.juː, ɛks, waɪ, ziː/',
            ku: 'کۆتایی پیتەکانی ئەلفوبێی ئینگلیزی',
            ex: 'Queen, Rain, Sun, Tree, Umbrella, Van, Water, Box, Yellow, Zebra',
            rule: 'لە ئەمریکیدا Z دەبێتە /ziː/ و لە بەریتانیا /zɛd/.',
            examples: [
              'The Sun is hot.',
              'Drink clean Water.',
              'Yellow is a bright color.'
            ],
            mistake: 'تێکەڵکردنی دەنگی V (لێو و ددان) لەگەڵ W (لێوەکان بە بازنەیی).'
          }
        ],
        quiz: {
          q: 'دەربڕینی دروستی پیتی Q لە ئەلفوبێی ئینگلیزیدا چییە؟',
          opts: ['/kjuː/', '/kwɪn/', '/kuː/'],
          ans: 0
        }
      },
      {
        id: 'a0-b2-numbers',
        title: 'A0 • ژمارەکان (0–100) و ژماردنی خێرا',
        topics: [
          {
            t: 'Numbers 0–10',
            en: 'Zero, One, Two, Three, Four, Five, Six, Seven, Eight, Nine, Ten',
            ipa: '/ˈzɪə.roʊ, wʌn, tuː, θriː, fɔːr, faɪv, sɪks, ˈsɛv.ən, eɪt, naɪn, tɛn/',
            ku: 'ژمارە بنەڕەتییەکانی سفر تا دە',
            ex: 'I have three books and two pens.',
            rule: 'لە Three و Sevenدا هەناسەی نەرم لە سەرەتا و ناوەڕاستدا هەیە.',
            examples: [
              'Zero errors today.',
              'Five fingers on one hand.',
              'Ten minutes left.'
            ],
            mistake: 'لەبیرکردنی /θ/ لە Three یان خوێندنەوەی Eight بە شێوەی /eɪxt/.'
          },
          {
            t: 'Teens & Tens (11–100)',
            en: 'Eleven, Twelve, Thirteen, Twenty, Fifty, One hundred',
            ipa: '/ɪˈlɛv.ən, twɛlv, ˌθɜːrˈtiːn, ˈtwɛn.ti, ˈfɪf.ti, wʌn ˈhʌn.drəd/',
            ku: 'ژمارەکانی دوانزە تا سەد و جیاوازیی -teen و -ty',
            ex: 'Fifteen is not fifty; one hundred is 100.',
            rule: 'کۆتایی -teen جەختی لەسەرە، بەڵام -ty جەختی لەسەر بڕگەی یەکەمە.',
            examples: [
              'She is thirteen years old.',
              'Twenty students are here.',
              'One hundred points.'
            ],
            mistake: 'تێکەڵکردنی 13 (thirteen) لەگەڵ 30 (thirty).'
          }
        ],
        quiz: {
          q: 'کام هەڵبژاردە دروستە بۆ ژمارەی 15؟',
          opts: ['fifty', 'fifteen', 'fiveteen'],
          ans: 1
        }
      },
      {
        id: 'a0-b3-vowels-core',
        title: 'A0 • بزوێنەکان (Vowels) و وشەی یەکەم',
        topics: [
          {
            t: 'Five Core Vowels',
            en: 'A, E, I, O, U',
            ipa: '/eɪ, iː, aɪ, oʊ, juː/',
            ku: 'پێنج بزوێنە سەرەکییەکەی ئینگلیزی',
            ex: 'an apple, an egg, an igloo, an orange, an umbrella',
            rule: 'پێش ناوی تاک کە بە دەنگی بزوێن دەست پێ بکات، بە گشتی an بەکاردێت.',
            examples: [
              'an apple a day',
              'an orange juice',
              'an umbrella in rain'
            ],
            mistake: 'نووسینی a apple لە جیاتی an apple.'
          }
        ],
        quiz: {
          q: 'پێش وشەی umbrella کام ئامراز دروستە؟',
          opts: ['a', 'an', 'the only'],
          ans: 1
        }
      }
    ];
  }

  function todayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function defaultUnifiedState() {
    return {
      version: 'v61',
      activeLevel: 'A0',
      completedLessons: {},
      srs: {},
      settings: {
        ttsEnabled: true,
        ipaVisible: true
      },
      topQuiz: {
        index: 0,
        score: 0,
        answered: 0
      },
      updatedAt: Date.now()
    };
  }

  function defaultGamifyState() {
    return {
      version: 'v64',
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastActiveDate: todayKey(),
      dailyXp: 0,
      dailyGoal: DAILY_XP_GOAL,
      srsReviewedCount: 0,
      history: []
    };
  }

  function loadUnifiedState() {
    var def = defaultUnifiedState();
    var loaded = safeParse(global.localStorage.getItem(STORAGE_UNIFIED_KEY), def);
    return {
      version: 'v61',
      activeLevel: LEVEL_ORDER.indexOf(loaded.activeLevel) >= 0 ? loaded.activeLevel : 'A0',
      completedLessons: loaded.completedLessons || {},
      srs: loaded.srs || {},
      settings: {
        ttsEnabled: loaded.settings && typeof loaded.settings.ttsEnabled === 'boolean' ? loaded.settings.ttsEnabled : true,
        ipaVisible: loaded.settings && typeof loaded.settings.ipaVisible === 'boolean' ? loaded.settings.ipaVisible : true
      },
      topQuiz: {
        index: (loaded.topQuiz && loaded.topQuiz.index) || 0,
        score: (loaded.topQuiz && loaded.topQuiz.score) || 0,
        answered: (loaded.topQuiz && loaded.topQuiz.answered) || 0
      },
      updatedAt: loaded.updatedAt || Date.now()
    };
  }

  function loadGamifyState() {
    var def = defaultGamifyState();
    var loaded = safeParse(global.localStorage.getItem(STORAGE_GAMIFY_KEY), def);
    var today = todayKey();
    var dailyXp = loaded.lastActiveDate === today ? (loaded.dailyXp || 0) : 0;

    return {
      version: 'v64',
      xp: Number(loaded.xp) || 0,
      streak: Number(loaded.streak) || 0,
      bestStreak: Number(loaded.bestStreak) || 0,
      lastActiveDate: today,
      dailyXp: dailyXp,
      dailyGoal: Number(loaded.dailyGoal) || DAILY_XP_GOAL,
      srsReviewedCount: Number(loaded.srsReviewedCount) || 0,
      history: Array.isArray(loaded.history) ? loaded.history.slice(-60) : []
    };
  }

  var state = {
    unified: loadUnifiedState(),
    gamify: loadGamifyState()
  };

  function saveAll() {
    state.unified.updatedAt = Date.now();
    try {
      global.localStorage.setItem(STORAGE_UNIFIED_KEY, JSON.stringify(state.unified));
      global.localStorage.setItem(STORAGE_GAMIFY_KEY, JSON.stringify(state.gamify));
    } catch (e) {
      console.warn('Zanvo storage write warning:', e.message);
    }
    emit('change', getSnapshot());
  }

  var listeners = {};
  function on(eventName, fn) {
    if (!listeners[eventName]) listeners[eventName] = [];
    listeners[eventName].push(fn);
  }
  function emit(eventName, payload) {
    var list = listeners[eventName] || [];
    for (var i = 0; i < list.length; i++) {
      try { list[i](payload); } catch (e) { /* ignore */ }
    }
  }

  function computeLevelFromXp(xp) {
    return Math.max(1, Math.floor((Number(xp) || 0) / 100) + 1);
  }

  function addXp(amount, reason) {
    var delta = Math.max(0, Number(amount) || 0);
    if (!delta) return;

    var today = todayKey();
    if (state.gamify.lastActiveDate !== today) {
      state.gamify.streak = (state.gamify.streak || 0) + 1;
      state.gamify.dailyXp = 0;
      state.gamify.lastActiveDate = today;
    } else if (state.gamify.streak === 0) {
      state.gamify.streak = 1;
    }

    state.gamify.xp += delta;
    state.gamify.dailyXp += delta;
    if (state.gamify.streak > state.gamify.bestStreak) {
      state.gamify.bestStreak = state.gamify.streak;
    }
    state.gamify.history.push({
      ts: Date.now(),
      xp: delta,
      reason: reason || 'study'
    });
    if (state.gamify.history.length > 100) {
      state.gamify.history = state.gamify.history.slice(-100);
    }
    saveAll();
  }

  function markLessonCompleted(lessonId, xpReward) {
    if (!lessonId) return;
    var already = !!state.unified.completedLessons[lessonId];
    state.unified.completedLessons[lessonId] = {
      completed: true,
      at: Date.now()
    };
    if (!already) {
      addXp(xpReward || 25, 'lesson:' + lessonId);
    } else {
      saveAll();
    }
  }

  // SM-2 inspired lightweight SRS scheduler
  function upsertSrsCard(cardId, payload) {
    if (!cardId) return;
    var existing = state.unified.srs[cardId] || {
      id: cardId,
      en: payload.en || '',
      ipa: payload.ipa || '',
      ku: payload.ku || '',
      level: payload.level || 'A0',
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: Date.now()
    };
    state.unified.srs[cardId] = Object.assign(existing, payload, { id: cardId });
    saveAll();
  }

  function reviewSrsCard(cardId, quality) {
    // quality: 1 (Again), 3 (Hard), 4 (Good), 5 (Easy)
    var card = state.unified.srs[cardId];
    if (!card) return null;

    var q = Number(quality) || 3;
    var ease = Math.max(1.3, (card.ease || 2.5) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    var reps = card.reps || 0;
    var interval = 1;

    if (q < 3) {
      reps = 0;
      interval = 1;
    } else {
      reps += 1;
      if (reps === 1) interval = 1;
      else if (reps === 2) interval = 3;
      else interval = Math.round((card.interval || 3) * ease);
    }

    card.reps = reps;
    card.ease = Number(ease.toFixed(2));
    card.interval = interval;
    card.dueAt = Date.now() + interval * 24 * 60 * 60 * 1000;
    card.lastReviewedAt = Date.now();

    state.gamify.srsReviewedCount = (state.gamify.srsReviewedCount || 0) + 1;
    addXp(q >= 3 ? 10 : 4, 'srs:' + cardId);
    return card;
  }

  function getDueSrsCards() {
    var now = Date.now();
    var list = [];
    var srs = state.unified.srs || {};
    Object.keys(srs).forEach(function (k) {
      var item = srs[k];
      if (item && (!item.dueAt || item.dueAt <= now)) {
        list.push(item);
      }
    });
    return list;
  }

  function getBatchesForLevel(level) {
    switch (level) {
      case 'A0': return global.ZANVO_A0_BATCHES || [];
      case 'A1': return global.ZANVO_A1_BATCHES || [];
      case 'A2': return global.ZANVO_A2_BATCHES || [];
      case 'B1': return global.ZANVO_B1_BATCHES || [];
      case 'B2': return global.ZANVO_B2_BATCHES || [];
      case 'C1': return global.ZANVO_C1_BATCHES || [];
      case 'C2': return global.ZANVO_C2_BATCHES || [];
      default: return [];
    }
  }

  function getSnapshot() {
    var dueCards = getDueSrsCards();
    var completedCount = Object.keys(state.unified.completedLessons || {}).length;
    return {
      activeLevel: state.unified.activeLevel,
      xp: state.gamify.xp,
      levelNum: computeLevelFromXp(state.gamify.xp),
      streak: state.gamify.streak,
      bestStreak: state.gamify.bestStreak,
      dailyXp: state.gamify.dailyXp,
      dailyGoal: state.gamify.dailyGoal,
      dueCount: dueCards.length,
      completedCount: completedCount,
      srsReviewedCount: state.gamify.srsReviewedCount,
      settings: Object.assign({}, state.unified.settings)
    };
  }

  function exportBackupJson() {
    return JSON.stringify({
      app: 'Zanvo Pro',
      exportedAt: new Date().toISOString(),
      zanvo_unified_v61: state.unified,
      zanvo_v64_gamify: state.gamify
    }, null, 2);
  }

  function importBackupJson(rawText) {
    var parsed = safeParse(rawText, null);
    if (!parsed) return false;
    if (parsed.zanvo_unified_v61) {
      state.unified = Object.assign(defaultUnifiedState(), parsed.zanvo_unified_v61);
    }
    if (parsed.zanvo_v64_gamify) {
      state.gamify = Object.assign(defaultGamifyState(), parsed.zanvo_v64_gamify);
    }
    saveAll();
    return true;
  }

  function resetAllProgress() {
    state.unified = defaultUnifiedState();
    state.gamify = defaultGamifyState();
    saveAll();
  }

  function updateHudDom() {
    var snap = getSnapshot();
    var elXp = document.getElementById('hud-xp-value');
    var elStreak = document.getElementById('hud-streak-value');
    var elLevel = document.getElementById('hud-level-value');
    var elDue = document.getElementById('hud-due-value');
    var elDailyText = document.getElementById('daily-progress-text');
    var elDailyFill = document.getElementById('daily-progress-fill');

    if (elXp) elXp.textContent = String(snap.xp);
    if (elStreak) elStreak.textContent = String(snap.streak);
    if (elLevel) elLevel.textContent = 'Lv. ' + snap.levelNum;
    if (elDue) elDue.textContent = String(snap.dueCount);

    var pct = Math.min(100, Math.round((snap.dailyXp / Math.max(1, snap.dailyGoal)) * 100));
    if (elDailyText) elDailyText.textContent = snap.dailyXp + ' / ' + snap.dailyGoal + ' XP';
    if (elDailyFill) elDailyFill.style.width = pct + '%';

    var stXp = document.getElementById('stat-total-xp');
    var stComp = document.getElementById('stat-completed-lessons');
    var stBest = document.getElementById('stat-best-streak');
    var stSrs = document.getElementById('stat-srs-reviewed');
    if (stXp) stXp.textContent = String(snap.xp);
    if (stComp) stComp.textContent = String(snap.completedCount);
    if (stBest) stBest.textContent = String(snap.bestStreak);
    if (stSrs) stSrs.textContent = String(snap.srsReviewedCount);
  }

  // Top Quiz controller (#zanvo-a2-top-quiz)
  var TOP_QUIZ_BANK = [
    { q: 'پیتی Q بە چ شێوەیەک دەخوێندرێتەوە؟', opts: ['/kjuː/', '/kwɪn/', '/kuː/'], ans: 0 },
    { q: 'ژمارەی 15 بە ئینگلیزی چییە؟', opts: ['fifty', 'fifteen', 'five-ten'], ans: 1 },
    { q: 'پێش وشەی apple کام ئامراز بەکاردێت؟', opts: ['a', 'an', 'none'], ans: 1 },
    { q: 'مانای Good morning چییە؟', opts: ['شەو باش', 'بەیانی باش', 'خوات لەگەڵ'], ans: 1 }
  ];

  function initTopQuiz() {
    var shell = document.getElementById('zanvo-a2-top-quiz');
    if (!shell) return;

    var toggleBtn = document.getElementById('top-quiz-toggle-btn');
    var bodyEl = document.getElementById('top-quiz-body');
    var qEl = document.getElementById('top-quiz-question');
    var optsEl = document.getElementById('top-quiz-options');
    var fbEl = document.getElementById('top-quiz-feedback');
    var nextBtn = document.getElementById('top-quiz-next-btn');
    var scoreEl = document.getElementById('top-quiz-score');

    function renderQuestion() {
      var idx = state.unified.topQuiz.index % TOP_QUIZ_BANK.length;
      var item = TOP_QUIZ_BANK[idx];
      if (qEl) qEl.textContent = item.q;
      if (fbEl) fbEl.textContent = '';
      if (scoreEl) scoreEl.textContent = state.unified.topQuiz.score + ' / ' + state.unified.topQuiz.answered;
      if (!optsEl) return;

      optsEl.innerHTML = '';
      item.opts.forEach(function (optText, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-secondary-sm';
        btn.textContent = optText;
        btn.addEventListener('click', function () {
          state.unified.topQuiz.answered += 1;
          if (i === item.ans) {
            state.unified.topQuiz.score += 1;
            addXp(5, 'top-quiz');
            if (fbEl) fbEl.textContent = 'زۆر باشە! وەڵامەکەت دروست بوو (+5 XP).';
          } else {
            if (fbEl) fbEl.textContent = 'هەڵە بوو — وەڵامی دروست: ' + item.opts[item.ans];
          }
          if (scoreEl) scoreEl.textContent = state.unified.topQuiz.score + ' / ' + state.unified.topQuiz.answered;
          saveAll();
        });
        optsEl.appendChild(btn);
      });
    }

    if (toggleBtn && bodyEl) {
      toggleBtn.addEventListener('click', function () {
        var isHidden = bodyEl.hasAttribute('hidden');
        if (isHidden) {
          bodyEl.removeAttribute('hidden');
          toggleBtn.setAttribute('aria-expanded', 'true');
          toggleBtn.textContent = 'داخستن ▴';
          renderQuestion();
        } else {
          bodyEl.setAttribute('hidden', '');
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.textContent = 'کردنەوە ▾';
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.unified.topQuiz.index += 1;
        saveAll();
        renderQuestion();
      });
    }
  }

  function speakEnglish(text) {
    if (!state.unified.settings.ttsEnabled || !text) return;
    if (!('speechSynthesis' in global)) return;
    try {
      global.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      global.speechSynthesis.speak(utter);
    } catch (e) { /* ignore */ }
  }

  function showToast(msg) {
    var container = document.getElementById('zanvo-toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2600);
  }

  var ZanvoCore = {
    LEVEL_ORDER: LEVEL_ORDER,
    state: state,
    on: on,
    addXp: addXp,
    markLessonCompleted: markLessonCompleted,
    upsertSrsCard: upsertSrsCard,
    reviewSrsCard: reviewSrsCard,
    getDueSrsCards: getDueSrsCards,
    getBatchesForLevel: getBatchesForLevel,
    getSnapshot: getSnapshot,
    exportBackupJson: exportBackupJson,
    importBackupJson: importBackupJson,
    resetAllProgress: resetAllProgress,
    updateHudDom: updateHudDom,
    speakEnglish: speakEnglish,
    showToast: showToast,
    saveAll: saveAll
  };

  global.ZanvoCore = ZanvoCore;

  on('change', updateHudDom);

  document.addEventListener('DOMContentLoaded', function () {
    updateHudDom();
    initTopQuiz();
  });
})(window);
