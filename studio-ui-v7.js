/* ==========================================================================
   Zanvo Pro — Part 10: Single-Tab Studio UI + A0 Lessons 6–9 (studio-ui-v7.js)
   Eliminates long vertical scrolling • 4 clean sub-tabs per lesson • Zero glitches
   ========================================================================== */

(function (global) {
  'use strict';

  // 1. Add A0 Lessons 6–9 with full details, drills, puzzles & quizzes
  var EXTRA_A0_LESSONS = [
    {
      id: 'a0-l06-colors',
      level: 'A0',
      order: 6,
      unlockAfter: 'a0-l05-u-z-numbers',
      title: 'A0 • هەنگاوی ٦: ڕەنگەکان (Colors) و وەسفکردن',
      subtitle: 'ڕەنگە سەرەکییەکان + بەکارهێنان لە ڕستەدا',
      audioProfile: { slowRate: 0.62, normalRate: 0.92, voiceLang: 'en-US' },
      topics: [
        {
          t: 'Primary Colors',
          en: 'red, blue, yellow, green',
          ipa: '/rɛd, bluː, ˈjɛl.oʊ, ɡriːn/',
          ku: 'سوور، شین، زەرد، سەوز',
          ex: 'The green tree is under the blue sky.',
          rule: 'لە ئینگلیزیدا ڕەنگ (ئاوەڵناو) هەمیشە پێش ناوەکە دێت: a red car (نەک a car red).',
          examples: ['I have a blue pen.', 'She likes yellow flowers.', 'Green apples are fresh.'],
          mistake: 'دانانی ڕەنگ لە دوای ناوەکە وەک ڕێزمانی کوردی.'
        },
        {
          t: 'Black, White & Everyday Colors',
          en: 'black, white, orange, purple, brown, gray',
          ipa: '/blæk, waɪt, ˈɒr.ɪndʒ, ˈpɜːr.pəl, braʊn, ɡreɪ/',
          ku: 'ڕەش، سپی، پرتەقاڵی، مۆر، قاوەیی، خۆڵەمێشی',
          ex: 'He wears a black jacket and white shoes.',
          rule: 'ڕەنگەکان لە ئینگلیزیدا کۆ ناکرێنەوە (two blue pens نەک blues pens).',
          examples: ['White snow in winter.', 'A brown wooden table.', 'Gray clouds in the sky.'],
          mistake: 'کۆکردنەوەی ناوی ڕەنگ لەگەڵ ناوی کۆ.'
        }
      ],
      drills: [
        { spell: 'B-L-U-E', meaning: 'شین', slow: 'blue' },
        { spell: 'G-R-E-E-N', meaning: 'سەوز', slow: 'green' },
        { spell: 'W-H-I-T-E', meaning: 'سپی', slow: 'white' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'ڕێکخستنی دروست بنووسە: "a ___ car" (سوور)', answer: 'red', hint: 'پێش ناو دێت' },
        { type: 'scramble', prompt: 'پیتەکان ڕێک بخەرەوە بۆ "ڕەش":', tiles: ['K', 'C', 'A', 'L', 'B'], answer: 'BLACK' }
      ],
      quiz: { q: 'کام ڕستە لە ڕووی ڕێزمانەوە دروستە؟', opts: ['a car red', 'a red car', 'a reds car'], ans: 1 }
    },
    {
      id: 'a0-l07-days-time',
      level: 'A0',
      order: 7,
      unlockAfter: 'a0-l06-colors',
      title: 'A0 • هەنگاوی ٧: ڕۆژەکانی هەفتە و کات (Days & Time)',
      subtitle: 'باسی ڕۆژەکان، کاتژمێر و پلانکردن',
      audioProfile: { slowRate: 0.62, normalRate: 0.92, voiceLang: 'en-US' },
      topics: [
        {
          t: 'Days of the Week',
          en: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday',
          ipa: '/ˈmʌn.deɪ, ˈtjuːz.deɪ, ˈwɛnz.deɪ, ˈθɜːrz.deɪ, ˈfraɪ.deɪ, ˈsæt.ər.deɪ, ˈsʌn.deɪ/',
          ku: 'دووشەممە تا یەکشەممە (هەمیشە بە پیتی گەورە دەست پێ دەکەن).',
          ex: 'We study English on Monday and Friday.',
          rule: 'پێش ڕۆژەکانی هەفتە ئامرازی (on) بەکاردێت: on Sunday.',
          examples: ['See you on Friday.', 'Today is Tuesday.', 'Sunday is a rest day.'],
          mistake: 'خوێندنەوەی d لە Wednesday (دەبێتە /ˈwɛnz.deɪ/).'
        }
      ],
      drills: [
        { spell: 'F-R-I-D-A-Y', meaning: 'هەینی', slow: 'Friday' },
        { spell: 'S-U-N-D-A-Y', meaning: 'یەکشەممە', slow: 'Sunday' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'پێش ڕۆژی هەفتە چی دێت؟ "___ Monday."', answer: 'on', hint: 'in / on / at' }
      ],
      quiz: { q: 'پێش ڕۆژی "Friday" کام ئامراز دروستە؟', opts: ['in', 'on', 'at'], ans: 1 }
    },
    {
      id: 'a0-l08-family',
      level: 'A0',
      order: 8,
      unlockAfter: 'a0-l07-days-time',
      title: 'A0 • هەنگاوی ٨: خێزان و کەسەکان (Family Members)',
      subtitle: 'ناساندنی ئەندامانی خێزان بە ڕستەی سروشتی',
      audioProfile: { slowRate: 0.62, normalRate: 0.92, voiceLang: 'en-US' },
      topics: [
        {
          t: 'Close Family',
          en: 'mother, father, sister, brother, son, daughter',
          ipa: '/ˈmʌð.ər, ˈfɑː.ðər, ˈsɪs.tər, ˈbrʌð.ər, sʌn, ˈdɔː.tər/',
          ku: 'دایک، باوک، خوشک، برا، کوڕ، کچ',
          ex: 'My sister lives with my mother and father.',
          rule: 'بۆ خاوەندارێتی: my (من)، your (تۆ)، his (ئەو کوڕە)، her (ئەو کچە).',
          examples: ['This is my brother.', 'Her mother is a teacher.', 'We have a happy family.'],
          mistake: 'تێکەڵکردنی son (کوڕ) لەگەڵ sun (خۆر) لە نووسیندا.'
        }
      ],
      drills: [
        { spell: 'M-O-T-H-E-R', meaning: 'دایک', slow: 'mother' },
        { spell: 'S-I-S-T-E-R', meaning: 'خوشک', slow: 'sister' }
      ],
      puzzles: [
        { type: 'scramble', prompt: 'پیتەکان ڕێک بخەرەوە بۆ "خێزان":', tiles: ['Y', 'L', 'I', 'M', 'A', 'F'], answer: 'FAMILY' }
      ],
      quiz: { q: 'بۆ نیشاندانی "باوکی ئەو (بۆ کچ)" کامیان دروستە؟', opts: ['his father', 'her father', 'my father'], ans: 1 }
    },
    {
      id: 'a0-l09-daily-phrases',
      level: 'A0',
      order: 9,
      unlockAfter: 'a0-l08-family',
      title: 'A0 • هەنگاوی ٩: دەستەواژە زێڕینەکانی ڕۆژانە',
      subtitle: 'داوای یارمەتی، سوپاس، داوای لێبوردن و تێگەیشتن',
      audioProfile: { slowRate: 0.62, normalRate: 0.92, voiceLang: 'en-US' },
      topics: [
        {
          t: 'Polite Essentials',
          en: 'Thank you very much. You are welcome. Excuse me. I am sorry.',
          ipa: '/θæŋk juː ˈvɛr.i mʌtʃ | ɪkˈskjuːz miː/',
          ku: 'زۆر سوپاس، شایەنی نییە، بمبوورە (بۆ سەرنج ڕاکێشان)، داوای لێبوردن دەکەم.',
          ex: 'Excuse me, where is the bus stop?',
          rule: 'Excuse me پێش پرسیار یان تێپەڕبوون بەکاردێت؛ I am sorry دوای هەڵەیەک.',
          examples: ['Thank you for your help.', 'I am sorry I am late.', 'Excuse me, please.'],
          mistake: 'بەکارهێنانی sorry لە جیاتی excuse me کاتێک دەتەوێت پرسیار بکەیت.'
        }
      ],
      drills: [
        { spell: 'T-H-A-N-K', meaning: 'سوپاس', slow: 'thank' },
        { spell: 'S-O-R-R-Y', meaning: 'بمبوورە', slow: 'sorry' }
      ],
      puzzles: [
        { type: 'audio-match', prompt: 'گوێ بگرە و واتاکەی هەڵبژێرە:', speak: 'Excuse me', options: ['بمبوورە / سەرنج', 'زۆر سوپاس', 'بەیانی باش'], answer: 'بمبوورە / سەرنج' }
      ],
      quiz: { q: 'کەی "Excuse me" بەکاردێت؟', opts: ['پێش پرسیارکردن لە کەسێک', 'لە کاتی ماڵاوایی شەو', 'بۆ وەڵامی سوپاس'], ans: 0 }
    }
  ];

  // Merge extra A0 lessons safely
  global.ZANVO_A0_BATCHES = global.ZANVO_A0_BATCHES || [];
  var existingIds = {};
  global.ZANVO_A0_BATCHES.forEach(function (b) { if (b && b.id) existingIds[b.id] = true; });
  EXTRA_A0_LESSONS.forEach(function (b) {
    if (!existingIds[b.id]) {
      global.ZANVO_A0_BATCHES.push(b);
      existingIds[b.id] = true;
    }
  });
  global.ZANVO_A0_BATCHES.sort(function (a, b) { return (a.order || 999) - (b.order || 999); });

  // 2. Single-Tab Studio UI (replaces long vertical scrolling inside each lesson)
  function injectStudioStyles() {
    if (document.getElementById('zv-studio-css')) return;
    var style = document.createElement('style');
    style.id = 'zv-studio-css';
    style.textContent = [
      '.zv-studio-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:12px 0;padding:5px;border-radius:14px;background:rgba(9,15,29,0.75);border:1px solid rgba(148,163,184,0.18);}',
      '.zv-studio-tab{min-height:36px;padding:6px 4px;border-radius:10px;border:0;background:transparent;color:#94a3b8;font-family:inherit;font-size:0.74rem;font-weight:700;cursor:pointer;transition:all .2s ease;}',
      '.zv-studio-tab.active{background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));color:#06101d;box-shadow:0 6px 16px rgba(56,189,248,0.22);}',
      '.zv-studio-panel{display:none;animation:zvStudioFade .24s ease;}',
      '.zv-studio-panel.active{display:block;}',
      '@keyframes zvStudioFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}'
    ].join('');
    document.head.appendChild(style);
  }

  function convertCardToSingleTabStudio(card) {
    if (!card || card.getAttribute('data-studio-ready') === '1') return;

    var topics = Array.prototype.slice.call(card.querySelectorAll('.lesson-topic-block'));
    var drills = card.querySelector('.zv-drills-box');
    var puzzles = card.querySelector('.zv-puzzles-box');
    var quiz = card.querySelector('.lesson-quiz-box');
    if (!topics.length && !drills && !puzzles && !quiz) return;

    var nav = document.createElement('div');
    nav.className = 'zv-studio-nav';
    nav.innerHTML = [
      '<button type="button" class="zv-studio-tab active" data-pane="learn">وشە</button>',
      '<button type="button" class="zv-studio-tab" data-pane="drills">دەنگ و هجێ</button>',
      '<button type="button" class="zv-studio-tab" data-pane="puzzles">پەزڵ</button>',
      '<button type="button" class="zv-studio-tab" data-pane="quiz">تاقیکردنەوە</button>'
    ].join('');

    var pLearn = document.createElement('div');
    pLearn.className = 'zv-studio-panel active';
    pLearn.setAttribute('data-pane', 'learn');
    topics.forEach(function (t) { pLearn.appendChild(t); });

    var pDrills = document.createElement('div');
    pDrills.className = 'zv-studio-panel';
    pDrills.setAttribute('data-pane', 'drills');
    if (drills) pDrills.appendChild(drills);
    else pDrills.innerHTML = '<div style="font-size:0.86rem;color:#94a3b8;padding:8px;">مەشقی دەنگی بۆ ئەم وانەیە لە تابی وشەکان بەردەستە.</div>';

    var pPuzzles = document.createElement('div');
    pPuzzles.className = 'zv-studio-panel';
    pPuzzles.setAttribute('data-pane', 'puzzles');
    if (puzzles) pPuzzles.appendChild(puzzles);
    else pPuzzles.innerHTML = '<div style="font-size:0.86rem;color:#94a3b8;padding:8px;">پەزڵی زیاتر لە هەنگاوەکانی داهاتوودا زیاد دەکرێت.</div>';

    var pQuiz = document.createElement('div');
    pQuiz.className = 'zv-studio-panel';
    pQuiz.setAttribute('data-pane', 'quiz');
    if (quiz) pQuiz.appendChild(quiz);
    else pQuiz.innerHTML = '<div style="font-size:0.86rem;color:#94a3b8;padding:8px;">تاقیکردنەوە بۆ ئەم وانەیە بەردەست نییە.</div>';

    // Keep header row intact, mount studio tabs right under it
    var header = card.firstElementChild;
    var oldLab = card.querySelector('.zv-a0-lab-host');
    if (oldLab && oldLab.parentNode) oldLab.parentNode.removeChild(oldLab);

    card.appendChild(nav);
    card.appendChild(pLearn);
    card.appendChild(pDrills);
    card.appendChild(pPuzzles);
    card.appendChild(pQuiz);

    nav.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.zv-studio-tab');
      if (!btn) return;
      var target = btn.getAttribute('data-pane');
      nav.querySelectorAll('.zv-studio-tab').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      card.querySelectorAll('.zv-studio-panel').forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-pane') === target);
      });
    });

    if (header) header.style.marginBottom = '4px';
    card.setAttribute('data-studio-ready', '1');
  }

  function applyStudioMode() {
    var list = document.getElementById('a1-lessons-list');
    if (!list) return;
    list.querySelectorAll('.lesson-card').forEach(convertCardToSingleTabStudio);
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectStudioStyles();
    setTimeout(applyStudioMode, 260);
    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () {
        setTimeout(applyStudioMode, 160);
      });
    }
  });
})(window);
