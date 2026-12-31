/* ==========================================================================
   Zanvo Pro — A0 Ultra-Expanded Curriculum & Unlock Rules (Part 7B)
   Progressive Lock • 6 Theme Tokens • Slow Audio • Drills & Micro-Lessons
   ========================================================================== */

(function (global) {
  'use strict';

  global.ZANVO_THEMES = [
    { id: 'aurora-night', name: 'ئۆرۆرای شەو', mode: 'dark', accent: '#38bdf8', surface: '#0b1222', text: '#f8fafc' },
    { id: 'obsidian-gold', name: 'ڕەشی زێڕین', mode: 'dark', accent: '#fbbf24', surface: '#09090b', text: '#fafafa' },
    { id: 'alabaster-ink', name: 'سپیی مەرەکەب', mode: 'light', accent: '#0f172a', surface: '#ffffff', text: '#09090b' },
    { id: 'emerald-mint', name: 'زمردی سەوز', mode: 'dark', accent: '#34d399', surface: '#061a14', text: '#ecfdf5' },
    { id: 'sunset-coral', name: 'مەرجانیی خۆرئاوا', mode: 'dark', accent: '#fb7185', surface: '#1b0d14', text: '#fff1f2' },
    { id: 'cyber-violet', name: 'مۆری سایبەر', mode: 'dark', accent: '#a78bfa', surface: '#110b24', text: '#f5f3ff' }
  ];

  global.ZANVO_A0_UNLOCK_POLICY = {
    mode: 'sequential-strict',
    requireQuizPass: true,
    minQuizScorePct: 100,
    unlockToastTemplate: 'پیرۆزە! وانەی «{title}» بۆت کرایەوە.',
    lockedMessage: 'سەرەتا وانەی پێشوو تەواو بکە و تاقیکردنەوەکەی ببە تا ئەم بەشە بکرێتەوە.'
  };

  function makeLesson(cfg) {
    return {
      id: cfg.id,
      level: 'A0',
      order: cfg.order,
      unlockAfter: cfg.unlockAfter || null,
      title: cfg.title,
      subtitle: cfg.subtitle,
      estimatedMinutes: cfg.minutes || 8,
      audioProfile: {
        slowRate: 0.62,
        normalRate: 0.92,
        voiceLang: 'en-US',
        repeatCount: 2
      },
      topics: cfg.topics,
      drills: cfg.drills || [],
      puzzles: cfg.puzzles || [],
      quiz: cfg.quiz
    };
  }

  var A0_ULTRA_BATCHES = [
    makeLesson({
      id: 'a0-l01-a-e',
      order: 1,
      title: 'A0 • هەنگاوی ١: پیتەکانی A, B, C, D, E (بناغەی دەنگ)',
      subtitle: 'تەنها ٥ پیت بە وردی + هجێکردن + ڕستەی کورت',
      minutes: 7,
      topics: [
        {
          t: 'A — Short /æ/ vs Long /eɪ/',
          en: 'A — apple, ant, bag, cake, name',
          ipa: '/ˈæp.əl, ænt, bæɡ, keɪk, neɪm/',
          ku: 'لە وشەی سێ پیتیی وەک bag کورتە؛ لەگەڵ e کۆتایی وەک cake درێژ دەبێت.',
          ex: 'An ant eats a red apple.',
          rule: 'Magic E: کاتێک وشە بە e کۆتایی بێت، A دەنگی خۆی /eɪ/ دەڵێت.',
          examples: ['A cat in a bag.', 'Bake a sweet cake.', 'My name is Ara.'],
          mistake: 'خوێندنەوەی apple بە دەنگی ئەلفی کوردیی کراوە.'
        },
        {
          t: 'B — Lip Pop /b/',
          en: 'B — book, ball, bed, baby, lab',
          ipa: '/bʊk, bɔːl, bɛd, ˈbeɪ.bi, læb/',
          ku: 'لێوەکان دادەخرێن و بە نەرمی دەکرێنەوە.',
          ex: 'The baby has a blue ball.',
          rule: 'لە کۆتایی وشەدا هەوا دەرنەدەیت وەک P.',
          examples: ['Open the book.', 'Sleep on the bed.', 'Two big buses.'],
          mistake: 'زیادکردنی دەنگی /ə/ لە کۆتایی book.'
        },
        {
          t: 'C — Hard /k/ & Soft /s/',
          en: 'C — cat, cup, car | city, cent, ice',
          ipa: '/kæt, kʌp, kɑːr | ˈsɪt.i, sɛnt, aɪs/',
          ku: 'پێش a, o, u دەبێتە /k/؛ پێش e, i, y دەبێتە /s/.',
          ex: 'A cat drinks milk from a cup.',
          rule: 'یاسای C: پێش i/e/y نەرمە؛ لە شوێنەکانی تر ڕەقە.',
          examples: ['Drive the car.', 'Cold ice water.', 'One cent coin.'],
          mistake: 'خوێندنەوەی city وەک /kɪt.i/.'
        },
        {
          t: 'D — Tongue Tap /d/',
          en: 'D — dog, door, desk, day, dad',
          ipa: '/dɒɡ, dɔːr, dɛsk, deɪ, dæd/',
          ku: 'نوکی زمان بەر پشتی ددانەکانی سەرەوە دەکەوێت.',
          ex: 'Dad opens the front door.',
          rule: 'لە کۆتایی وشەدا زۆر جار بێدەنگ یان کورت دەبێت.',
          examples: ['Good dog.', 'Sit at the desk.', 'A sunny day.'],
          mistake: 'گۆڕینی D بۆ /ð/ (ذ).'
        },
        {
          t: 'E — Short /ɛ/ vs Long /iː/',
          en: 'E — egg, pen, red | bee, tree, see',
          ipa: '/ɛɡ, pɛn, rɛd | biː, triː, siː/',
          ku: 'لە pen کورت و ڕوونە؛ لە ee وەک see درێژە.',
          ex: 'I see a green tree.',
          rule: 'دوو E (ee) زۆربەی کات دەنگی /iː/ دەدات.',
          examples: ['One egg.', 'A red pen.', 'Green leaves.'],
          mistake: 'تێکەڵکردنی pen لەگەڵ pin.'
        }
      ],
      drills: [
        { spell: 'B-O-O-K', meaning: 'کتێب', slow: 'book' },
        { spell: 'C-A-T', meaning: 'پشیلە', slow: 'cat' },
        { spell: 'E-G-G', meaning: 'هێلکە', slow: 'egg' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'کام پیت وشەی "c_ke" دەکات بە کێک بە دەنگی درێژ؟', answer: 'a', hint: 'Magic E' }
      ],
      quiz: { q: 'لە وشەی "city" پیتی C چ دەنگێک دەدات؟', opts: ['/s/', '/k/', '/tʃ/'], ans: 0 }
    }),

    makeLesson({
      id: 'a0-l02-f-j',
      order: 2,
      unlockAfter: 'a0-l01-a-e',
      title: 'A0 • هەنگاوی ٢: پیتەکانی F, G, H, I, J',
      subtitle: 'فێربوونی هەناسەی F و H و دەنگی J',
      minutes: 8,
      topics: [
        {
          t: 'F — Teeth & Lip /f/',
          en: 'F — fish, fan, fast, leaf, coffee',
          ipa: '/fɪʃ, fæn, fæst, liːf, ˈkɒf.i/',
          ku: 'ددانەکانی سەرەوە لەسەر لێوی خوارەوە.',
          ex: 'Turn on the small fan.',
          rule: 'لە کۆتایی وشەدا هەوا بەردەوامە.',
          examples: ['Fresh fish.', 'Run fast.', 'Hot coffee.'],
          mistake: 'تێکەڵکردنی F لەگەڵ P.'
        },
        {
          t: 'G — /ɡ/ vs /dʒ/',
          en: 'G — goat, game, girl | giant, gem, gym',
          ipa: '/ɡoʊt, ɡeɪm, ɡɜːrl | ˈdʒaɪ.ənt, dʒɛm, dʒɪm/',
          ku: 'لە زۆر وشەدا /ɡ/ـە، بەڵام پێش هەندێک e/i/y دەبێتە /dʒ/.',
          ex: 'The girl plays a board game.',
          rule: 'لە ناو -ingدا زۆر جار دەنگی لووتکی هەیە.',
          examples: ['A smart girl.', 'New game.', 'Go to the gym.'],
          mistake: 'خوێندنەوەی G لە کۆتاییدا بە شێوەی زبر.'
        },
        {
          t: 'H — Clean Breath /h/',
          en: 'H — hat, hand, home, hello, house',
          ipa: '/hæt, hænd, hoʊm, həˈloʊ, haʊs/',
          ku: 'هەناسەیەکی نەرم لە قوڕگەوە؛ بەڵام لە hour و honest بێدەنگە.',
          ex: 'Welcome home, my friend.',
          rule: 'Silent H: an hour, an honest man.',
          examples: ['Wash your hands.', 'Big house.', 'Say hello.'],
          mistake: 'لەبیرکردنی H لە سەرەتای hello.'
        },
        {
          t: 'I — Short /ɪ/ vs Long /aɪ/',
          en: 'I — sit, milk, pin | time, bike, fine',
          ipa: '/sɪt, mɪlk, pɪn | taɪm, baɪk, faɪn/',
          ku: 'لە sit کورتە؛ لە time درێژ و دوو دەنگییە.',
          ex: 'I am fine, thank you.',
          rule: 'ناوی کەسی "I" هەمیشە بە پیتی گەورە دەنووسرێت.',
          examples: ['Drink milk.', 'Ride a bike.', 'Good time.'],
          mistake: 'نووسینی i بە بچووکی وەک بکەر.'
        },
        {
          t: 'J — /dʒ/',
          en: 'J — jam, job, juice, jump, jacket',
          ipa: '/dʒæm, dʒɒb, dʒuːs, dʒʌmp, ˈdʒæk.ɪt/',
          ku: 'دەنگێکی ڕوون و هاوشێوەی جـی کوردی.',
          ex: 'Drink orange juice in the morning.',
          rule: 'لە ئینگلیزیدا J هەمیشە وەک /dʒ/ دەخوێندرێتەوە.',
          examples: ['Sweet jam.', 'Great job.', 'Warm jacket.'],
          mistake: 'گۆڕینی J بۆ /ʒ/ (ژ).'
        }
      ],
      drills: [
        { spell: 'H-O-M-E', meaning: 'ماڵەوە', slow: 'home' },
        { spell: 'J-U-I-C-E', meaning: 'شەربەت', slow: 'juice' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'کام وشە H بێدەنگە؟ "an ___"', answer: 'hour', hint: 'کاتژمێر' }
      ],
      quiz: { q: 'بکەری "من" لە ئینگلیزیدا چۆن دەنووسرێت؟', opts: ['I', 'i', 'me only'], ans: 0 }
    }),

    makeLesson({
      id: 'a0-l03-k-o',
      order: 3,
      unlockAfter: 'a0-l02-f-j',
      title: 'A0 • هەنگاوی ٣: پیتەکانی K, L, M, N, O',
      subtitle: 'پیتە بێدەنگەکان (kn) و بزوێنی O',
      minutes: 8,
      topics: [
        {
          t: 'K & Silent KN',
          en: 'K — key, king, kite | know, knee, knife',
          ipa: '/kiː, kɪŋ, kaɪt | noʊ, niː, naɪf/',
          ku: 'لە سەرەتای knـدا K ناخوێندرێتەوە.',
          ex: 'I do not know the answer.',
          rule: 'Silent K لە پێش N.',
          examples: ['Find the key.', 'Fly a kite.', 'I know this.'],
          mistake: 'خوێندنەوەی /k/ لە know.'
        },
        {
          t: 'L — Clear & Dark L',
          en: 'L — lamp, lion, lemon, table, milk',
          ipa: '/læmp, ˈlaɪ.ən, ˈlɛm.ən, ˈteɪ.bəl, mɪlk/',
          ku: 'لە سەرەتادا ڕوونە؛ لە کۆتاییدا قوڵتر دەبێت.',
          ex: 'Put the lemon on the table.',
          rule: 'لە talk و walkدا L بێدەنگە.',
          examples: ['Bright lamp.', 'Fresh lemon.', 'Small table.'],
          mistake: 'خوێندنەوەی L لە walk.'
        },
        {
          t: 'M & N — Nasal Sounds',
          en: 'M — moon, map, milk | N — nose, name, night',
          ipa: '/muːn, mæp, mɪlk | noʊz, neɪm, naɪt/',
          ku: 'هەوا لە لووتەوە دێتە دەرەوە.',
          ex: 'Look at the moon tonight.',
          rule: 'پێش p/b/m زۆر جار m دێت نەک n.',
          examples: ['Open the map.', 'Good night.', 'My name.'],
          mistake: 'تێکەڵکردنی M و N لە کۆتایی وشەدا.'
        },
        {
          t: 'O — Short & Long',
          en: 'O — hot, box, pot | go, home, open',
          ipa: '/hɒt, bɒks, pɒt | ɡoʊ, hoʊm, ˈoʊ.pən/',
          ku: 'جیاوازیی کورتی و درێژی لە دەربڕیندا.',
          ex: 'Please open the box.',
          rule: 'لە کۆتایی بڕگەی کراوەدا زۆر جار /oʊ/ دەبێت.',
          examples: ['Very hot tea.', 'Let us go.', 'Stay home.'],
          mistake: 'کورتکردنەوەی go وەک /ɡɒ/.'
        }
      ],
      drills: [
        { spell: 'K-N-O-W', meaning: 'زانین', slow: 'know' },
        { spell: 'O-P-E-N', meaning: 'کردنەوە', slow: 'open' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'پیتی بێدەنگ لە "___now" چییە؟', answer: 'k', hint: 'Silent K' }
      ],
      quiz: { q: 'لە وشەی "walk" پیتی L چۆنە؟', opts: ['بێدەنگە', 'زۆر بەهێز دەخوێندرێتەوە', 'دەبێتە /r/'], ans: 0 }
    }),

    makeLesson({
      id: 'a0-l04-p-t',
      order: 4,
      unlockAfter: 'a0-l03-k-o',
      title: 'A0 • هەنگاوی ٤: پیتەکانی P, Q, R, S, T',
      subtitle: 'هەناسەی P، یاسای Q، و ڕیتمی S و T',
      minutes: 8,
      topics: [
        {
          t: 'P, Q, R, S, T Core',
          en: 'pen, queen, rain, sun, table',
          ipa: '/pɛn, kwiːn, reɪn, sʌn, ˈteɪ.bəl/',
          ku: 'پێنج پیتی زۆر بەکارهاتوو لە ڕستەسازی سەرەتاییدا.',
          ex: 'The queen sits at the table.',
          rule: 'S لە نێوان دوو بزوێندا زۆر جار دەبێتە /z/ (easy, rose).',
          examples: ['Blue pen.', 'Sunny day.', 'Rain stops.'],
          mistake: 'بێدەنگکردنی T لە کۆتایی وشەدا بەبێ کات.'
        }
      ],
      drills: [{ spell: 'Q-U-E-E-N', meaning: 'شاژن', slow: 'queen' }],
      puzzles: [{ type: 'fill-blank', prompt: 'وشەی "easy" دەنگی Sـەکەی چییە؟', answer: 'z', hint: '/ˈiː.zi/' }],
      quiz: { q: 'لە وشەی "easy" پیتی S چۆن دەخوێندرێتەوە؟', opts: ['/z/', '/ʃ/', '/θ/'], ans: 0 }
    }),

    makeLesson({
      id: 'a0-l05-u-z-numbers',
      order: 5,
      unlockAfter: 'a0-l04-p-t',
      title: 'A0 • هەنگاوی ٥: پیتەکانی U–Z + ژمارەکان (0–100)',
      subtitle: 'تەواوکردنی ئەلفوبێ و یەکەم ژمارەکان بە ڕستە',
      minutes: 9,
      topics: [
        {
          t: 'U–Z & Numbers 0–20',
          en: 'umbrella, van, water, zero, one, two, three, ten, twenty',
          ipa: '/ʌmˈbrɛl.ə, væn, ˈwɔː.tər, ˈzɪə.roʊ, wʌn, tuː, θriː, tɛn, ˈtwɛn.ti/',
          ku: 'بەستنەوەی کۆتایی ئەلفوبێ بە ژمارە بنەڕەتییەکانەوە.',
          ex: 'I have three bottles of water.',
          rule: 'لەگەڵ ژمارەی سەروو 1 ناو کۆ دەبێت.',
          examples: ['One umbrella.', 'Five van seats.', 'Twenty lessons.'],
          mistake: 'تێکەڵکردنی 13 (thirteen) و 30 (thirty).'
        }
      ],
      drills: [{ spell: 'T-W-E-N-T-Y', meaning: 'بیست', slow: 'twenty' }],
      puzzles: [{ type: 'fill-blank', prompt: 'ژمارەی 15 بە ئینگلیزی: ___', answer: 'fifteen', hint: 'پانزە' }],
      quiz: { q: 'کام ژمارە دروستە بۆ 15؟', opts: ['fifteen', 'fifty', 'fiveteen'], ans: 0 }
    })
  ];

  var target = global.ZANVO_A0_BATCHES || [];
  var seen = {};
  target.forEach(function (item) {
    if (item && item.id) seen[item.id] = true;
  });

  A0_ULTRA_BATCHES.forEach(function (lesson) {
    if (!seen[lesson.id]) {
      target.push(lesson);
      seen[lesson.id] = true;
    }
  });

  // Sort strictly by order so sequential lock works deterministically
  target.sort(function (a, b) {
    return (a.order || 999) - (b.order || 999);
  });

  global.ZANVO_A0_BATCHES = target;
})(window);
