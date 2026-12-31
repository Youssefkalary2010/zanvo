/* ==========================================================================
   Zanvo Pro — A0 Part 12: Single-Screen Lock + A0 Lessons 7–12
   Enforces 1-screen viewport discipline • Zero PDF-like page scrolling
   ========================================================================== */

(function (global) {
  'use strict';

  function t(title, en, ipa, ku, ex, rule, examples, mistake) {
    return { t: title, en: en, ipa: ipa, ku: ku, ex: ex, rule: rule, examples: examples, mistake: mistake };
  }

  var A0_PART12_LESSONS = [
    {
      id: 'a0-s07-telling-time',
      level: 'A0', order: 7, unlockAfter: 'a0-s06-mini-dialogues', minutes: 9,
      title: 'A0 • هەنگاوی ٧: کاتژمێر و خوێندنەوەی کات',
      subtitle: 'o’clock، half past، quarter و کاتی ڕۆژانە',
      audioProfile: { slowRate: 0.6, normalRate: 0.88 },
      topics: [
        t('Exact & Half Hours', 'It is 3 o’clock. / It is half past 6.', '/əˈklɒk, hɑːf pɑːst/',
          'کاتژمێری تەواو و نیو کاتژمێر.', 'Class starts at eight o’clock.',
          'پێش کاتژمێری دیاریکراو (at) بەکاردێت.',
          ['at 7:00 AM', 'half past nine', 'early morning'],
          'بەکارهێنانی in لە جیاتی at پێش کاتژمێر.')
      ],
      drills: [{ spell: 'C-L-O-C-K', meaning: 'کاتژمێر', slow: 'clock' }],
      puzzles: [{ type: 'fill-blank', prompt: 'پێش 8:00 چی دێت؟ "___ 8 o’clock."', answer: 'at', hint: 'ئامرازی کات' }],
      quiz: { q: 'کام ئامراز پێش کاتژمێر دروستە؟', opts: ['at', 'on', 'to-only'], ans: 0 }
    },
    {
      id: 'a0-s08-daily-routines',
      level: 'A0', order: 8, unlockAfter: 'a0-s07-telling-time', minutes: 10,
      title: 'A0 • هەنگاوی ٨: چالاکییەکانی ڕۆژانە',
      subtitle: 'بەخەبەرهاتن، خوێندن، کارکردن و خەوتن',
      audioProfile: { slowRate: 0.6, normalRate: 0.88 },
      topics: [
        t('Core Verbs', 'wake up, brush teeth, study, work, sleep', '/weɪk ʌp, ˈstʌd.i, sliːp/',
          'کردارە بنەڕەتییەکانی ڕۆژانە.', 'I wake up and study English.',
          'لەگەڵ I/we/they کردار بێ -s دەمێنێتەوە.',
          ['I study daily.', 'We eat lunch.', 'They sleep early.'],
          'زیادکردنی -s لەگەڵ I لە ڕستەی ئاساییدا.')
      ],
      drills: [{ spell: 'S-T-U-D-Y', meaning: 'خوێندن / خوێندنی وانە', slow: 'study' }],
      puzzles: [{ type: 'fill-blank', prompt: 'وشەی دروست: "I ___ at 10 PM."', answer: 'sleep', hint: 'خەوتن' }],
      quiz: { q: 'کام ڕستە دروستە؟', opts: ['I studies', 'I study', 'I studying'], ans: 1 }
    },
    {
      id: 'a0-s09-jobs',
      level: 'A0', order: 9, unlockAfter: 'a0-s08-daily-routines', minutes: 8,
      title: 'A0 • هەنگاوی ٩: پیشە و کارەکان',
      subtitle: 'مامۆستا، دکتۆر، ئەندازیار، قوتابی و شۆفێر',
      audioProfile: { slowRate: 0.62, normalRate: 0.9 },
      topics: [
        t('Common Jobs', 'teacher, doctor, engineer, nurse, driver', '/ˈtiː.tʃər, ˈdɒk.tər, ˌɛn.dʒɪˈnɪər/',
          'ناوی پیشەکان بە ئینگلیزی.', 'She is a doctor and he is an engineer.',
          'پێش ناوی پیشە لە تاکدا a/an دێت.',
          ['a nurse', 'an engineer', 'a good teacher'],
          'بەکارهێنانی a لە پێش engineer.')
      ],
      drills: [{ spell: 'D-O-C-T-O-R', meaning: 'دکتۆر', slow: 'doctor' }],
      puzzles: [{ type: 'fill-blank', prompt: 'پێش engineer چی دێت؟', answer: 'an', hint: 'بزوێن' }],
      quiz: { q: 'کام هەڵبژاردە دروستە؟', opts: ['a engineer', 'an engineer', 'engineer a'], ans: 1 }
    },
    {
      id: 'a0-s10-weather',
      level: 'A0', order: 10, unlockAfter: 'a0-s09-jobs', minutes: 8,
      title: 'A0 • هەنگاوی ١٠: کەشوهەوا و وەرزەکان',
      subtitle: 'خۆرەتاو، باراناوی، سارد، گەرم و با',
      audioProfile: { slowRate: 0.62, normalRate: 0.9 },
      topics: [
        t('Weather Words', 'sunny, rainy, cold, hot, windy', '/ˈsʌn.i, ˈreɪn.i, koʊld, hɒt/',
          'وەسفکردنی کەشوهەوا.', 'It is cold and rainy today.',
          'بۆ کەشوهەوا بە شێوەی گشتی It is بەکاردێت.',
          ['It is hot.', 'Sunny morning.', 'Cold wind.'],
          'لەبیرکردنی It لە سەرەتای ڕستەی کەشوهەوادا.')
      ],
      drills: [{ spell: 'S-U-N-N-Y', meaning: 'خۆرەتاو', slow: 'sunny' }],
      puzzles: [{ type: 'fill-blank', prompt: 'پێچەوانەی hot: ___', answer: 'cold', hint: 'سارد' }],
      quiz: { q: 'چۆن دەڵێیت «ئەمڕۆ ساردە»؟', opts: ['It is cold today.', 'Is cold today.', 'Cold is it.'], ans: 0 }
    },
    {
      id: 'a0-s11-body-health',
      level: 'A0', order: 11, unlockAfter: 'a0-s10-weather', minutes: 9,
      title: 'A0 • هەنگاوی ١١: ئەندامەکانی لەش و تەندروستی',
      subtitle: 'سەر، چاو، گوێ، دەست، پێ و داوای یارمەتی',
      audioProfile: { slowRate: 0.6, normalRate: 0.88 },
      topics: [
        t('Body Basics', 'head, eyes, ears, hands, legs', '/hɛd, aɪz, ɪərz, hændz, lɛɡz/',
          'ناوە سەرەکییەکانی لەش.', 'My head hurts; I need water.',
          'ناوە جووتەکانی وەک eyes و hands زۆر جار کۆن.',
          ['two hands', 'open eyes', 'rest your head'],
          'تێکەڵکردنی ear (گوێ) و eye (چاو).')
      ],
      drills: [{ spell: 'H-A-N-D-S', meaning: 'دەستەکان', slow: 'hands' }],
      puzzles: [{ type: 'fill-blank', prompt: 'بە ئینگلیزی «سەر»: ___', answer: 'head', hint: 'h...' }],
      quiz: { q: 'مانای «eyes» چییە؟', opts: ['چاوەکان', 'ددانەکان', 'پێیەکان'], ans: 0 }
    },
    {
      id: 'a0-s12-a0-capstone',
      level: 'A0', order: 12, unlockAfter: 'a0-s11-body-health', minutes: 12,
      title: 'A0 • هەنگاوی ١٢: تاقیکردنەوەی گشتیی A0 (Capstone)',
      subtitle: 'کۆکردنەوەی پیتەکان، ژمارەکان، کات و ڕستەکان',
      audioProfile: { slowRate: 0.6, normalRate: 0.88 },
      topics: [
        t('A0 Mastery Check', 'Hello, I am from Kalar. It is 8 o’clock. Thank you.', '/θæŋk juː/',
          'ڕستەی کۆکراوەی ئاستی A0.', 'Hello! I study English every day.',
          'پیتی گەورە لە سەرەتا و خاڵ لە کۆتایی.',
          ['Good morning.', 'One hundred.', 'Excuse me, please.'],
          'بێ خاڵ و پیتی گەورە نووسینی ڕستە.')
      ],
      drills: [{ spell: 'M-A-S-T-E-R-Y', meaning: 'شارەزایی', slow: 'mastery' }],
      puzzles: [{ type: 'fill-blank', prompt: 'کۆتایی سڵاوکردن: "Thank ___."', answer: 'you', hint: 'تۆ' }],
      quiz: { q: 'کام ڕستە هەڵە ڕێنووسیی نییە؟', opts: ['i am fine', 'I am fine.', 'i am fine.'], ans: 1 }
    }
  ];

  function mergePart12() {
    var arr = global.ZANVO_A0_BATCHES || [];
    var seen = {};
    arr.forEach(function (x) { if (x && x.id) seen[x.id] = true; });
    A0_PART12_LESSONS.forEach(function (lesson) {
      if (!seen[lesson.id]) {
        arr.push(lesson);
        seen[lesson.id] = true;
      }
    });
    arr.sort(function (a, b) { return (a.order || 999) - (b.order || 999); });
    global.ZANVO_A0_BATCHES = arr;
  }

  function installSingleScreenCss() {
    if (document.getElementById('zv-single-screen-css')) return;
    var style = document.createElement('style');
    style.id = 'zv-single-screen-css';
    style.textContent = [
      'html,body.zanvo-body{height:100dvh;max-height:100dvh;overflow:hidden;display:flex;flex-direction:column;padding-bottom:0!important;}',
      '.top-quiz-shell{flex:0 0 auto;margin:8px 12px 0!important;}',
      '.top-quiz-inner{padding:8px 12px!important;}',
      '.app-header{flex:0 0 auto;margin:8px 12px 0!important;padding:10px 12px!important;}',
      '.hud-bar,.daily-progress-wrap{margin-top:8px!important;}',
      '.app-main{flex:1 1 auto;min-height:0;overflow:hidden;padding:10px 12px!important;display:flex;flex-direction:column;}',
      '#view-roadmap.active{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;}',
      '.level-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin-bottom:8px!important;}',
      '.level-card{padding:8px!important;}',
      '.level-desc,.level-bar{display:none!important;}',
      '.search-filter-bar{margin-bottom:8px!important;}',
      '.lessons-container-wrap{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;padding:10px!important;}',
      '#a1-lessons-list{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;}',
      '.bottom-nav{position:relative!important;flex:0 0 auto;height:60px!important;padding-bottom:0!important;}'
    ].join('');
    document.head.appendChild(style);
  }

  mergePart12();

  document.addEventListener('DOMContentLoaded', function () {
    installSingleScreenCss();
    if (global.ZanvoCore && typeof global.ZanvoCore.updateHudDom === 'function') {
      global.ZanvoCore.updateHudDom();
    }
  });
})(window);
