/* ==========================================================================
   Zanvo Pro — A0 Deep Master Curriculum & Single-Focus Stepper
   Stays strictly on A0 • Replaces legacy seed clutter • Fixes IPA clipping
   ========================================================================== */

(function (global) {
  'use strict';

  var FOCUS_KEY = 'zanvo_a0_focus_idx_v71';

  function readFocusIdx() {
    try {
      var n = parseInt(global.localStorage.getItem(FOCUS_KEY) || '0', 10);
      return isNaN(n) || n < 0 ? 0 : n;
    } catch (e) {
      return 0;
    }
  }

  function writeFocusIdx(idx) {
    try {
      global.localStorage.setItem(FOCUS_KEY, String(Math.max(0, idx)));
    } catch (e) { /* ignore */ }
  }

  function topic(t, en, ipa, ku, ex, rule, examples, mistake) {
    return { t: t, en: en, ipa: ipa, ku: ku, ex: ex, rule: rule, examples: examples, mistake: mistake };
  }

  var A0_DEEP_CURRICULUM = [
    {
      id: 'a0-s01-vowels-phonics',
      level: 'A0', order: 1, unlockAfter: null, minutes: 10,
      title: 'A0 • هەنگاوی ١: بزوێنەکان و خوێندنەوەی بڕگەیی',
      subtitle: 'جیاوازیی دەنگی کورت و درێژ لە وشەی ڕاستەقینەدا',
      audioProfile: { slowRate: 0.58, normalRate: 0.9 },
      topics: [
        topic('Short A vs Long A', 'cat / cake, man / mane, pan / pane', '/kæt ~ keɪk/',
          'پیتی A لەگەڵ E کۆتایی دەبێتە /eɪ/.', 'Sam bakes a cake for Dan.',
          'CVC (کورت) بەرامبەر CVCe (درێژ).',
          ['cap -> cape', 'tap -> tape', 'plan -> plane'],
          'خوێندنەوەی cake وەک /kæk/.'),
        topic('Short E vs EE/EA', 'bed / bee, met / meat, set / seat', '/bɛd ~ biː/',
          'جووتی ee و ea زۆربەی کات دەنگی درێژی /iː/ دەدەن.', 'Please take a seat near the tree.',
          'لە زۆر وشەدا ee جێگیرترە لە ea.',
          ['see the sea', 'green tea', 'sleep well'],
          'تێکەڵکردنی live (ژیان) و leave (ڕۆشتن).'),
        topic('Short I vs Long I', 'bit / bite, kit / kite,fin / fine', '/bɪt ~ baɪt/',
          'لە kiteدا I وەک ناوی خۆی دەخوێندرێتەوە.', 'I am fine riding my kite.',
          'وشەی I هەمیشە گەورەیە.',
          ['time to shine', 'nice bike', 'five miles'],
          'خوێندنەوەی live وەک /laɪv/ لە هەموو شوێنێک.')
      ],
      drills: [
        { spell: 'C-A-K-E', meaning: 'کێک', slow: 'cake' },
        { spell: 'S-E-A-T', meaning: 'کورسی / جێگا', slow: 'seat' },
        { spell: 'K-I-T-E', meaning: 'باڵەفڕە', slow: 'kite' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'کام وشە دەنگی درێژی A هەیە؟ "make / man" ->', answer: 'make', hint: 'بە e کۆتایی دێت' }
      ],
      quiz: { q: 'جیاوازیی "hat" و "hate" لە چیدایە؟', opts: ['دەنگی A کورتە بەرامبەر درێژ', 'هیچ جیاوازییەک نییە', 'H بێدەنگە'], ans: 0 }
    },
    {
      id: 'a0-s02-digraphs',
      level: 'A0', order: 2, unlockAfter: 'a0-s01-vowels-phonics', minutes: 10,
      title: 'A0 • هەنگاوی ٢: دەنگە جووتەکان (SH, CH, TH, PH)',
      subtitle: 'کلیلی خوێندنەوەی ٧٠٪ی وشە ئینگلیزییەکان',
      audioProfile: { slowRate: 0.58, normalRate: 0.88 },
      topics: [
        topic('SH & CH', 'ship / chip, shop / chop, wish / witch', '/ʃɪp ~ tʃɪp/',
          'SH دەنگی نەرمی (ش)؛ CH دەنگی (چ).', 'Chef Chen shops for fresh fish.',
          'چەندین وشەی کوردی/عەرەبی لە SH نزیکن بەڵام کورتترن.',
          ['wash your shirt', 'watch TV', 'rich lunch'],
          'خوێندنەوەی school وەک /tʃuːl/ (لێرە ch نییە).'),
        topic('TH Voiceless & Voiced', 'think, thank, three | this, that, they', '/θɪŋk ~ ðɪs/',
          'نوکی زمان لە نێوان لێوارەی ددانەکان؛ بێدەنگ (θ) و دەنگدار (ð).',
          'I think this bath is warm.',
          'this/that/these/those دەنگدارن؛ think/three بێدەنگن.',
          ['thirty-three', 'mother and father', 'the third day'],
          'گۆڕینی TH بۆ S یان Z.'),
        topic('PH = F', 'phone, photo, pharmacy, alphabet', '/foʊn, ˈfoʊ.toʊ/',
          'لە وشە یۆنانییەکاندا PH هەمان دەنگی F دەدات.', 'Take a photo with your phone.',
          'لە کاتی هجێکردندا بزانە p-hـە یان f.',
          ['mobile phone', 'family photo', 'English alphabet'],
          'خوێندنەوەی /p/ لە سەرەتای phone.')
      ],
      drills: [
        { spell: 'T-H-I-N-K', meaning: 'بیرکردنەوە', slow: 'think' },
        { spell: 'P-H-O-N-E', meaning: 'مۆبایل', slow: 'phone' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'کام جووتە پیت لە "___oto" دێت؟', answer: 'ph', hint: 'وەک phone' }
      ],
      quiz: { q: 'لە وشەی "this" دەنگی TH چۆنە؟', opts: ['دەنگدار /ð/', 'بێدەنگ /θ/', 'وەک /t/'], ans: 0 }
    },
    {
      id: 'a0-s03-ordinals-clock',
      level: 'A0', order: 3, unlockAfter: 'a0-s02-digraphs', minutes: 9,
      title: 'A0 • هەنگاوی ٣: ژمارەی ڕیزبەندی و خوێندنەوەی کات',
      subtitle: '1st, 2nd, 3rd, 4th و گوتنی کاتژمێر بە ڕوونی',
      audioProfile: { slowRate: 0.62, normalRate: 0.9 },
      topics: [
        topic('Ordinal Numbers', 'first (1st), second (2nd), third (3rd), fifth (5th)', '/fɜːrst, ˈsɛk.ənd, θɜːrd/',
          'بۆ نهۆم، ڕیزبەندی وانە، و ڕێکەوت بەکاردێن.', 'Lesson one is on the first page.',
          'بە گشتی -th زیاد دەکرێت؛ 1, 2, 3 جیاوازن.',
          ['the first day', 'second floor', 'third chance'],
          'نووسینی oneth لە جیاتی first.')
      ],
      drills: [{ spell: 'F-I-R-S-T', meaning: 'یەکەم', slow: 'first' }],
      puzzles: [{ type: 'fill-blank', prompt: 'کورتکراوەی "third" چییە؟', answer: '3rd', hint: 'ژمارە + rd' }],
      quiz: { q: 'کورتکراوەی دروستی "second" چییە؟', opts: ['2nd', '2st', '2th'], ans: 0 }
    },
    {
      id: 'a0-s04-food-cafe',
      level: 'A0', order: 4, unlockAfter: 'a0-s03-ordinals-clock', minutes: 10,
      title: 'A0 • هەنگاوی ٤: خواردن، خواردنەوە و داواکردن لە کافێ',
      subtitle: 'وشەی زۆر بەکارهاتوو + ڕستەی داواکردنی ڕێک',
      audioProfile: { slowRate: 0.62, normalRate: 0.9 },
      topics: [
        topic('Ordering Basics', 'water, bread, rice, cheese, tea, coffee, please', '/raɪs, tʃiːz, tiː/',
          'داواکردنی شتێک بە شێوەی نەرم و ئاسان.', 'One cup of tea and bread, please.',
          'بۆ داواکردنی خواردنەوە: a cup of / a glass of.',
          ['a glass of water', 'hot rice and meat', 'no sugar, please'],
          'داواکردنی ڕووت بەبێ please.')
      ],
      drills: [{ spell: 'C-H-E-E-S-E', meaning: 'پەنیر', slow: 'cheese' }],
      puzzles: [{ type: 'fill-blank', prompt: 'بۆشایی پڕ بکەوە: "A cup of ___."', answer: 'tea', hint: 'چا' }],
      quiz: { q: 'کام دەستەواژە بۆ ئاو دروستترە؟', opts: ['a glass of water', 'a slice of water', 'a pair of water'], ans: 0 }
    },
    {
      id: 'a0-s05-places-directions',
      level: 'A0', order: 5, unlockAfter: 'a0-s04-food-cafe', minutes: 9,
      title: 'A0 • هەنگاوی ٥: شوێنەکان و ئاراستە سەرەتاییەکان',
      subtitle: 'چەپ، ڕاست، ڕاستەوخۆ، وێستگە و نەخۆشخانە',
      audioProfile: { slowRate: 0.62, normalRate: 0.9 },
      topics: [
        topic('Directions', 'turn left, turn right, go straight, bus stop, bank', '/lɛft, raɪt, streɪt/',
          'دۆزینەوەی ڕێگا لە شاردا.', 'Go straight, then turn left.',
          'لە وشەی straightدا gh بێدەنگە.',
          ['on the right', 'near the school', 'at the station'],
          'تێکەڵکردنی left (چەپ) و right (ڕاست).')
      ],
      drills: [{ spell: 'S-T-R-A-I-G-H-T', meaning: 'ڕاستەوخۆ', slow: 'straight' }],
      puzzles: [{ type: 'fill-blank', prompt: 'پێچەوانەی "left" چییە؟', answer: 'right', hint: 'ڕاست' }],
      quiz: { q: 'مانای "turn left" چییە؟', opts: ['بۆ چەپ بسووڕێ', 'بۆ ڕاست بڕۆ', 'بوەستە'], ans: 0 }
    },
    {
      id: 'a0-s06-mini-dialogues',
      level: 'A0', order: 6, unlockAfter: 'a0-s05-places-directions', minutes: 11,
      title: 'A0 • هەنگاوی ٦: گفتوگۆی زۆر کورتی ڕۆژانە',
      subtitle: 'پرسیار و وەڵامی ئامادە بۆ دەستپێکردنی قسەکردن',
      audioProfile: { slowRate: 0.6, normalRate: 0.88 },
      topics: [
        topic('Identity & Help', 'What is your name? / Where are you from? / How much is this?', '/haʊ mʌtʃ ɪz ðɪs/',
          'سێ پرسیاری زۆر گرنگ بۆ ژیانی ڕۆژانە.', 'I am from Kurdistan. How much is this?',
          'لە وەڵامی Where are you fromدا ناوی شار یان وڵات بڵێ.',
          ['My name is Dana.', 'I am from Kalar.', 'It is five dollars.'],
          'وەڵامدانەوەی How much بە شێوەی Yes/No.')
      ],
      drills: [{ spell: 'W-H-E-R-E', meaning: 'لە کوێ', slow: 'where' }],
      puzzles: [{ type: 'fill-blank', prompt: 'بۆ نرخ دەڵێین: "How ___ is this?"', answer: 'much', hint: 'چەندە' }],
      quiz: { q: 'وەڵامی گونجاو بۆ "Where are you from?" چییە؟', opts: ['I am from Kalar.', 'I am fine.', 'Yes, please.'], ans: 0 }
    }
  ];

  // Replace A0 batches with curated A0-only curriculum (no legacy clutter)
  function installA0Curriculum() {
    var existing = global.ZANVO_A0_BATCHES || [];
    var merged = A0_DEEP_CURRICULUM.slice();
    var seen = {};
    merged.forEach(function (item) { seen[item.id] = true; });

    // Preserve user's extra lessons from studio-ui-v7 if not duplicate/legacy
    existing.forEach(function (item) {
      if (!item || !item.id || seen[item.id]) return;
      if (item.id === 'a0-b1-abc' || item.id === 'a0-b2-numbers' || item.id === 'a0-b3-vowels-core') return;
      merged.push(item);
      seen[item.id] = true;
    });

    merged.sort(function (a, b) { return (a.order || 999) - (b.order || 999); });
    global.ZANVO_A0_BATCHES = merged;
    return merged;
  }

  function injectFocusStyles() {
    if (document.getElementById('zv-focus-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-focus-css';
    s.textContent = [
      '.ipa-tag{max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.35;}',
      '.zv-focus-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding:10px 12px;border-radius:14px;background:rgba(9,15,29,0.78);border:1px solid rgba(56,189,248,0.25);flex-wrap:wrap;}',
      '.zv-focus-mode-hidden{display:none!important;}',
      '.zv-write-box{margin-top:10px;padding:10px;border-radius:12px;background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.2);}'
    ].join('');
    document.head.appendChild(s);
  }

  function applySingleFocusMode() {
    var core = global.ZanvoCore;
    var list = document.getElementById('a1-lessons-list');
    if (!core || !list || core.state.unified.activeLevel !== 'A0') return;

    var cards = Array.prototype.slice.call(list.querySelectorAll('.lesson-card'));
    if (!cards.length) return;

    var idx = Math.min(readFocusIdx(), cards.length - 1);
    writeFocusIdx(idx);

    cards.forEach(function (card, i) {
      card.classList.toggle('zv-focus-mode-hidden', i !== idx);
      if (i === idx && !card.querySelector('.zv-write-box')) {
        var batch = (global.ZANVO_A0_BATCHES || [])[i];
        var targetWord = (batch && batch.drills && batch.drills[0] && batch.drills[0].slow) || 'hello';
        var box = document.createElement('div');
        box.className = 'zv-write-box';
        box.innerHTML =
          '<div style="font-size:0.84rem;font-weight:700;margin-bottom:6px;">مەشقی خێرای نووسین (بە ئینگلیزی بنووسە: <span dir="ltr">' + targetWord + '</span>)</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<input type="text" dir="ltr" class="search-input zv-write-input" placeholder="لێرە بنووسە...">' +
            '<button type="button" class="btn-accent-sm zv-write-check" data-target="' + targetWord + '">پشکنین</button>' +
          '</div>' +
          '<div class="zv-write-fb" style="margin-top:6px;font-size:0.82rem;color:#38bdf8;"></div>';
        card.appendChild(box);
      }
    });

    var bar = document.getElementById('zv-a0-focus-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'zv-a0-focus-bar';
      bar.className = 'zv-focus-bar';
      list.parentNode.insertBefore(bar, list);
    }

    bar.innerHTML =
      '<button type="button" class="btn-secondary-sm" id="zv-prev-a0"' + (idx <= 0 ? ' disabled' : '') + '>◀ هەنگاوی پێشوو</button>' +
      '<strong style="font-size:0.86rem;">هەنگاوی ' + (idx + 1) + ' لە ' + cards.length + ' (تەنها A0)</strong>' +
      '<button type="button" class="btn-primary-sm" id="zv-next-a0"' + (idx >= cards.length - 1 ? ' disabled' : '') + '>هەنگاوی دواتر ▶</button>';

    var prevBtn = document.getElementById('zv-prev-a0');
    var nextBtn = document.getElementById('zv-next-a0');
    if (prevBtn) prevBtn.onclick = function () { writeFocusIdx(idx - 1); applySingleFocusMode(); };
    if (nextBtn) nextBtn.onclick = function () { writeFocusIdx(idx + 1); applySingleFocusMode(); };
  }

  document.addEventListener('click', function (ev) {
    var chk = ev.target.closest('.zv-write-check');
    if (!chk) return;
    var box = chk.closest('.zv-write-box');
    var inp = box ? box.querySelector('.zv-write-input') : null;
    var fb = box ? box.querySelector('.zv-write-fb') : null;
    var target = (chk.getAttribute('data-target') || '').toLowerCase();
    var val = (inp ? inp.value : '').trim().toLowerCase();
    if (val && val === target) {
      if (fb) fb.textContent = '✓ زۆر باشە! ڕێک نووسرا (+10 XP).';
      if (global.ZanvoCore) global.ZanvoCore.addXp(10, 'a0-write');
    } else if (fb) {
      fb.textContent = 'هەوڵ بدەرەوە — دەبێت بە ڕێنووسی ' + target + ' بێت.';
    }
  });

  installA0Curriculum();

  document.addEventListener('DOMContentLoaded', function () {
    injectFocusStyles();
    setTimeout(applySingleFocusMode, 360);
    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () { setTimeout(applySingleFocusMode, 220); });
    }
  });
})(window);
