'use strict';
/* ============================================================================
 * Zanvo Final Engine — v1.2.0
 * Single self-contained IIFE · Zero deps · RTL ckb · LTR en/ipa · 100dvh
 * State namespaced under `zanvo_final_v1` (existing keys untouched)
 * Brand strictly "Zanvo" · Logo ./assets/zanvo-logo.png with SVG fallback
 *
 * v1.2.0 changelog:
 *  (1) Typography: Vazirmatn (./assets/Vazirmatn.ttf, OFL, font-display:swap)
 *      for RTL Kurdish via unicode-range; Inter/system-ui/-apple-system for
 *      English, IPA, and Latin digits with font-variant-numeric: tabular-nums.
 *      Old 'Segoe UI' / 'monospace' stacks removed.
 *  (2) Logo: ./assets/zanvo-logo.png now renders inside #zanvo-final-root
 *      header, profile/about, AND #settings-modal header — same class, same
 *      path, no stale overlay hiding it. SVG fallback only on onerror.
 *  (3) Preserved: zanvo_final_v1 storage, no old keys deleted, RTL ckb UI,
 *      100dvh, 13 A1 English units (A2–C2 locked as "چاوەڕوان"), 3-mode theme
 *      (system/light/dark), Error Vault → SRS, Activity Log inside
 *      #settings-modal, splash preservation (#zanvo-splash-overlay untouched).
 * ========================================================================== */
(function () {

  /* ---------- CONSTANTS ---------- */
  const VERSION      = '1.2.0';
  const MOUNT_ID     = 'zanvo-final-root';
  const SPLASH_ID    = 'zanvo-splash-overlay';
  const STYLE_ID     = 'zanvo-final-style';
  const SETTINGS_ID  = 'settings-modal';
  const TOAST_ID     = 'zanvo-toast';
  const NS           = 'zanvo_final_v1';
  const LOGO         = './assets/zanvo-logo.png';
  const FONT_RTL     = './assets/Vazirmatn.ttf';
  const MANIFEST     = './manifest.webmanifest';
  const MAX_LOG      = 200;

  /* ---------- UTILS ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function haptic(p) {
    try { if (navigator && navigator.vibrate) navigator.vibrate(p); } catch (e) {}
  }

  /* ---------- CONTENT HELPERS ---------- */
  /* I(en, ku, ipa, note, ex, exKu)
   *   en    = English target (what we teach)
   *   ku    = Kurdish translation
   *   ipa   = English IPA of en
   *   note  = Kurdish explanation (RTL)
   *   ex    = English example sentence
   *   exKu  = Kurdish translation of the example */
  function I(en, ku, ipa, note, ex, exKu) {
    return {
      en: en, ku: ku,
      ipa: ipa || '',
      note: note || '',
      ex: ex || '',
      exKu: exKu || ''
    };
  }
  /* P(a, b, ipaA, ipaB, note) — English minimal pair */
  function P(a, b, ipaA, ipaB, note) {
    return { a: a, b: b, ipaA: ipaA, ipaB: ipaB, note: note || '' };
  }

  /* ---------- A1 ENGLISH CURRICULUM (13 UNITS) ---------- */
  const UNITS = [
    {
      id: 'u1', order: 1, titleKu: 'سڵاوکردن', titleEn: 'Greetings', icon: '👋',
      items: [
        I('Hello', 'سڵاو', 'həˈloʊ', 'دەنگی /h/ وەک h لە "hat"، /oʊ/ وەک o لە "go".', 'Hello, how are you?', 'سڵاو، چۆنی؟'),
        I('Welcome', 'بەخێربێی', 'ˈwelkəm', 'وشە بە /w/ دەست پێدەکات و بە /m/ کۆتایی دێت.', 'Welcome to my house.', 'بەخێربێی بۆ ماڵی من.'),
        I('Thank you', 'سوپاس', 'θæŋk juː', '/θ/ دەنگی "th"ە وەک لە "think" — زمانی لە نێوان ددانەکان.', 'Thank you for your help.', 'سوپاس بۆ یارمەتییەکەت.'),
        I('Yes', 'بەڵێ', 'jɛs', '/j/ وەک y لە "yes". بزوێنی /ɛ/ کورت.', 'Yes, I know.', 'بەڵێ، من دەزانم.'),
        I('No', 'نەخێر', 'noʊ', '/noʊ/ — بزوێنی درێژ.', 'No, thank you.', 'نەخێر، سوپاس.')
      ],
      pairs: [
        P('she', 'see', 'ʃiː', 'siː', 'جیاوازی: /ʃ/ وەک "sh" لە "shoe"، /s/ وەک "s" لە "sun".'),
        P('think', 'sink', 'θɪŋk', 'sɪŋk', 'جیاوازی: /θ/ وەک "th" لە "think"، /s/ وەک "s" لە "sun".')
      ]
    },
    {
      id: 'u2', order: 2, titleKu: 'ڕۆتینی ڕۆژانە', titleEn: 'Daily Routine', icon: '⏰',
      items: [
        I('I wake up', 'هەڵدەستم', 'aɪ weɪk ʌp', 'وشەی "wake" /weɪk/ — دایفتۆنگ.', 'I wake up every morning.', 'هەموو بەیانییەک هەڵدەستم.'),
        I('I eat', 'دەخۆم', 'aɪ iːt', '/iː/ درێژ وەک "ee" لە "see".', 'I eat bread.', 'نان دەخۆم.'),
        I('I go', 'دەچم', 'aɪ ɡoʊ', '/ɡ/ وەک g لە "go". /oʊ/ وەک o لە "no".', 'I go to school.', 'بۆ قوتابخانە دەچم.'),
        I('I return', 'دەگەڕێمەوە', 'aɪ rɪˈtɜːrn', 'دوو بڕگە: ri-TURN. جەخت لە بڕگەی دووەم.', 'In the evening I return home.', 'شەو دەگەڕێمەوە ماڵ.'),
        I('I sleep', 'دەخەوم', 'aɪ sliːp', '/sliːp/ — /s/ + /l/ + /iː/ + /p/.', 'I sleep at 10 o\'clock.', 'کاتژمێر ١٠ دەخەوم.')
      ],
      story: {
        titleEn: 'My Day', titleKu: 'ڕۆژی من',
        lines: [
          I('In the morning I wake up and eat bread.', 'بەیانی هەڵدەستم و نان دەخۆم.'),
          I('I go to school.', 'بۆ قوتابخانە دەچم.'),
          I('In the evening I return home and sleep.', 'شەو دەگەڕێمەوە ماڵ و دەخەوم.')
        ],
        vocab: {
          'wake up': ['هەڵدەستم', 'weɪk ʌp'],
          'eat bread': ['نان دەخۆم', 'iːt brɛd'],
          'school': ['قوتابخانە', 'skuːl'],
          'return': ['دەگەڕێمەوە', 'rɪˈtɜːrn'],
          'home': ['ماڵ', 'hoʊm'],
          'sleep': ['دەخەوم', 'sliːp']
        }
      }
    },
    {
      id: 'u3', order: 3, titleKu: 'بازاڕکردن', titleEn: 'Shopping', icon: '🛒',
      items: [
        I('How much?', 'چەندە؟', 'haʊ mʌtʃ', '/haʊ/ وەک "how"، /mʌtʃ/ وەک "much" (ch توند).', 'How much is this?', 'ئەمە چەندە؟'),
        I('Dinar', 'دینار', 'dɪˈnɑːr', 'دوو بڕگە: di-NAR.', 'It is 10 dinars.', 'دە دینارە.'),
        I('Market', 'بازاڕ', 'ˈmɑːrkɪt', 'دوو بڕگە: MAR-ket.', 'The market is open.', 'بازاڕ کراوەیە.'),
        I('Buy', 'بکڕە', 'baɪ', 'دایفتۆنگ /aɪ/ وەک "I".', 'Buy this one.', 'ئەمە بکڕە.'),
        I('Selling', 'فرۆشتن', 'ˈselɪŋ', '/ŋ/ دەنگێکی لوتکەیە وەک لە "sing".', 'Selling is easy.', 'فرۆشتن ئاسانە.')
      ]
    },
    {
      id: 'u4', order: 4, titleKu: 'گواستنەوە', titleEn: 'Transport', icon: '🚌',
      items: [
        I('Car', 'ئۆتۆمبێل', 'kɑːr', '/kɑːr/ — /k/ نەرم، /ɑːr/ درێژ.', 'There is a car.', 'ئۆتۆمبێلێک هەیە.'),
        I('Bus', 'پاس', 'bʌs', '/ʌ/ وەک u لە "cup".', 'The bus is coming.', 'پاس دێت.'),
        I('Train', 'شەمەندەفەر', 'treɪn', '/treɪn/ — /tr/ + /eɪ/ + /n/.', 'The train is fast.', 'شەمەندەفەر خێرایە.'),
        I('Where', 'کوێ', 'wɛr', '/wɛr/ — وەک "wear".', 'Where are you going?', 'کوێ دەچیت؟'),
        I('To', 'بۆ', 'tuː', '/tuː/ — بزوێنی درێژ.', 'I go to the city.', 'بۆ شار دەچم.')
      ]
    },
    {
      id: 'u5', order: 5, titleKu: 'ماڵ', titleEn: 'Housing', icon: '🏠',
      items: [
        I('House', 'ماڵ', 'haʊs', '/haʊs/ — دایفتۆنگ /aʊ/ وەک "how".', 'My house is big.', 'ماڵی من گەورەیە.'),
        I('Room', 'ژوور', 'ruːm', '/ruːm/ — /r/ + /uː/ + /m/.', 'There is a room.', 'ژوورێک هەیە.'),
        I('Door', 'دەرگا', 'dɔːr', '/dɔːr/ — بزوێنی درێژ.', 'The door is open.', 'دەرگا کراوەیە.'),
        I('Window', 'پەنجەرە', 'ˈwɪndoʊ', 'دوو بڕگە: WIN-dow.', 'The window is big.', 'پەنجەرە گەورەیە.'),
        I('Table', 'مێز', 'ˈteɪbəl', 'دوو بڕگە: TA-ble.', 'The table is in the room.', 'مێز لە ژوورە.')
      ]
    },
    {
      id: 'u6', order: 6, titleKu: 'خواردن و داواکردن', titleEn: 'Food & Ordering', icon: '🍽️',
      items: [
        I('Bread', 'نان', 'brɛd', '/brɛd/ — /br/ + /ɛ/ + /d/.', 'I want bread.', 'نان دەوێت.'),
        I('Water', 'ئاو', 'ˈwɔːtər', 'دوو بڕگە: WA-ter.', 'I want water.', 'ئاو دەوێت.'),
        I('Tea', 'چا', 'tiː', '/tiː/ — بزوێنی درێژ.', 'I drink tea.', 'چا دەخۆمەوە.'),
        I('I want', 'دەوێت', 'aɪ wɑːnt', '/wɑːnt/ — /w/ + /ɑː/ + /nt/.', 'I want bread.', 'نان دەوێت.'),
        I('Food', 'خواردن', 'fuːd', '/fuːd/ — /f/ + /uː/ + /d/.', 'The food is delicious.', 'خواردن خۆشە.')
      ],
      story: {
        titleEn: 'At the Restaurant', titleKu: 'لە چێشتخانە',
        lines: [
          I('Hello, I want bread and water.', 'سڵاو، من نان و ئاو دەوێت.'),
          I('I drink tea.', 'چا دەخۆمەوە.'),
          I('The food is delicious.', 'خواردن خۆشە.')
        ],
        vocab: {
          'bread': ['نان', 'brɛd'],
          'water': ['ئاو', 'ˈwɔːtər'],
          'tea': ['چا', 'tiː'],
          'want': ['دەوێت', 'wɑːnt'],
          'food': ['خواردن', 'fuːd'],
          'delicious': ['خۆش', 'dɪˈlɪʃəs']
        }
      }
    },
    {
      id: 'u7', order: 7, titleKu: 'تەندروستی', titleEn: 'Health', icon: '🩺',
      items: [
        I('My head hurts', 'سەرێشم دەئێشێت', 'maɪ hɛd hɜːrts', '/hɜːrts/ — /h/ + /ɜːr/ + /ts/.', 'My head hurts.', 'سەرێشم دەئێشێت.'),
        I('Doctor', 'پزیشک', 'ˈdɑːktər', 'دوو بڕگە: DOC-tor.', 'The doctor is coming.', 'پزیشک دێت.'),
        I('Medicine', 'دەرمان', 'ˈmɛdɪsɪn', 'سێ بڕگە: ME-di-cine.', 'Take the medicine.', 'دەرمان بخۆ.'),
        I('Sick', 'نەخۆش', 'sɪk', '/sɪk/ — بزوێنی کورت.', 'I am sick.', 'من نەخۆشم.'),
        I('Good', 'باش', 'ɡʊd', '/ɡ/ وەک g لە "go".', 'I am better now.', 'ئێستا باشترم.')
      ],
      pairs: [
        P('sit', 'seat', 'sɪt', 'siːt', 'جیاوازی: /ɪ/ کورت، /iː/ درێژ.'),
        P('bad', 'bed', 'bæd', 'bɛd', 'جیاوازی: /æ/ کردنەوەی زیاتر، /ɛ/ کەمتر.')
      ]
    },
    {
      id: 'u8', order: 8, titleKu: 'بانگهێشت', titleEn: 'Invitations', icon: '🎉',
      items: [
        I('Come', 'وەرە', 'kʌm', '/kʌm/ — /ʌ/ وەک u لە "cup".', 'Come to my house.', 'وەرە بۆ ماڵم.'),
        I('Evening', 'ئێوارە', 'ˈiːvnɪŋ', 'دوو بڕگە: EVE-ning.', 'I come in the evening.', 'ئێوارە دێم.'),
        I('Party', 'ئاهەنگ', 'ˈpɑːrti', 'دوو بڕگە: PAR-ty.', 'There is a party.', 'ئاهەنگێک هەیە.'),
        I('Together', 'پێکەوە', 'təˈɡɛðər', 'سێ بڕگە: to-GE-ther. /ð/ وەک "th" لە "this".', 'We go together.', 'پێکەوە دەچین.'),
        I('Welcome', 'بەخێر بێی', 'ˈwelkəm', 'وشەی فەرمی بۆ پێشوازی.', 'Welcome to the party.', 'بەخێر بێی بۆ ئاهەنگ.')
      ],
      story: {
        titleEn: 'An Invitation', titleKu: 'بانگهێشت',
        lines: [
          I('Come to the party.', 'وەرە بۆ ئاهەنگ.'),
          I('In the evening we go together.', 'ئێوارە پێکەوە دەچین.'),
          I('Welcome!', 'بەخێر بێی!')
        ],
        vocab: {
          'come': ['وەرە', 'kʌm'],
          'party': ['ئاهەنگ', 'ˈpɑːrti'],
          'evening': ['ئێوارە', 'ˈiːvnɪŋ'],
          'together': ['پێکەوە', 'təˈɡɛðər'],
          'welcome': ['بەخێر بێی', 'ˈwelkəm']
        }
      }
    },
    {
      id: 'u9', order: 9, titleKu: 'ڕووداوەکانی ڕابردوو', titleEn: 'Past Events', icon: '📅',
      items: [
        I('I went', 'ڕۆیشتم', 'aɪ wɛnt', '/wɛnt/ — /w/ + /ɛ/ + /nt/.', 'Yesterday I went.', 'دوێنێ ڕۆیشتم.'),
        I('I saw', 'بینیم', 'aɪ sɔː', '/sɔː/ — بزوێنی درێژ.', 'I saw him.', 'من ئەوم بینی.'),
        I('Yesterday', 'دوێنێ', 'ˈjɛstərdeɪ', 'سێ بڕگە: YES-ter-day.', 'He came yesterday.', 'دوێنێ هات.'),
        I('Came', 'هات', 'keɪm', '/keɪm/ — دایفتۆنگ /eɪ/.', 'He came.', 'ئەو هات.'),
        I('Went', 'چوو', 'wɛnt', '/wɛnt/ — فۆڕمی ڕابردووی "go".', 'He went.', 'ئەو چوو.')
      ],
      story: {
        titleEn: 'Yesterday', titleKu: 'دوێنێ',
        lines: [
          I('Yesterday I went to the market.', 'دوێنێ من ڕۆیشتم بۆ بازاڕ.'),
          I('He came and I saw him.', 'ئەو هات و من بینیم.'),
          I('Later he went.', 'دواتر ئەو چوو.')
        ],
        vocab: {
          'yesterday': ['دوێنێ', 'ˈjɛstərdeɪ'],
          'went': ['ڕۆیشتم / چوو', 'wɛnt'],
          'market': ['بازاڕ', 'ˈmɑːrkɪt'],
          'came': ['هات', 'keɪm'],
          'saw': ['بینیم', 'sɔː']
        }
      }
    },
    {
      id: 'u10', order: 10, titleKu: 'پلانی داهاتوو', titleEn: 'Future Plans', icon: '🚀',
      items: [
        I('Tomorrow', 'سبەینێ', 'təˈmɑːroʊ', 'سێ بڕگە: to-MOR-row.', 'Tomorrow I come.', 'سبەینێ دێم.'),
        I('I come', 'دێم', 'aɪ kʌm', '/kʌm/ — بزوێنی کورت.', 'Tomorrow I come.', 'سبەینێ دێم.'),
        I('I will go', 'دەچم', 'aɪ wɪl ɡoʊ', '"will" بۆ داهاتوو.', 'Tomorrow I will go.', 'سبەینێ دەچم.'),
        I('Plan', 'پلان', 'plæn', '/plæn/ — /pl/ + /æ/ + /n/.', 'I have a plan.', 'پلانێکم هەیە.'),
        I('Future', 'داهاتوو', 'ˈfjuːtʃər', 'دوو بڕگە: FU-ture.', 'The future is good.', 'داهاتوو باشە.')
      ],
      story: {
        titleEn: 'Tomorrow\'s Plan', titleKu: 'پلانی سبەینێ',
        lines: [
          I('Tomorrow I will go to the city.', 'سبەینێ دەچم بۆ شار.'),
          I('I have a plan.', 'پلانێکم هەیە.'),
          I('The future is good.', 'داهاتوو باشە.')
        ],
        vocab: {
          'tomorrow': ['سبەینێ', 'təˈmɑːroʊ'],
          'will go': ['دەچم', 'wɪl ɡoʊ'],
          'city': ['شار', 'ˈsɪti'],
          'plan': ['پلان', 'plæn'],
          'future': ['داهاتوو', 'ˈfjuːtʃər']
        }
      }
    },
    {
      id: 'u11', order: 11, titleKu: 'بەراوردکردن', titleEn: 'Comparisons', icon: '⚖️',
      items: [
        I('Bigger', 'گەورەتر', 'ˈbɪɡər', 'زیادەی "-er" بۆ بەراورد.', 'This is bigger.', 'ئەمە گەورەترە.'),
        I('Smaller', 'بچووکتر', 'ˈsmɔːlər', 'وشە بە /sm/ دەست پێدەکات.', 'That is smaller.', 'ئەو بچووکترە.'),
        I('Better', 'باشتر', 'ˈbɛtər', 'شێوەی تایبەتی "good".', 'This is better.', 'ئەمە باشترە.'),
        I('Faster', 'خێراتر', 'ˈfæstər', '/fæst/ — بزوێنی /æ/.', 'The car is faster.', 'ئۆتۆمبێل خێراترە.'),
        I('Like / As', 'وەک', 'laɪk / æz', 'هەردووک بۆ بەراورد.', 'Like you.', 'وەک تۆ.')
      ],
      pairs: [
        P('big', 'pig', 'bɪɡ', 'pɪɡ', 'جیاوازی: /b/ دەنگی نەرم، /p/ دەنگی توند.'),
        P('they', 'day', 'ðeɪ', 'deɪ', 'جیاوازی: /ð/ وەک "th" لە "this"، /d/ وەک "d" لە "dog".')
      ]
    },
    {
      id: 'u12', order: 12, titleKu: 'داواکاری و خوێندن', titleEn: 'Requests & Study', icon: '📚',
      items: [
        I('Please', 'تکایە', 'pliːz', '/pliːz/ — بزوێنی درێژ + /z/.', 'Please help me.', 'تکایە یارمەتیم بدە.'),
        I('Help', 'یارمەتی', 'hɛlp', '/hɛlp/ — /h/ + /ɛ/ + /lp/.', 'I need help.', 'یارمەتی دەوێت.'),
        I('Learning', 'فێربوون', 'ˈlɜːrnɪŋ', 'دوو بڕگە: LEARN-ing.', 'Learning is good.', 'فێربوون باشە.'),
        I('Book', 'کتێب', 'bʊk', '/bʊk/ — بزوێنی کورت.', 'I read a book.', 'کتێب دەخوێنمەوە.'),
        I('Question', 'پرسیار', 'ˈkwɛstʃən', 'دوو بڕگە: QUES-tion. /kw/ وەک "quick".', 'I have a question.', 'پرسیارێکم هەیە.')
      ]
    },
    {
      id: 'u13', order: 13, titleKu: 'پێداچوونەوە', titleEn: 'Review', icon: '🔄',
      items: [
        I('Hello', 'سڵاو', 'həˈloʊ', 'پێداچوونەوە.', 'Hello, how are you?', 'سڵاو، چۆنی؟'),
        I('Thank you', 'سوپاس', 'θæŋk juː', 'پێداچوونەوە.', 'Thank you for everything.', 'سوپاس بۆ هەموو شتێک.'),
        I('I go', 'دەچم', 'aɪ ɡoʊ', 'پێداچوونەوە.', 'I go to the market.', 'بازاڕ دەچم.'),
        I('Good', 'باش', 'ɡʊd', 'پێداچوونەوە.', 'I am fine.', 'من باشم.'),
        I('Yes', 'بەڵێ', 'jɛs', 'پێداچوونەوە.', 'Yes, I can.', 'بەڵێ، دەتوانم.')
      ]
    }
  ];

  const UNIT_BY_ORDER = {};
  UNITS.forEach(function (u) { UNIT_BY_ORDER[u.order] = u; });
  const UNIT_BY_ID = {};
  UNITS.forEach(function (u) { UNIT_BY_ID[u.id] = u; });

  const LOCKED_LEVELS = [
    { id: 'a2', title: 'A2', icon: '🔒', note: 'چاوەڕوان' },
    { id: 'b1', title: 'B1', icon: '🔒', note: 'چاوەڕوان' },
    { id: 'b2', title: 'B2', icon: '🔒', note: 'چاوەڕوان' },
    { id: 'c1', title: 'C1', icon: '🔒', note: 'چاوەڕوان' },
    { id: 'c2', title: 'C2', icon: '🔒', note: 'چاوەڕوان' }
  ];

  /* ---------- STORAGE ---------- */
  function loadNS() {
    try {
      const raw = localStorage.getItem(NS);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function saveNS(obj) {
    try { localStorage.setItem(NS, JSON.stringify(obj)); return true; }
    catch (e) { return false; }
  }

  /* ---------- STATE ---------- */
  const state = {
    view: 'path',
    theme: 'system',
    xp: 0,
    attempts: 0,
    correct: 0,
    completed: {},
    errorVault: [],
    srsIdx: 0,
    activeUnitId: null,
    activeTab: 'learn',
    drawerOpen: false,
    shadowIdx: 0,
    shadowLoop: false,
    activityLog: [],
    stats: { streak: 0 }
  };

  function loadState() {
    const s = loadNS();
    state.xp = Number(s.xp) || 0;
    state.attempts = Number(s.attempts) || 0;
    state.correct = Number(s.correct) || 0;
    state.completed = (s.completed && typeof s.completed === 'object') ? s.completed : {};
    state.errorVault = Array.isArray(s.errorVault) ? s.errorVault : [];
    state.activityLog = Array.isArray(s.activityLog) ? s.activityLog : [];
    state.theme = (s.theme === 'light' || s.theme === 'dark' || s.theme === 'system') ? s.theme : 'system';
    state.stats = (s.stats && typeof s.stats === 'object') ? s.stats : { streak: 0 };
    state.view = 'path';
    state.activeUnitId = null;
    state.drawerOpen = false;
    state.srsIdx = 0;
    state.shadowIdx = 0;
    state.shadowLoop = false;
  }
  function saveState() {
    saveNS({
      xp: state.xp,
      attempts: state.attempts,
      correct: state.correct,
      completed: state.completed,
      errorVault: state.errorVault,
      theme: state.theme,
      activityLog: state.activityLog.slice(-MAX_LOG),
      stats: state.stats
    });
  }

  /* ---------- ACTIVITY LOG ---------- */
  function log(tag, msg) {
    state.activityLog.push({ at: Date.now(), tag: String(tag), msg: String(msg) });
    if (state.activityLog.length > MAX_LOG) state.activityLog.shift();
    saveState();
  }

  /* ---------- THEME ---------- */
  const mql = (typeof window.matchMedia === 'function')
    ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function effectiveTheme() {
    if (state.theme === 'light') return 'light';
    if (state.theme === 'dark') return 'dark';
    return (mql && mql.matches) ? 'dark' : 'light';
  }
  function applyTheme() {
    const root = document.getElementById(MOUNT_ID);
    if (!root) return;
    root.setAttribute('data-theme', effectiveTheme());
    root.setAttribute('data-theme-mode', state.theme);
    const modal = document.getElementById(SETTINGS_ID);
    if (modal) modal.setAttribute('data-theme', effectiveTheme());
  }
  function setTheme(mode) {
    if (mode !== 'system' && mode !== 'light' && mode !== 'dark') return;
    state.theme = mode;
    saveState();
    applyTheme();
    log('theme', mode);
    renderThemeButtons();
  }
  if (mql) {
    if (mql.addEventListener) mql.addEventListener('change', function () {
      if (state.theme === 'system') applyTheme();
    });
    else if (mql.addListener) mql.addListener(function () {
      if (state.theme === 'system') applyTheme();
    });
  }

  /* ---------- TTS ---------- */
  const tts = {
    queue: [], busy: false,
    speak: function (text, lang, rate) {
      if (typeof window.speechSynthesis === 'undefined') return;
      this.queue.push({ text: String(text), lang: lang || 'en', rate: rate || 1 });
      this._drain();
    },
    _drain: function () {
      const self = this;
      if (this.busy || this.queue.length === 0) return;
      this.busy = true;
      const job = this.queue.shift();
      try {
        const u = new SpeechSynthesisUtterance(job.text);
        u.lang = (job.lang === 'ku') ? 'ar-SA' : 'en-US';
        u.rate = clamp(job.rate, 0.5, 1.5);
        u.onend = function () { self.busy = false; self._drain(); };
        u.onerror = function () { self.busy = false; self._drain(); };
        window.speechSynthesis.speak(u);
      } catch (e) {
        this.busy = false; this._drain();
      }
    },
    stop: function () {
      try { window.speechSynthesis.cancel(); } catch (e) {}
      this.queue = []; this.busy = false;
    }
  };

  /* ---------- TOAST ---------- */
  let toastTimer = null;
  function toast(msg, ms) {
    let t = document.getElementById(TOAST_ID);
    if (!t) {
      t = el('div', { id: TOAST_ID, class: 'z-toast' });
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
    }, ms || 2200);
  }

  /* ---------- CSS ---------- */
  const CSS = `
  /* ============ FONTS (v1.2.0) ============ */
  @font-face {
    font-family: 'Vazirmatn';
    src: url('${FONT_RTL}') format('truetype');
    font-weight: 100 900;
    font-style: normal;
    font-display: swap;
    unicode-range: U+0600-06FF, U+0700-074F, U+0750-077F, U+08A0-08FF,
                   U+FB50-FDFF, U+FE70-FEFF;
  }
  /* Vazirmatn is OFL-licensed. Latin/IPA/digits fall through to
     Inter → system-ui → -apple-system → sans-serif. */

  /* ============ TOKENS ============ */
  #${MOUNT_ID}, #${SETTINGS_ID}, #${TOAST_ID} {
    --bg:#ffffff; --surface:#f8fafc; --surface-2:#f1f5f9;
    --ink:#0f172a; --muted:#64748b; --border:#e2e8f0;
    --accent:#22c55e; --accent-ink:#ffffff;
    --danger:#ef4444; --warn:#f59e0b; --info:#3b82f6;
    --shadow:0 6px 20px rgba(15,23,42,.08);
    --radius:14px;
  }
  #${MOUNT_ID}[data-theme="dark"], #${SETTINGS_ID}[data-theme="dark"], #${TOAST_ID}[data-theme="dark"] {
    --bg:#000000; --surface:#141414; --surface-2:#1c1c1c;
    --ink:#f5f5f5; --muted:#a1a1aa; --border:#27272a;
    --accent:#22c55e; --shadow:0 6px 20px rgba(0,0,0,.5);
  }

  /* ============ BASE FONT STACK ============ */
  #${MOUNT_ID}, #${SETTINGS_ID}, #${TOAST_ID} {
    font-family: 'Vazirmatn', 'Inter', system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  /* Latin / IPA / digits → crisp geometric sans */
  #${MOUNT_ID} .z-item .en,
  #${MOUNT_ID} .z-item .ipa,
  #${MOUNT_ID} .z-item .ex .ex-en,
  #${MOUNT_ID} .z-opt.ltr,
  #${MOUNT_ID} .z-srs-card .back,
  #${MOUNT_ID} .z-srs-card .ipa,
  #${MOUNT_ID} .z-story-title,
  #${MOUNT_ID} .z-story-en,
  #${MOUNT_ID} .z-stat .val,
  #${SETTINGS_ID} .z-log-box {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
  }

  /* ============ ROOT SHELL ============ */
  #${MOUNT_ID} {
    position:fixed; inset:0; z-index:99999;
    background:var(--bg); color:var(--ink);
    direction:rtl; height:100dvh;
    display:flex; flex-direction:column; overflow:hidden;
    padding-top:env(safe-area-inset-top);
    padding-bottom:env(safe-area-inset-bottom);
    padding-left:env(safe-area-inset-left);
    padding-right:env(safe-area-inset-right);
    box-sizing:border-box;
  }
  #${MOUNT_ID} * { box-sizing:border-box; }

  /* ============ HEADER ============ */
  #${MOUNT_ID} .z-header {
    display:flex; align-items:center; gap:10px;
    padding:10px 14px; background:var(--surface);
    border-bottom:1px solid var(--border); flex-shrink:0;
    position:relative; z-index:2;
  }
  /* Logo container — always visible, flex-centered */
  .z-logo {
    width:36px; height:36px; display:flex; align-items:center;
    justify-content:center; flex-shrink:0;
    position:relative; overflow:hidden; border-radius:8px;
  }
  .z-logo img {
    width:100%; height:100%; object-fit:contain;
    display:block; border-radius:8px;
  }
  .z-logo .z-logo-fallback { width:100%; height:100%; display:none; }

  #${MOUNT_ID} .z-brand {
    font-weight:800; font-size:18px; letter-spacing:.2px; flex:1;
    color:var(--ink); line-height:1;
  }
  #${MOUNT_ID} .z-brand small {
    display:block; font-size:10px; font-weight:400;
    color:var(--muted); margin-top:2px;
  }
  #${MOUNT_ID} .z-icon-btn {
    width:36px; height:36px; border-radius:10px; background:var(--bg);
    border:1px solid var(--border); color:var(--ink); cursor:pointer;
    display:flex; align-items:center; justify-content:center; font-size:16px;
    padding:0;
  }
  #${MOUNT_ID} .z-icon-btn:active { transform:scale(.94); }

  /* ============ MAIN + VIEWS ============ */
  #${MOUNT_ID} .z-main {
    flex:1; overflow-y:auto; overflow-x:hidden;
    -webkit-overflow-scrolling:touch; position:relative;
    overscroll-behavior:contain;
  }
  #${MOUNT_ID} .z-view { display:none; padding:14px; max-width:680px; margin:0 auto; width:100%; }
  #${MOUNT_ID} .z-view.active { display:block; }

  /* ============ NAV ============ */
  #${MOUNT_ID} .z-nav {
    display:flex; background:var(--surface);
    border-top:1px solid var(--border); flex-shrink:0;
  }
  #${MOUNT_ID} .z-nav button {
    flex:1; background:transparent; border:none;
    color:var(--muted); padding:9px 2px; cursor:pointer;
    font-size:10px; font-family:inherit; font-weight:600;
    display:flex; flex-direction:column; align-items:center; gap:2px;
    border-top:2px solid transparent; padding-top:7px;
  }
  #${MOUNT_ID} .z-nav button.active { color:var(--accent); border-top-color:var(--accent); }
  #${MOUNT_ID} .z-nav button .ic { font-size:17px; line-height:1; }

  /* ============ SECTION HEADS ============ */
  #${MOUNT_ID} .z-section-head {
    display:flex; align-items:baseline; justify-content:space-between;
    margin:14px 0 8px;
  }
  #${MOUNT_ID} .z-section-head h2 { margin:0; font-size:17px; font-weight:800; }
  #${MOUNT_ID} .z-section-head .hint { font-size:11px; color:var(--muted); }

  /* ============ UNIT CARDS ============ */
  #${MOUNT_ID} .z-unit {
    display:flex; align-items:center; gap:12px;
    padding:12px 14px; margin-bottom:10px;
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); cursor:pointer;
    transition:transform .12s, box-shadow .12s;
    width:100%; text-align:right; font-family:inherit; color:var(--ink);
  }
  #${MOUNT_ID} .z-unit:active { transform:scale(.985); }
  #${MOUNT_ID} .z-unit.locked { opacity:.55; cursor:not-allowed; }
  #${MOUNT_ID} .z-unit.done { border-color:var(--accent); }
  #${MOUNT_ID} .z-unit .u-icon {
    width:44px; height:44px; border-radius:12px;
    background:var(--accent); color:#fff;
    display:flex; align-items:center; justify-content:center;
    font-size:20px; flex-shrink:0;
  }
  #${MOUNT_ID} .z-unit.locked .u-icon { background:var(--muted); }
  #${MOUNT_ID} .z-unit.done .u-icon { background:#16a34a; }
  #${MOUNT_ID} .z-unit .u-body { flex:1; min-width:0; }
  #${MOUNT_ID} .z-unit .u-title { font-weight:700; font-size:14px; direction:ltr; text-align:right; }
  #${MOUNT_ID} .z-unit .u-sub { font-size:11px; color:var(--muted); margin-top:2px; }
  #${MOUNT_ID} .z-unit .u-check { color:var(--accent); font-size:18px; flex-shrink:0; }

  /* ============ DRAWER ============ */
  #${MOUNT_ID} .z-drawer {
    position:fixed; left:0; right:0; bottom:0; top:auto;
    background:var(--bg);
    border-top-left-radius:20px; border-top-right-radius:20px;
    border-top:1px solid var(--border);
    box-shadow:0 -8px 30px rgba(0,0,0,.25);
    max-height:88dvh; display:flex; flex-direction:column;
    transform:translateY(110%); transition:transform .25s cubic-bezier(.2,.8,.2,1);
    z-index:100001;
    padding-bottom:env(safe-area-inset-bottom);
    direction:rtl;
  }
  #${MOUNT_ID} .z-drawer.open { transform:translateY(0); }
  #${MOUNT_ID} .z-drawer-backdrop {
    position:fixed; inset:0; background:rgba(0,0,0,.45);
    opacity:0; pointer-events:none; transition:opacity .2s;
    z-index:100000;
  }
  #${MOUNT_ID} .z-drawer-backdrop.open { opacity:1; pointer-events:auto; }
  #${MOUNT_ID} .z-drawer-head {
    display:flex; align-items:center; justify-content:space-between;
    padding:14px 16px; border-bottom:1px solid var(--border);
    flex-shrink:0; gap:10px;
  }
  #${MOUNT_ID} .z-drawer-head h3 { margin:0; font-size:16px; font-weight:800; direction:ltr; text-align:right; }
  #${MOUNT_ID} .z-drawer-head .sub { font-size:11px; color:var(--muted); margin-top:2px; }
  #${MOUNT_ID} .z-close {
    background:transparent; border:none; color:var(--muted);
    font-size:26px; line-height:1; cursor:pointer; padding:0 4px;
    width:32px; height:32px;
  }
  #${MOUNT_ID} .z-drawer-tabs {
    display:flex; border-bottom:1px solid var(--border);
    flex-shrink:0; overflow-x:auto;
  }
  #${MOUNT_ID} .z-drawer-tabs button {
    flex:1; min-width:70px; background:transparent; border:none;
    color:var(--muted); padding:10px 8px; cursor:pointer;
    font-family:inherit; font-size:13px; font-weight:600;
    border-bottom:2px solid transparent;
  }
  #${MOUNT_ID} .z-drawer-tabs button.active {
    color:var(--accent); border-bottom-color:var(--accent);
  }
  #${MOUNT_ID} .z-drawer-body {
    flex:1; overflow-y:auto; padding:14px;
    -webkit-overflow-scrolling:touch;
  }

  /* ============ ITEM CARD (English-first) ============ */
  #${MOUNT_ID} .z-item {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); padding:12px; margin-bottom:10px;
  }
  #${MOUNT_ID} .z-item .en {
    font-size:18px; font-weight:800; direction:ltr; text-align:left;
    color:var(--ink); letter-spacing:.1px;
  }
  #${MOUNT_ID} .z-item .ku {
    color:var(--muted); font-size:13px; direction:rtl; text-align:right;
    margin-top:3px;
  }
  #${MOUNT_ID} .z-item .ipa {
    color:#16a34a; font-size:12px; direction:ltr; text-align:left;
    margin-top:2px;
  }
  #${MOUNT_ID} .z-item .note {
    color:var(--muted); font-size:12px; margin-top:6px; line-height:1.7;
    direction:rtl; text-align:right;
  }
  #${MOUNT_ID} .z-item .ex {
    margin-top:8px; padding-top:8px; border-top:1px dashed var(--border);
    font-size:12px;
  }
  #${MOUNT_ID} .z-item .ex .ex-en {
    color:var(--ink); font-weight:600; direction:ltr; text-align:left;
  }
  #${MOUNT_ID} .z-item .ex .ex-ku {
    color:var(--muted); direction:rtl; text-align:right; margin-top:2px;
  }
  #${MOUNT_ID} .z-item .audio-row {
    display:flex; gap:6px; margin-top:8px;
  }

  /* ============ BUTTONS ============ */
  #${MOUNT_ID} .z-btn {
    background:var(--accent); color:var(--accent-ink);
    border:none; padding:9px 16px; border-radius:999px;
    cursor:pointer; font-family:inherit; font-size:13px; font-weight:700;
    transition:transform .1s;
  }
  #${MOUNT_ID} .z-btn:active { transform:scale(.96); }
  #${MOUNT_ID} .z-btn.small { padding:6px 12px; font-size:12px; }
  #${MOUNT_ID} .z-btn.secondary {
    background:var(--bg); color:var(--ink); border:1px solid var(--border);
  }
  #${MOUNT_ID} .z-btn.danger { background:var(--danger); color:#fff; }

  /* ============ OPTIONS ============ */
  #${MOUNT_ID} .z-opt {
    display:block; width:100%; text-align:right;
    padding:12px 14px; margin-bottom:8px;
    background:var(--surface); border:1px solid var(--border);
    border-radius:12px; cursor:pointer; font-family:inherit;
    font-size:14px; color:var(--ink); transition:all .12s;
  }
  #${MOUNT_ID} .z-opt:active { transform:scale(.98); }
  #${MOUNT_ID} .z-opt.ltr { direction:ltr; text-align:left; }
  #${MOUNT_ID} .z-opt.correct { background:#dcfce7; border-color:var(--accent); color:#166534; }
  #${MOUNT_ID} .z-opt.wrong { background:#fee2e2; border-color:var(--danger); color:#991b1b; }
  #${MOUNT_ID}[data-theme="dark"] .z-opt.correct { background:#052e16; color:#86efac; }
  #${MOUNT_ID}[data-theme="dark"] .z-opt.wrong { background:#450a0a; color:#fca5a5; }

  /* ============ STATS ============ */
  #${MOUNT_ID} .z-stat-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px; }
  #${MOUNT_ID} .z-stat {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); padding:12px; text-align:center;
  }
  #${MOUNT_ID} .z-stat .val { font-size:22px; font-weight:800; color:var(--accent); }
  #${MOUNT_ID} .z-stat .lbl { font-size:11px; color:var(--muted); margin-top:2px; }

  /* ============ MISC ============ */
  #${MOUNT_ID} .z-empty { text-align:center; color:var(--muted); padding:36px 16px; font-size:13px; }
  #${MOUNT_ID} .z-progress {
    height:8px; background:var(--border); border-radius:999px; overflow:hidden; margin-bottom:14px;
  }
  #${MOUNT_ID} .z-progress > div { height:100%; background:var(--accent); transition:width .3s; }

  #${MOUNT_ID} .z-tabbar {
    display:flex; gap:6px; overflow-x:auto; padding-bottom:10px; margin-bottom:10px;
    -webkit-overflow-scrolling:touch;
  }
  #${MOUNT_ID} .z-tabbar button {
    flex-shrink:0; padding:7px 13px; border-radius:999px;
    background:var(--surface); border:1px solid var(--border); color:var(--ink);
    cursor:pointer; font-family:inherit; font-size:12px; font-weight:600;
  }
  #${MOUNT_ID} .z-tabbar button.active { background:var(--accent); color:#fff; border-color:var(--accent); }

  #${MOUNT_ID} .z-search {
    width:100%; padding:10px 14px;
    border:1px solid var(--border); border-radius:999px;
    background:var(--surface); color:var(--ink);
    font-family:inherit; font-size:14px;
    margin-bottom:12px; outline:none;
  }
  #${MOUNT_ID} .z-search:focus { border-color:var(--accent); }

  /* ============ SRS ============ */
  #${MOUNT_ID} .z-srs-card {
    background:var(--surface); border:1px solid var(--border);
    border-radius:20px; padding:28px 18px; text-align:center;
    min-height:220px; display:flex; flex-direction:column;
    justify-content:center; align-items:center; cursor:pointer;
    margin-bottom:14px;
  }
  #${MOUNT_ID} .z-srs-card .front { font-size:24px; font-weight:800; }
  #${MOUNT_ID} .z-srs-card .back { font-size:16px; color:var(--muted); margin-top:10px; direction:ltr; }
  #${MOUNT_ID} .z-srs-card .ipa { font-size:12px; color:#16a34a; margin-top:4px; direction:ltr; }

  /* ============ STORY ============ */
  #${MOUNT_ID} .z-vocab {
    background:rgba(34,197,94,.14); color:var(--ink);
    border-radius:4px; padding:0 3px; cursor:pointer;
    border-bottom:1px dashed var(--accent);
  }
  #${MOUNT_ID} .z-story {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); padding:14px; margin-bottom:12px;
  }
  #${MOUNT_ID} .z-story-title { font-weight:800; font-size:15px; direction:ltr; text-align:left; margin-bottom:2px; }
  #${MOUNT_ID} .z-story-title-ku { font-size:11px; color:var(--muted); margin-bottom:10px; }
  #${MOUNT_ID} .z-story-line { padding:8px 0; border-top:1px dashed var(--border); }
  #${MOUNT_ID} .z-story-line:first-of-type { border-top:none; }
  #${MOUNT_ID} .z-story-en { font-size:14px; line-height:1.8; direction:ltr; text-align:left; }
  #${MOUNT_ID} .z-story-ku { font-size:12px; color:var(--muted); margin-top:2px; }

  /* ============ PRACTICE CHIPS ============ */
  #${MOUNT_ID} .z-wrong-chip {
    display:inline-block; padding:6px 11px;
    background:var(--surface); border:1px solid var(--border);
    border-radius:999px; margin:3px; cursor:pointer;
    font-family:inherit; font-size:13px; color:var(--ink);
  }
  #${MOUNT_ID} .z-wrong-chip:active { transform:scale(.96); }
  #${MOUNT_ID} .z-wrong-chip.used { opacity:.3; pointer-events:none; }

  /* ============ LOCKED LEVELS ============ */
  #${MOUNT_ID} .z-locked-level {
    display:flex; align-items:center; gap:12px;
    padding:11px 14px; margin-bottom:8px;
    background:var(--surface); border:1px dashed var(--border);
    border-radius:var(--radius); opacity:.65;
  }
  #${MOUNT_ID} .z-locked-level .ll-title { font-weight:700; font-size:14px; }
  #${MOUNT_ID} .z-locked-level .ll-note { font-size:11px; color:var(--muted); margin-top:2px; }

  /* ============ SETTINGS MODAL ============ */
  #${SETTINGS_ID} {
    position:fixed; inset:0; z-index:100002;
    background:rgba(0,0,0,.55);
    display:none; align-items:center; justify-content:center;
    padding:16px; direction:rtl;
  }
  #${SETTINGS_ID}.open { display:flex; }
  #${SETTINGS_ID} .z-modal-content {
    background:var(--bg); color:var(--ink);
    border:1px solid var(--border); border-radius:16px;
    width:100%; max-width:440px; max-height:88dvh;
    display:flex; flex-direction:column; overflow:hidden;
    box-shadow:var(--shadow);
  }
  #${SETTINGS_ID} .z-modal-head {
    display:flex; align-items:center; justify-content:space-between;
    padding:14px 16px; border-bottom:1px solid var(--border);
    flex-shrink:0; gap:10px;
  }
  #${SETTINGS_ID} .z-modal-head h3 { margin:0; font-size:16px; font-weight:800; }
  #${SETTINGS_ID} .z-modal-head-left {
    display:flex; align-items:center; gap:10px; min-width:0;
  }
  #${SETTINGS_ID} .z-modal-body {
    flex:1; overflow-y:auto; padding:16px;
    -webkit-overflow-scrolling:touch;
  }
  #${SETTINGS_ID} .z-section-title {
    font-size:13px; font-weight:800; color:var(--muted);
    margin:14px 0 8px; text-transform:uppercase; letter-spacing:.6px;
  }
  #${SETTINGS_ID} .z-section-title:first-child { margin-top:0; }
  #${SETTINGS_ID} .z-theme-grid {
    display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;
  }
  #${SETTINGS_ID} .z-theme-grid button {
    background:var(--surface); border:1px solid var(--border);
    color:var(--ink); padding:12px 6px; border-radius:12px;
    cursor:pointer; font-family:inherit; font-size:13px; font-weight:600;
    display:flex; flex-direction:column; align-items:center; gap:4px;
  }
  #${SETTINGS_ID} .z-theme-grid button .ic { font-size:20px; }
  #${SETTINGS_ID} .z-theme-grid button.active {
    border-color:var(--accent); background:rgba(34,197,94,.1); color:var(--accent);
  }
  #${SETTINGS_ID} .z-log-box {
    background:var(--surface); border:1px solid var(--border);
    border-radius:10px; padding:10px; max-height:200px; overflow-y:auto;
    font-size:11px; direction:ltr; text-align:left;
    white-space:pre-wrap; word-break:break-word;
    color:var(--ink);
  }
  #${SETTINGS_ID} .z-log-box .l-at { color:var(--muted); }
  #${SETTINGS_ID} .z-log-box .l-tag { color:var(--info); }
  #${SETTINGS_ID} .z-log-box .l-msg { color:var(--ink); }
  #${SETTINGS_ID} .z-modal-actions {
    display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;
  }
  #${SETTINGS_ID} .z-close {
    background:transparent; border:none; color:var(--muted);
    font-size:26px; line-height:1; cursor:pointer; padding:0 4px;
    width:32px; height:32px;
  }

  /* ============ TOAST ============ */
  #${TOAST_ID} {
    position:fixed; bottom:calc(70px + env(safe-area-inset-bottom));
    left:50%; transform:translateX(-50%) translateY(20px);
    background:var(--ink); color:var(--bg);
    padding:10px 18px; border-radius:999px;
    font-size:13px; font-weight:600; z-index:100010;
    opacity:0; pointer-events:none;
    transition:opacity .2s, transform .2s;
    direction:rtl; max-width:80vw; text-align:center;
  }
  #${TOAST_ID}.show { opacity:1; transform:translateX(-50%) translateY(0); }
  `;

  function injectStyle() {
    const old = document.getElementById(STYLE_ID);
    if (old) old.remove();
    const s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- PURGE (with splash preservation) ---------- */
  function purgeDOM() {
    let removed = 0;
    const splash = document.getElementById(SPLASH_ID);

    ['zanvo-duolingo-root', 'zanvo-root', 'zanvo-app', 'zanvo-pro-root'].forEach(function (id) {
      const old = document.getElementById(id);
      if (old) { old.remove(); removed++; }
    });

    const oldSettings = document.getElementById(SETTINGS_ID);
    if (oldSettings) { oldSettings.remove(); removed++; }

    const bannerSels = ['.zanvo-banner', '.zanvo-toolbar', '.zanvo-floating-panel'];
    bannerSels.forEach(function (sel) {
      const list = document.querySelectorAll(sel);
      for (let i = 1; i < list.length; i++) { list[i].remove(); removed++; }
    });

    const seen = new Map();
    document.querySelectorAll('[data-zanvo-role]').forEach(function (el) {
      if (el === splash) return;
      const r = el.getAttribute('data-zanvo-role');
      if (seen.has(r)) { el.remove(); removed++; }
      else seen.set(r, el);
    });

    document.querySelectorAll('[class*="overlay"]').forEach(function (el) {
      if (el === splash) return;
      if (el.id === SPLASH_ID) return;
      if (!el.textContent || el.textContent.trim() === '') {
        if (el.parentNode) { el.remove(); removed++; }
      }
    });

    if (document.body) {
      ['position', 'overflow', 'top', 'left', 'right', 'bottom', 'z-index'].forEach(function (p) {
        document.body.style.removeProperty(p);
      });
    }

    if (removed > 0) log('purge', 'removed=' + removed);
    return removed;
  }

  /* ---------- LOGO (v1.2.0 — same markup everywhere) ---------- */
  function logoMarkup() {
    return (
      '<div class="z-logo">' +
        '<img src="' + esc(LOGO) + '" alt="Zanvo" ' +
          'onerror="this.style.display=\'none\';' +
          'var f=this.nextElementSibling;if(f)f.style.display=\'block\';" ' +
          'loading="eager" decoding="async">' +
        '<svg class="z-logo-fallback" viewBox="0 0 48 48" aria-label="Zanvo">' +
          '<rect width="48" height="48" rx="10" fill="#22c55e"/>' +
          '<text x="24" y="34" font-family="system-ui,sans-serif" font-size="28" ' +
            'font-weight="800" text-anchor="middle" fill="#ffffff">Z</text>' +
        '</svg>' +
      '</div>'
    );
  }

  /* ---------- STATE HELPERS ---------- */
  function isUnlocked(unit) {
    if (unit.order === 1) return true;
    const prev = UNIT_BY_ORDER[unit.order - 1];
    return !!(prev && state.completed[prev.id] === true);
  }
  function isCompleted(unit) {
    return state.completed[unit.id] === true;
  }
  function completeUnit(unitId) {
    state.completed[unitId] = true;
    state.xp += 50;
    saveState();
    log('complete', unitId);
  }
  function allItems() {
    const out = [];
    UNITS.forEach(function (u) {
      u.items.forEach(function (it, idx) {
        out.push({ unit: u, item: it, idx: idx });
      });
    });
    return out;
  }
  function recordAttempt(ok) {
    state.attempts++;
    if (ok) { state.correct++; state.xp += 10; }
    saveState();
  }
  function pushErrorVault(unitId, itemIdx) {
    const u = UNIT_BY_ID[unitId];
    if (!u) return;
    const it = u.items[itemIdx];
    if (!it) return;
    const exists = state.errorVault.some(function (e) {
      return e.unitId === unitId && e.itemIdx === itemIdx;
    });
    if (!exists) {
      state.errorVault.push({
        unitId: unitId, itemIdx: itemIdx,
        en: it.en, ku: it.ku, ipa: it.ipa
      });
      saveState();
      log('error-vault', unitId + '#' + itemIdx);
    }
  }
  function removeFromErrorVault(unitId, itemIdx) {
    state.errorVault = state.errorVault.filter(function (e) {
      return !(e.unitId === unitId && e.itemIdx === itemIdx);
    });
    saveState();
  }
  function accuracy() {
    return state.attempts > 0
      ? Math.round((state.correct / state.attempts) * 100) : 0;
  }

  /* ---------- BUILD ROOT ---------- */
  function buildRoot() {
    const existing = document.getElementById(MOUNT_ID);
    if (existing) existing.remove();

    const root = el('div', { id: MOUNT_ID });
    root.innerHTML =
      '<header class="z-header" data-zanvo-role="header">' +
        logoMarkup() +
        '<div class="z-brand">Zanvo<small>فێربوونی ئینگلیزی</small></div>' +
        '<button class="z-icon-btn" data-action="settings" aria-label="settings">⚙️</button>' +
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
      '</nav>' +
      '<div class="z-drawer-backdrop" data-action="close-drawer"></div>' +
      '<div class="z-drawer" data-zanvo-role="drawer"></div>';

    document.body.appendChild(root);

    root.querySelectorAll('.z-nav button').forEach(function (b) {
      b.addEventListener('click', function () {
        const v = b.getAttribute('data-nav');
        if (v === state.view) return;
        stopShadowing();
        state.view = v;
        renderActiveView();
        haptic(6);
      });
    });

    root.querySelector('[data-action="settings"]').addEventListener('click', function () {
      openSettings();
    });

    root.querySelector('[data-action="close-drawer"]').addEventListener('click', function () {
      closeDrawer();
    });

    return root;
  }

  /* ---------- ACTIVE VIEW RENDERER ---------- */
  function renderActiveView() {
    const root = document.getElementById(MOUNT_ID);
    if (!root) return;
    root.querySelectorAll('.z-view').forEach(function (v) {
      v.classList.toggle('active', v.getAttribute('data-view') === state.view);
    });
    root.querySelectorAll('.z-nav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === state.view);
    });
    const view = root.querySelector('.z-view[data-view="' + state.view + '"]');
    if (!view) return;
    if (state.view === 'path') renderPathView(view);
    else if (state.view === 'practice') renderPracticeView(view);
    else if (state.view === 'lexicon') renderLexiconView(view);
    else if (state.view === 'srs') renderSrsView(view);
    else if (state.view === 'profile') renderProfileView(view);
  }

  /* ---------- VIEW: PATH ---------- */
  function renderPathView(container) {
    const html = [];
    html.push(
      '<div class="z-section-head">' +
        '<h2>ڕێگای فێربوون</h2>' +
        '<span class="hint">English A1 · ' + UNITS.length + ' یەکە</span>' +
      '</div>'
    );

    UNITS.forEach(function (u) {
      const unlocked = isUnlocked(u);
      const done = isCompleted(u);
      const cls = 'z-unit' + (unlocked ? '' : ' locked') + (done ? ' done' : '');
      const sub = done
        ? 'تەواوکراو ✓'
        : (unlocked ? u.items.length + ' بڕگە' : 'قفڵکراو');
      html.push(
        '<button class="' + cls + '" data-unit="' + esc(u.id) + '" ' +
        'data-unlocked="' + (unlocked ? '1' : '0') + '" ' +
        'data-zanvo-role="unit-' + esc(u.id) + '">' +
          '<div class="u-icon">' + (unlocked ? u.icon : '🔒') + '</div>' +
          '<div class="u-body">' +
            '<div class="u-title">' + u.order + '. ' + esc(u.titleEn) + '</div>' +
            '<div class="u-sub">' + esc(u.titleKu) + ' · ' + esc(sub) + '</div>' +
          '</div>' +
          (done ? '<div class="u-check">✓</div>' : '') +
        '</button>'
      );
    });

    html.push('<div class="z-section-head"><h2>ئاستەکانی تر</h2></div>');
    LOCKED_LEVELS.forEach(function (l) {
      html.push(
        '<div class="z-locked-level" data-zanvo-role="locked-' + l.id + '">' +
          '<div style="font-size:18px;">' + l.icon + '</div>' +
          '<div style="flex:1;">' +
            '<div class="ll-title">' + esc(l.title) + '</div>' +
            '<div class="ll-note">' + esc(l.note) + '</div>' +
          '</div>' +
        '</div>'
      );
    });

    container.innerHTML = html.join('');

    container.querySelectorAll('.z-unit').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-unlocked') !== '1') {
          toast('یەکەم یەکەکانی پێشوو تەواو بکە', 1600);
          haptic([10, 30, 10]);
          return;
        }
        openDrawer(btn.getAttribute('data-unit'));
        haptic(8);
      });
    });
  }

  /* ---------- DRAWER ---------- */
  function openDrawer(unitId) {
    const u = UNIT_BY_ID[unitId];
    if (!u) return;
    state.activeUnitId = unitId;
    state.activeTab = 'learn';
    state.drawerOpen = true;
    renderDrawer();
  }
  function closeDrawer() {
    const root = document.getElementById(MOUNT_ID);
    if (!root) return;
    const d = root.querySelector('.z-drawer');
    const b = root.querySelector('.z-drawer-backdrop');
    if (d) d.classList.remove('open');
    if (b) b.classList.remove('open');
    state.drawerOpen = false;
    state.activeUnitId = null;
    stopShadowing();
    if (state.view === 'path') renderActiveView();
  }

  function renderDrawer() {
    const root = document.getElementById(MOUNT_ID);
    if (!root) return;
    const u = UNIT_BY_ID[state.activeUnitId];
    if (!u) return;
    const drawer = root.querySelector('.z-drawer');
    const backdrop = root.querySelector('.z-drawer-backdrop');

    const hasStory = !!u.story;
    const tabs = [
      { id: 'learn', label: 'فێربوون' },
      { id: 'listen', label: 'گوێگرتن' },
      { id: 'drill', label: 'ڕاهێنان' },
      { id: 'quiz', label: 'تاقیکردنەوە' }
    ];
    if (hasStory) tabs.push({ id: 'story', label: 'چیرۆک' });

    drawer.innerHTML =
      '<div class="z-drawer-head">' +
        '<div>' +
          '<h3>' + u.order + '. ' + esc(u.titleEn) + '</h3>' +
          '<div class="sub">' + esc(u.titleKu) + '</div>' +
        '</div>' +
        '<button class="z-close" data-action="close-drawer" aria-label="close">×</button>' +
      '</div>' +
      '<div class="z-drawer-tabs">' +
        tabs.map(function (t) {
          return '<button data-tab="' + t.id + '"' +
            (t.id === state.activeTab ? ' class="active"' : '') + '>' +
            t.label + '</button>';
        }).join('') +
      '</div>' +
      '<div class="z-drawer-body" id="z-drawer-body"></div>';

    drawer.classList.add('open');
    backdrop.classList.add('open');

    drawer.querySelector('[data-action="close-drawer"]').addEventListener('click', closeDrawer);
    drawer.querySelectorAll('.z-drawer-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.activeTab = b.getAttribute('data-tab');
        drawer.querySelectorAll('.z-drawer-tabs button').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        renderDrawerBody();
      });
    });

    renderDrawerBody();
  }

  function renderDrawerBody() {
    const body = document.getElementById('z-drawer-body');
    if (!body) return;
    const u = UNIT_BY_ID[state.activeUnitId];
    if (!u) return;

    if (state.activeTab === 'learn') renderLearnTab(body, u);
    else if (state.activeTab === 'listen') renderListenTab(body, u);
    else if (state.activeTab === 'drill') renderDrillTab(body, u);
    else if (state.activeTab === 'quiz') renderQuizTab(body, u);
    else if (state.activeTab === 'story') renderStoryTab(body, u);
  }

  function renderLearnTab(body, u) {
    const html = u.items.map(function (it) {
      return (
        '<div class="z-item">' +
          '<div class="en">' + esc(it.en) + '</div>' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="ipa">/' + esc(it.ipa) + '/</div>' +
          (it.note ? '<div class="note">💡 ' + esc(it.note) + '</div>' : '') +
          (it.ex ? (
            '<div class="ex">' +
              '<div class="ex-en">' + esc(it.ex) + '</div>' +
              '<div class="ex-ku">' + esc(it.exKu) + '</div>' +
            '</div>'
          ) : '') +
        '</div>'
      );
    }).join('');

    const isDone = isCompleted(u);
    const completeBtn = isDone
      ? '<div style="text-align:center;color:var(--accent);font-weight:700;padding:10px;">✓ تەواوکراوە</div>'
      : '<button class="z-btn" id="z-complete-btn" style="width:100%;padding:14px;font-size:15px;">تەواوکردن و کردنەوەی داهاتوو</button>';

    body.innerHTML = html + completeBtn;

    const btn = body.querySelector('#z-complete-btn');
    if (btn) btn.addEventListener('click', function () {
      completeUnit(u.id);
      haptic([10, 20, 10]);
      toast('یەکە تەواو کرا ✓');
      closeDrawer();
    });
  }

  function renderListenTab(body, u) {
    const html = u.items.map(function (it, i) {
      return (
        '<div class="z-item">' +
          '<div class="en">' + esc(it.en) + '</div>' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="ipa">/' + esc(it.ipa) + '/</div>' +
          '<div class="audio-row">' +
            '<button class="z-btn small" data-play="' + i + '" data-rate="0.7">🐢 هێواش</button>' +
            '<button class="z-btn small secondary" data-play="' + i + '" data-rate="1">🐇 ئاسایی</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    body.innerHTML = html;
    body.querySelectorAll('[data-play]').forEach(function (b) {
      b.addEventListener('click', function () {
        const i = Number(b.getAttribute('data-play'));
        const rate = Number(b.getAttribute('data-rate'));
        tts.speak(u.items[i].en, 'en', rate);
        haptic(5);
      });
    });
  }

  function renderDrillTab(body, u) {
    const items = u.items;
    if (items.length < 2) { body.innerHTML = '<div class="z-empty">داتای پێویست نییە.</div>'; return; }
    const targetIdx = Math.floor(Math.random() * items.length);
    const target = items[targetIdx];
    const others = shuffle(items.filter(function (_, i) { return i !== targetIdx; })).slice(0, 3);
    const all = shuffle([target].concat(others));

    body.innerHTML =
      '<div class="z-item">' +
        '<div class="en" style="font-size:20px;">' + esc(target.en) + '</div>' +
        '<div class="ipa">/' + esc(target.ipa) + '/</div>' +
        '<div class="note">ئەمە بە کوردی چییە؟</div>' +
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
        if (ok) haptic([10, 20, 10]);
        else {
          haptic([40]);
          pushErrorVault(u.id, targetIdx);
        }
        setTimeout(function () { renderDrillTab(body, u); }, 700);
      });
    });
  }

  function renderQuizTab(body, u) {
    const items = u.items;
    if (items.length < 2) { body.innerHTML = '<div class="z-empty">داتای پێویست نییە.</div>'; return; }
    const targetIdx = Math.floor(Math.random() * items.length);
    const target = items[targetIdx];
    const others = shuffle(items.filter(function (_, i) { return i !== targetIdx; })).slice(0, 3);
    const all = shuffle([target].concat(others));

    body.innerHTML =
      '<div class="z-item">' +
        '<div class="ku" style="font-size:20px;font-weight:700;">' + esc(target.ku) + '</div>' +
        '<div class="note">ئەمە بە ئینگلیزی چییە؟</div>' +
      '</div>' +
      all.map(function (o, i) {
        return '<button class="z-opt ltr" data-i="' + i + '">' + esc(o.en) + '</button>';
      }).join('');

    body.querySelectorAll('.z-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        const o = all[Number(b.getAttribute('data-i'))];
        const ok = o === target;
        b.classList.add(ok ? 'correct' : 'wrong');
        recordAttempt(ok);
        if (ok) haptic([10, 20, 10]);
        else {
          haptic([40]);
          pushErrorVault(u.id, targetIdx);
        }
        setTimeout(function () { renderQuizTab(body, u); }, 700);
      });
    });
  }

  function renderStoryTab(body, u) {
    if (!u.story) { body.innerHTML = '<div class="z-empty">چیرۆک بەردەست نییە.</div>'; return; }
    const s = u.story;

    function wrapVocab(text, vocab) {
      let result = esc(text);
      const words = Object.keys(vocab).sort(function (a, b) { return b.length - a.length; });
      words.forEach(function (w) {
        const escW = esc(w);
        const escapedRe = escW.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        try {
          const re = new RegExp(escapedRe, 'gi');
          result = result.replace(re, function (match) {
            return '<span class="z-vocab" data-word="' + escW + '">' + match + '</span>';
          });
        } catch (e) { /* skip */ }
      });
      return result;
    }

    const html = [];
    html.push(
      '<div class="z-story">' +
        '<div class="z-story-title">' + esc(s.titleEn) + '</div>' +
        '<div class="z-story-title-ku">' + esc(s.titleKu) + '</div>'
    );
    s.lines.forEach(function (line) {
      html.push(
        '<div class="z-story-line">' +
          '<div class="z-story-en">' + wrapVocab(line.en, s.vocab || {}) + '</div>' +
          '<div class="z-story-ku">' + esc(line.ku) + '</div>' +
        '</div>'
      );
    });
    html.push('</div>');
    html.push(
      '<div style="text-align:center;margin-top:8px;">' +
        '<button class="z-btn" id="z-story-play-all">🔊 گوێگرتن لە هەموو</button>' +
      '</div>'
    );

    body.innerHTML = html.join('');

    body.querySelectorAll('.z-vocab').forEach(function (node) {
      node.addEventListener('click', function () {
        const w = node.getAttribute('data-word');
        const entry = s.vocab && s.vocab[w];
        if (!entry) return;
        const ku = Array.isArray(entry) ? entry[0] : (entry.ku || '');
        const ipa = Array.isArray(entry) ? entry[1] : (entry.ipa || '');
        toast(w + ' · ' + ku + ' · /' + ipa + '/', 2600);
        tts.speak(w, 'en', 0.8);
        haptic(5);
      });
    });

    const playAll = body.querySelector('#z-story-play-all');
    if (playAll) playAll.addEventListener('click', function () {
      s.lines.forEach(function (l) { tts.speak(l.en, 'en', 0.9); });
      haptic(8);
    });
  }

  /* ---------- VIEW: PRACTICE ---------- */
  const practiceState = { tab: 'drills' };
  let shadowTimer = null;

  function renderPracticeView(container) {
    const tabs = [
      { id: 'drills', label: 'ڕاهێنانی کاتی' },
      { id: 'pairs', label: 'جووتە هاوتاکان' },
      { id: 'shadow', label: 'سێبەرکردن' }
    ];
    container.innerHTML =
      '<div class="z-section-head"><h2>ڕاهێنان</h2></div>' +
      '<div class="z-tabbar" id="z-practice-tabs">' +
        tabs.map(function (t) {
          return '<button data-ptab="' + t.id + '"' +
            (t.id === practiceState.tab ? ' class="active"' : '') + '>' +
            t.label + '</button>';
        }).join('') +
      '</div>' +
      '<div id="z-practice-body"></div>';

    container.querySelectorAll('#z-practice-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        stopShadowing();
        practiceState.tab = b.getAttribute('data-ptab');
        container.querySelectorAll('#z-practice-tabs button').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        renderPracticeBody();
      });
    });
    renderPracticeBody();
  }

  function renderPracticeBody() {
    const body = document.getElementById('z-practice-body');
    if (!body) return;
    if (practiceState.tab === 'drills') renderPracticeDrills(body);
    else if (practiceState.tab === 'pairs') renderPracticePairs(body);
    else if (practiceState.tab === 'shadow') renderPracticeShadow(body);
  }

  function renderPracticeDrills(body) {
    const pool = allItems();
    if (pool.length < 4) { body.innerHTML = '<div class="z-empty">داتای پێویست نییە.</div>'; return; }
    const target = pool[Math.floor(Math.random() * pool.length)];
    const others = shuffle(pool.filter(function (x) { return x !== target; })).slice(0, 3);
    const all = shuffle([target].concat(others));

    body.innerHTML =
      '<div class="z-progress"><div style="width:' + clamp(accuracy(), 0, 100) + '%"></div></div>' +
      '<div class="z-item">' +
        '<div class="en" style="font-size:20px;">' + esc(target.item.en) + '</div>' +
        '<div class="ipa">/' + esc(target.item.ipa) + '/</div>' +
        '<div class="note">وەرگێڕان بۆ کوردی</div>' +
      '</div>' +
      all.map(function (o, i) {
        return '<button class="z-opt" data-i="' + i + '">' + esc(o.item.ku) + '</button>';
      }).join('');

    body.querySelectorAll('.z-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        const o = all[Number(b.getAttribute('data-i'))];
        const ok = o === target;
        b.classList.add(ok ? 'correct' : 'wrong');
        recordAttempt(ok);
        if (ok) haptic([10, 20, 10]);
        else {
          haptic([40]);
          pushErrorVault(target.unit.id, target.idx);
        }
        setTimeout(function () { renderPracticeDrills(body); }, 700);
      });
    });
  }

  function renderPracticePairs(body) {
    const pairs = [];
    UNITS.forEach(function (u) { if (u.pairs) u.pairs.forEach(function (p) { pairs.push(p); }); });
    if (pairs.length === 0) { body.innerHTML = '<div class="z-empty">جووتە هاوتاکان بەردەست نین.</div>'; return; }

    body.innerHTML =
      '<p style="color:var(--muted);font-size:13px;margin:0 0 12px;">کرتە بکە بۆ گوێگرتن لە جیاوازی</p>' +
      pairs.map(function (p, i) {
        return (
          '<div class="z-item">' +
            '<div style="display:flex;gap:16px;align-items:center;justify-content:center;padding:6px 0;">' +
              '<button class="z-btn small" data-pair="' + i + '" data-side="a" ' +
                'style="direction:ltr;">' +
                esc(p.a) + ' <small style="opacity:.7;">/' + esc(p.ipaA) + '/</small></button>' +
              '<button class="z-btn small secondary" data-pair="' + i + '" data-side="b" ' +
                'style="direction:ltr;">' +
                esc(p.b) + ' <small style="opacity:.7;">/' + esc(p.ipaB) + '/</small></button>' +
            '</div>' +
            (p.note ? '<div class="note" style="text-align:center;">' + esc(p.note) + '</div>' : '') +
          '</div>'
        );
      }).join('');

    body.querySelectorAll('[data-pair]').forEach(function (b) {
      b.addEventListener('click', function () {
        const p = pairs[Number(b.getAttribute('data-pair'))];
        const side = b.getAttribute('data-side');
        const text = side === 'a' ? p.a : p.b;
        tts.speak(text, 'en', 0.8);
        haptic(5);
      });
    });
  }

  function renderPracticeShadow(body) {
    const pool = allItems();
    if (pool.length === 0) { body.innerHTML = '<div class="z-empty">داتای پێویست نییە.</div>'; return; }
    const idx = state.shadowIdx % pool.length;
    const cur = pool[idx];

    body.innerHTML =
      '<p style="color:var(--muted);font-size:13px;margin:0 0 12px;">گوێ بگرە، دووبارە بکەوە، بەردەوام بە</p>' +
      '<div class="z-item" style="text-align:center;padding:24px 14px;">' +
        '<div class="en" style="font-size:22px;">' + esc(cur.item.en) + '</div>' +
        '<div class="ku">' + esc(cur.item.ku) + '</div>' +
        '<div class="ipa">/' + esc(cur.item.ipa) + '/</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap;">' +
        '<button class="z-btn" id="z-shadow-toggle">' +
          (state.shadowLoop ? '⏸ وەستان' : '▶ دەستپێکردن') + '</button>' +
        '<button class="z-btn secondary" id="z-shadow-next">⏭ داهاتوو</button>' +
      '</div>';

    body.querySelector('#z-shadow-toggle').addEventListener('click', function () {
      if (state.shadowLoop) stopShadowing();
      else startShadowing();
      renderPracticeShadow(body);
    });
    body.querySelector('#z-shadow-next').addEventListener('click', function () {
      state.shadowIdx++;
      tts.speak(pool[state.shadowIdx % pool.length].item.en, 'en', 0.8);
      renderPracticeShadow(body);
    });

    if (state.shadowLoop) {
      const cur2 = pool[state.shadowIdx % pool.length];
      tts.speak(cur2.item.en, 'en', 0.8);
    }
  }

  function startShadowing() {
    if (shadowTimer) return;
    state.shadowLoop = true;
    state.shadowIdx = 0;
    const tick = function () {
      if (!state.shadowLoop) {
        clearInterval(shadowTimer);
        shadowTimer = null;
        return;
      }
      const pool = allItems();
      if (pool.length === 0) return;
      const item = pool[state.shadowIdx % pool.length];
      tts.speak(item.item.en, 'en', 0.8);
      state.shadowIdx++;
      const body = document.getElementById('z-practice-body');
      if (body && practiceState.tab === 'shadow') renderPracticeShadow(body);
    };
    tick();
    shadowTimer = setInterval(tick, 4500);
    log('shadowing', 'start');
  }
  function stopShadowing() {
    if (shadowTimer) { clearInterval(shadowTimer); shadowTimer = null; }
    if (state.shadowLoop) log('shadowing', 'stop');
    state.shadowLoop = false;
  }

  /* ---------- VIEW: LEXICON ---------- */
  let lexiconQuery = '';

  function renderLexiconView(container) {
    container.innerHTML =
      '<div class="z-section-head"><h2>فەرهەنگ</h2></div>' +
      '<input class="z-search" id="z-lex-search" placeholder="Search English, Kurdish, or IPA..." value="' +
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
    const pool = [];
    UNITS.forEach(function (u) {
      u.items.forEach(function (it, idx) {
        pool.push({ unit: u, item: it, idx: idx });
      });
    });
    const filtered = pool.filter(function (x) {
      if (!q) return true;
      return x.item.en.toLowerCase().indexOf(q) !== -1 ||
             x.item.ku.toLowerCase().indexOf(q) !== -1 ||
             x.item.ipa.toLowerCase().indexOf(q) !== -1;
    });
    if (filtered.length === 0) {
      list.innerHTML = '<div class="z-empty">هیچ ئەنجامێک نییە</div>';
      return;
    }
    list.innerHTML = filtered.map(function (x) {
      const it = x.item;
      return (
        '<div class="z-item">' +
          '<div class="en">' + esc(it.en) + '</div>' +
          '<div class="ku">' + esc(it.ku) + '</div>' +
          '<div class="ipa">/' + esc(it.ipa) + '/</div>' +
          '<div class="audio-row">' +
            '<button class="z-btn small" data-play="en" data-rate="0.9" ' +
              'data-text="' + esc(it.en) + '">🐇 English</button>' +
            '<button class="z-btn small secondary" data-play="ku" data-rate="0.8" ' +
              'data-text="' + esc(it.ku) + '">🐢 کوردی</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    list.querySelectorAll('[data-play]').forEach(function (b) {
      b.addEventListener('click', function () {
        const lang = b.getAttribute('data-play');
        const text = b.getAttribute('data-text');
        const rate = Number(b.getAttribute('data-rate'));
        tts.speak(text, lang, rate);
        haptic(5);
      });
    });
  }

  /* ---------- VIEW: SRS ---------- */
  function renderSrsView(container) {
    const vault = state.errorVault;
    if (vault.length === 0) {
      container.innerHTML =
        '<div class="z-section-head"><h2>پێداچوونەوە</h2></div>' +
        '<div class="z-empty">' +
          '<div style="font-size:40px;margin-bottom:8px;">🎉</div>' +
          'هیچ خەڵەتێک نییە! بەردەوام بە.<br>' +
          '<small style="color:var(--muted);">هەر خەڵەتێک کە دەیکەیت، لێرە دەردەکەوێت.</small>' +
        '</div>';
      return;
    }

    const idx = state.srsIdx % vault.length;
    const card = vault[idx];

    container.innerHTML =
      '<div class="z-section-head">' +
        '<h2>پێداچوونەوە</h2>' +
        '<span class="hint">' + (idx + 1) + ' / ' + vault.length + '</span>' +
      '</div>' +
      '<div class="z-srs-card" id="z-srs-card">' +
        '<div class="front">' + esc(card.ku) + '</div>' +
        '<div class="back" style="display:none;">' +
          esc(card.en) +
          '<div class="ipa">/' + esc(card.ipa) + '/</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;">' +
        '<button class="z-btn secondary" id="z-srs-again">🔁 دووبارە</button>' +
        '<button class="z-btn" id="z-srs-good">✓ باش</button>' +
      '</div>';

    const cardEl = container.querySelector('#z-srs-card');
    const backEl = cardEl.querySelector('.back');
    let revealed = false;

    cardEl.addEventListener('click', function () {
      if (!revealed) {
        backEl.style.display = 'block';
        revealed = true;
        haptic(5);
        tts.speak(card.en, 'en', 0.85);
      }
    });

    container.querySelector('#z-srs-again').addEventListener('click', function () {
      recordAttempt(false);
      haptic([30]);
      state.srsIdx++;
      renderSrsView(container);
    });
    container.querySelector('#z-srs-good').addEventListener('click', function () {
      recordAttempt(true);
      haptic([10, 20, 10]);
      removeFromErrorVault(card.unitId, card.itemIdx);
      state.srsIdx++;
      renderSrsView(container);
    });
  }

  /* ---------- VIEW: PROFILE ---------- */
  function renderProfileView(container) {
    const doneCount = Object.keys(state.completed).length;
    const html =
      '<div class="z-section-head"><h2>پرۆفایل</h2></div>' +
      '<div class="z-stat-grid">' +
        '<div class="z-stat"><div class="val">' + state.xp + '</div><div class="lbl">XP</div></div>' +
        '<div class="z-stat"><div class="val">' + doneCount + '/' + UNITS.length + '</div><div class="lbl">یەکەی تەواو</div></div>' +
        '<div class="z-stat"><div class="val">' + accuracy() + '%</div><div class="lbl">وردی</div></div>' +
        '<div class="z-stat"><div class="val">' + state.attempts + '</div><div class="lbl">هەوڵدان</div></div>' +
      '</div>' +

      '<div class="z-section-head"><h2>خەڵەتخانە</h2></div>' +
      '<div class="z-item">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div>' +
            '<div style="font-weight:700;font-size:14px;">' + state.errorVault.length + ' بڕگە</div>' +
            '<div style="font-size:11px;color:var(--muted);">لە ڕاهێنان و تاقیکردنەوە کۆکراوەتەوە</div>' +
          '</div>' +
          '<button class="z-btn small" id="z-goto-srs">پێداچوونەوە</button>' +
        '</div>' +
      '</div>' +

      '<div class="z-section-head"><h2>ڕێکخستنەکان</h2></div>' +
      '<div class="z-item">' +
        '<button class="z-btn" id="z-open-settings" style="width:100%;">کردنەوەی ڕێکخستنەکان</button>' +
      '</div>' +

      '<div class="z-section-head"><h2>دەربارەی</h2></div>' +
      '<div class="z-item" style="text-align:center;padding:20px;">' +
        '<div style="display:inline-flex;justify-content:center;">' + logoMarkup() + '</div>' +
        '<div style="font-weight:800;margin-top:8px;">Zanvo</div>' +
        '<div style="font-size:11px;color:var(--muted);margin-top:2px;">v' + esc(VERSION) + '</div>' +
        '<div style="font-size:11px;color:var(--muted);margin-top:8px;">' +
          'فێربوونی ئینگلیزی — A1</div>' +
      '</div>';

    container.innerHTML = html;

    container.querySelector('#z-goto-srs').addEventListener('click', function () {
      state.view = 'srs';
      renderActiveView();
      haptic(6);
    });
    container.querySelector('#z-open-settings').addEventListener('click', openSettings);
  }

  /* ---------- SETTINGS MODAL ---------- */
  function ensureSettingsModal() {
    let modal = document.getElementById(SETTINGS_ID);
    if (modal) return modal;
    modal = el('div', { id: SETTINGS_ID, role: 'dialog', 'aria-modal': 'true' });
    modal.innerHTML =
      '<div class="z-modal-content">' +
        '<div class="z-modal-head">' +
          '<div class="z-modal-head-left">' +
            logoMarkup() +
            '<h3>ڕێکخستنەکان</h3>' +
          '</div>' +
          '<button class="z-close" data-action="close-settings" aria-label="close">×</button>' +
        '</div>' +
        '<div class="z-modal-body">' +
          '<div class="z-section-title">ڕەنگی ئەپ</div>' +
          '<div class="z-theme-grid" id="z-theme-grid">' +
            '<button data-mode="system"><span class="ic">🖥️</span>سیستەم</button>' +
            '<button data-mode="light"><span class="ic">☀️</span>سپی</button>' +
            '<button data-mode="dark"><span class="ic">🌙</span>ڕەش</button>' +
          '</div>' +

          '<div class="z-section-title">تۆماری چالاکی</div>' +
          '<div class="z-log-box" id="z-activity-log"></div>' +
          '<div class="z-modal-actions">' +
            '<button class="z-btn small" id="z-export-log">📤 Export JSON</button>' +
            '<button class="z-btn small danger" id="z-clear-log">🗑 سڕینەوە</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
    return modal;
  }

  function openSettings() {
    const modal = ensureSettingsModal();
    modal.classList.add('open');
    modal.setAttribute('data-theme', effectiveTheme());
    renderThemeButtons();
    renderActivityLog();
    log('settings', 'open');
  }
  function closeSettings() {
    const modal = document.getElementById(SETTINGS_ID);
    if (modal) modal.classList.remove('open');
  }

  function renderThemeButtons() {
    const grid = document.getElementById('z-theme-grid');
    if (grid) {
      grid.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-mode') === state.theme);
      });
    }
  }

  function renderActivityLog() {
    const box = document.getElementById('z-activity-log');
    if (!box) return;
    if (state.activityLog.length === 0) {
      box.textContent = '(no activity yet)';
      return;
    }
    box.innerHTML = state.activityLog.slice(-MAX_LOG).reverse().map(function (e) {
      return '<div>' +
        '<span class="l-at">' + esc(fmtTime(e.at)) + '</span> ' +
        '<span class="l-tag">[' + esc(e.tag) + ']</span> ' +
        '<span class="l-msg">' + esc(e.msg) + '</span>' +
      '</div>';
    }).join('');
  }

  function bindSettingsEvents() {
    const modal = document.getElementById(SETTINGS_ID);
    if (!modal) return;

    modal.querySelector('[data-action="close-settings"]').addEventListener('click', closeSettings);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeSettings();
    });

    modal.querySelectorAll('#z-theme-grid button').forEach(function (b) {
      b.addEventListener('click', function () {
        setTheme(b.getAttribute('data-mode'));
        renderThemeButtons();
        haptic(6);
      });
    });

    modal.querySelector('#z-export-log').addEventListener('click', function () {
      const data = JSON.stringify({
        at: Date.now(),
        version: VERSION,
        theme: state.theme,
        xp: state.xp,
        attempts: state.attempts,
        correct: state.correct,
        completed: state.completed,
        errorVault: state.errorVault,
        activityLog: state.activityLog
      }, null, 2);

      try {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'zanvo-activity-' + Date.now() + '.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 500);
        toast('JSON داگرت ✓');
      } catch (e) {
        try {
          if (navigator.clipboard) navigator.clipboard.writeText(data);
          toast('JSON کۆپی کرا بۆ کلیپبۆرد ✓', 2400);
        } catch (e2) {
          toast('هەڵە: نەتوانرا هەناردە بکات', 2400);
        }
      }
      haptic(8);
    });

    modal.querySelector('#z-clear-log').addEventListener('click', function () {
      const ok = window.confirm(
        'دڵنیای لە سڕینەوەی تۆماری چالاکی؟\nئەم کارە ناگەڕێندرێتەوە.'
      );
      if (!ok) return;
      state.activityLog = [];
      saveState();
      renderActivityLog();
      toast('تۆمار سڕایەوە');
      haptic([30, 20, 30]);
    });
  }

  /* ---------- KEYBOARD ---------- */
  function bindKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'Escape') {
        if (state.drawerOpen) closeDrawer();
        else closeSettings();
        return;
      }
      if (e.key >= '1' && e.key <= '5') {
        const map = ['path', 'practice', 'lexicon', 'srs', 'profile'];
        const v = map[Number(e.key) - 1];
        if (v && v !== state.view) {
          state.view = v;
          renderActiveView();
          haptic(5);
        }
      }
    });
  }

  /* ---------- PUBLIC API ---------- */
  window.ZanvoFinalEngine = {
    version: VERSION,
    manifest: MANIFEST,
    inspect: function () {
      const splashEl = document.getElementById(SPLASH_ID);
      let splashVisible = false;
      if (splashEl) {
        const cs = getComputedStyle(splashEl);
        splashVisible = cs.display !== 'none' &&
          cs.visibility !== 'hidden' && cs.opacity !== '0';
      }
      return {
        version: VERSION,
        manifest: MANIFEST,
        teaches: 'English (en + IPA + Kurdish explanation)',
        fonts: {
          rtl: 'Vazirmatn (./assets/Vazirmatn.ttf, OFL)',
          ltr: 'Inter / system-ui / -apple-system',
          numerals: 'tabular-nums'
        },
        logo: {
          path: LOGO,
          inHeader: !!document.querySelector('#' + MOUNT_ID + ' .z-header .z-logo img'),
          inProfile: !!document.querySelector('#' + MOUNT_ID + ' .z-view[data-view="profile"] .z-logo img'),
          inSettings: !!document.querySelector('#' + SETTINGS_ID + ' .z-modal-head .z-logo img')
        },
        theme: state.theme,
        effectiveTheme: effectiveTheme(),
        view: state.view,
        xp: state.xp,
        accuracy: accuracy(),
        completedUnits: Object.keys(state.completed).length,
        totalUnits: UNITS.length,
        errorVaultSize: state.errorVault.length,
        activityLogSize: state.activityLog.length,
        splashPresent: !!splashEl,
        splashStillVisible: splashVisible,
        units: UNITS.map(function (u) {
          return {
            id: u.id, order: u.order,
            titleEn: u.titleEn, titleKu: u.titleKu,
            items: u.items.length,
            hasStory: !!u.story,
            hasPairs: !!u.pairs,
            unlocked: isUnlocked(u),
            completed: isCompleted(u)
          };
        })
      };
    },
    setTheme: setTheme,
    reset: function () {
      if (!window.confirm('دڵنیای؟ هەموو داتای Zanvo دەسڕێتەوە.')) return;
      try { localStorage.removeItem(NS); } catch (e) {}
      state.xp = 0; state.attempts = 0; state.correct = 0;
      state.completed = {}; state.errorVault = [];
      state.activityLog = [];
      state.theme = 'system';
      saveState();
      applyTheme();
      renderActiveView();
      renderThemeButtons();
      toast('داتا سڕایەوە');
    },
    openSettings: openSettings,
    closeSettings: closeSettings,
    openUnit: openDrawer,
    closeDrawer: closeDrawer
  };

  /* ---------- BOOTSTRAP ---------- */
  function boot() {
    injectStyle();
    loadState();

    const purged = purgeDOM();
    const splashPresent = !!document.getElementById(SPLASH_ID);

    buildRoot();
    ensureSettingsModal();
    bindSettingsEvents();
    bindKeyboard();

    applyTheme();
    renderThemeButtons();
    renderActiveView();

    log('boot',
      'v=' + VERSION +
      ' purged=' + purged +
      ' theme=' + state.theme +
      ' manifest=' + MANIFEST +
      ' teaches=en' +
      ' splash=' + (splashPresent ? 'kept' : 'none') +
      ' font=rtl:Vazirmatn+ltr:Inter');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      applyTheme();
      renderActiveView();
    }
  });

})();