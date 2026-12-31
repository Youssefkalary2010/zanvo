/* ==========================================================================
   Zanvo — Institutional A0 Add-on (v1.0.0)
   File: zanvo-a0-institution-addon.js
   Load AFTER zanvo-a1-bundle.js:
     <script defer src="./zanvo-a0-institution-addon.js"></script>
   --------------------------------------------------------------------------
   - 5 فەرمی بەش: دەروازە، ڕێگای A0، تاقیگەی دەنگ، فەرهەنگ/SRS، پڕۆفایل
   - ٦٠ وانی A0 بە قوفڵی ڕیزبەندیی توند (UI + state)
   - تۆماربوون بە: ناو، ئیمەیڵ، مۆبایل (+964 / OTP)، Passkey/PIN، میوان
   - هیچ keyی ئێستای Zanvo نەسڕدرێتەوە؛ namespaceی خۆی هەیە
   ========================================================================== */
(function () {
  'use strict';

  if (window.ZanvoInstitution && window.ZanvoInstitution.__loaded) return;

  /* ========================================================================
     0) Constants & tiny utilities
     ======================================================================== */
  const VERSION = '1.0.0';
  const NS = 'zanvo_institution_v1';
  const HOST_ID = 'zanvo-institution-root';
  const PASS_DEFAULT = 67;
  const GUEST_LIMIT = 3;
  const MAX_LOG = 200;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
  const todayKey = (d) => {
    const x = d || new Date();
    return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate());
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const isLatin = (s) => /^[\x00-\x7F]/.test(String(s || ''));
  const fmtDate = (ts) => {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };
  const fmtDateTime = (ts) => {
    const d = new Date(ts);
    return fmtDate(ts) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  };
  const safeJson = (raw, fb) => { try { return JSON.parse(raw); } catch (e) { return fb; } };
  const uid = () => {
    if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) {} }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  };

  function randBytes(n) {
    const a = new Uint8Array(n);
    if (window.crypto && crypto.getRandomValues) { crypto.getRandomValues(a); return a; }
    for (let i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    return a;
  }
  function b64(bytes) {
    const arr = new Uint8Array(bytes);
    let s = '';
    for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
    return btoa(s);
  }
  function unb64(s) {
    const bin = atob(s);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  function b64url(bytes) {
    return b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  function unb64url(s) {
    let x = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (x.length % 4) x += '=';
    return unb64(x);
  }
  function randomSalt() { return b64(randBytes(16)); }
  function randomDigits(n) {
    const a = randBytes(n || 6);
    let s = '';
    for (let i = 0; i < a.length; i++) s += (a[i] % 10);
    return s;
  }
  function randomRecovery() {
    const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const a = randBytes(8);
    let s = '';
    for (let i = 0; i < 8; i++) s += alpha[a[i] % alpha.length];
    return s.slice(0, 4) + '-' + s.slice(4);
  }
  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8) + ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }
  const te = window.TextEncoder ? new TextEncoder() : null;

  /* ========================================================================
     1) Storage
     ======================================================================== */
  const store = {
    read() {
      try { return localStorage.getItem(NS); } catch (e) { return null; }
    },
    write(data) {
      try { localStorage.setItem(NS, JSON.stringify(data)); return true; }
      catch (e) { return false; }
    },
    backupCorrupt(raw) {
      try { localStorage.setItem(NS + '_corrupt_' + Date.now(), String(raw)); } catch (e) {}
    }
  };

  let state = {
    version: 1,
    accounts: [],
    activeAccountId: null,
    guest: null,
    meta: { createdAt: Date.now() }
  };
  let storageWarned = false;

  /* ========================================================================
     2) Curriculum helpers + module metadata
     ======================================================================== */
  function T(t, en, ipa, ku, ex, exKu) {
    return { t: t, en: en, ipa: ipa, ku: ku, ex: ex, exKu: exKu };
  }
  function D(en, ku, hint) {
    return { en: en, ku: ku, hint: hint || '' };
  }
  function Q(q, opts, ans, why, audio) {
    return { q: q, opts: opts, ans: ans, why: why || '', audio: audio || null };
  }
  function C(en, ku, ipa, ex, exKu) {
    return { en: en, ku: ku, ipa: ipa, ex: ex, exKu: exKu };
  }
  function L(order, moduleId, title, subtitle, objective, minutes, topics, drills, quiz, cards) {
    return {
      id: 'a0i-' + String(order).padStart(2, '0'),
      order: order,
      moduleId: moduleId,
      level: 'A0',
      title: title,
      subtitle: subtitle,
      objective: objective,
      minutes: minutes,
      passThreshold: PASS_DEFAULT,
      topics: topics,
      drills: drills,
      quiz: quiz,
      cards: cards
    };
  }

  const MODULES = [
    { id: 'm1', order: 1, title: 'ئەلفوبێ و شێوەی پیت', subtitle: 'ناسینی پیتەکان، ناویان و دەنگی بنەڕەتی' },
    { id: 'm2', order: 2, title: 'بزوێن و بێدەنگ', subtitle: 'دەنگی کورت و درێژ، دیگراف و کۆنسۆنەنت' },
    { id: 'm3', order: 3, title: 'تێکەڵکردنی بڕگە', subtitle: 'CVC، سیلابەکان و جەخت' },
    { id: 'm4', order: 4, title: 'سڵاو و ناساندن', subtitle: 'سڵاوی ڕۆژانە و ناساندنی خۆ' },
    { id: 'm5', order: 5, title: 'ئەدەب و ڕێز', subtitle: 'داواکاریی بەئەدەب و وەڵامی کۆمەڵایەتی' },
    { id: 'm6', order: 6, title: 'ژمارەکان', subtitle: 'ژمارە، تەمەن و ژمارەی تەلەفۆن' },
    { id: 'm7', order: 7, title: 'کات و ڕۆژ', subtitle: 'ڕۆژ، مانگ، کاتژمێر و ڕۆتینی ڕۆژانە' },
    { id: 'm8', order: 8, title: 'جێناوەکان', subtitle: 'جێناوی کەسی، ملکیت و ئاماژە' },
    { id: 'm9', order: 9, title: 'شتەکان و شوێنەکان', subtitle: 'پۆل، ماڵ، خواردن و شوێنەکانی شار' },
    { id: 'm10', order: 10, title: 'کردارە بنەڕەتییەکان', subtitle: 'be، have، go، eat، like و want' },
    { id: 'm11', order: 11, title: 'وشەی پرسیار', subtitle: 'what، who، where، when، why، how' },
    { id: 'm12', order: 12, title: 'نەفیکردن', subtitle: 'not، do not، cannot و never' },
    { id: 'm13', order: 13, title: 'گفتوگۆی کورت', subtitle: 'دوکان، کافێ، پۆل و ئاراستە' },
    { id: 'm14', order: 14, title: 'گوێگرتن و ناسین', subtitle: 'جیاکردنەوەی دەنگ، جەخت و دیكتەیشن' },
    { id: 'm15', order: 15, title: 'پێداچوونەوەی SRS', subtitle: 'پێداچوونەوەی کۆتایی A0 بە شێوەی چڕ' }
  ];

  /* ========================================================================
     3) 60 A0 micro-lessons
     ======================================================================== */
  const LESSONS = [

    /* ---------------- m1: Alphabet ---------------- */
    L(1, 'm1', 'A–F: ناسینی پیتەکان', 'پیتەکانی A تا F و دەنگیان', 'فێرخواز دەتوانێت پیتەکانی A–F بناسێت، ناویان بڵێت و دەنگی سەرەکییان لە وشەدا ببینێت.', 6,
      [
        T('A, B, C', 'A /eɪ/, B /biː/, C /siː/', '/eɪ, biː, siː/', 'A لە “apple” وەک /æ/، B وەک /b/، C وەک /k/ یان /s/ دەخوێندرێتەوە.', 'A is for apple. B is for book. C is for cat.', 'A بۆ “apple”، B بۆ “book”، C بۆ “cat”.'),
        T('D, E, F', 'D /diː/, E /iː/, F /ef/', '/diː, iː, ef/', 'D وەک /d/، E لە “egg” وەک /e/، F وەک /f/ دەخوێندرێتەوە.', 'D is for dog. E is for egg. F is for fish.', 'D بۆ “dog”، E بۆ “egg”، F بۆ “fish”.')
      ],
      [D('bed', 'نۆرینگە / جێگای نوستن', 'B-E-D')],
      [
        Q('کام پیت لە “cat” دەنگی /k/ دەدات؟', ['A', 'B', 'C'], 2, 'C لە “cat” وەک /k/ دەخوێندرێتەوە.'),
        Q('“egg” بە کام پیت دەست پێدەکات؟', ['E', 'F', 'D'], 0, 'egg بە E دەست پێدەکات.'),
        Q('ناوی پیتی F چۆنە؟', ['/ef/', '/fiː/', '/eɪ/'], 0, 'ناوی F بریتییە لە /ef/.')
      ],
      [C('apple', 'سێو', '/ˈæp.əl/', 'An apple is red.', 'سێو سوورە.'), C('book', 'کتێب', '/bʊk/', 'This is my book.', 'ئەمە کتێبی منە.')]
    ),

    L(2, 'm1', 'G–M: پیتەکانی ناوەڕاست', 'G تا M و دەنگەکانیان', 'فێرخواز دەتوانێت پیتەکانی G–M بناسێت و وشەی نموونە بە دەنگی دروست بخوێنێتەوە.', 6,
      [
        T('G, H, I', 'G /dʒiː/, H /eɪtʃ/, I /aɪ/', '/dʒiː, eɪtʃ, aɪ/', 'G زۆرجار /g/، H وەک /h/، I لە “ice” وەک /aɪ/ دەخوێندرێتەوە.', 'G is for goat. H is for hat. I is for ice.', 'G بۆ “goat”، H بۆ “hat”، I بۆ “ice”.'),
        T('J, K, L, M', 'J /dʒeɪ/, K /keɪ/, L /el/, M /em/', '/dʒeɪ, keɪ, el, em/', 'J وەک /dʒ/، K وەک /k/، L وەک /l/، M وەک /m/.', 'J is for jam. K is for key. L is for lion. M is for moon.', 'J بۆ “jam”، K بۆ “key”، L بۆ “lion”، M بۆ “moon”.')
      ],
      [D('lion', 'شێر', 'L-I-O-N')],
      [
        Q('H لە “hat” چۆن دەخوێندرێتەوە؟', ['/h/', '/eɪtʃ/', '/dʒ/'], 0, 'H لە “hat” دەنگی /h/ دەدات.'),
        Q('ناوی پیتی J چۆنە؟', ['/dʒeɪ/', '/jeɪ/', '/keɪ/'], 0, 'J وەک /dʒeɪ/ دەخوێندرێتەوە.'),
        Q('کام وشە بە M دەست پێدەکات؟', ['moon', 'lion', 'key'], 0, 'moon بە M دەست پێدەکات.')
      ],
      [C('lion', 'شێر', '/ˈlaɪ.ən/', 'The lion is strong.', 'شێر بەهێزە.'), C('moon', 'مانگ', '/muːn/', 'The moon is bright.', 'مانگ ڕووناکە.')]
    ),

    L(3, 'm1', 'N–S: پیتەکانی دەرەوە', 'N تا S و دەنگیان', 'فێرخواز دەتوانێت پیتەکانی N–S بناسێت و جیاوازیی Q و K ببینێت.', 6,
      [
        T('N, O, P', 'N /en/, O /oʊ/, P /piː/', '/en, oʊ, piː/', 'N وەک /n/، O لە “orange” وەک /ɒ/، P وەک /p/.', 'N is for nest. O is for orange. P is for pen.', 'N بۆ “nest”، O بۆ “orange”، P بۆ “pen”.'),
        T('Q, R, S', 'Q /kjuː/, R /ɑːr/, S /es/', '/kjuː, ɑːr, es/', 'Q زۆرجار /kw/، R وەک /r/، S وەک /s/ یان /z/.', 'Q is for queen. R is for red. S is for sun.', 'Q بۆ “queen”، R بۆ “red”، S بۆ “sun”.')
      ],
      [D('sun', 'خۆر', 'S-U-N')],
      [
        Q('Q زۆرجار چۆن دەخوێندرێتەوە؟', ['/kw/', '/k/', '/q/'], 0, 'Q لە زۆر وشەدا وەک /kw/ دەخوێندرێتەوە.'),
        Q('ناوی پیتی R چۆنە؟', ['/ɑːr/', '/er/', '/riː/'], 0, 'R وەک /ɑːr/ دەخوێندرێتەوە.'),
        Q('کام وشە بە P دەست پێدەکات؟', ['pen', 'sun', 'red'], 0, 'pen بە P دەست پێدەکات.')
      ],
      [C('nest', 'هێلانە', '/nest/', 'The bird is in the nest.', 'باڵندەکە لە هێلانەکەدایە.'), C('sun', 'خۆر', '/sʌn/', 'The sun is hot.', 'خۆر گەرمە.')]
    ),

    L(4, 'm1', 'T–Z: پیتەکانی کۆتایی', 'T تا Z و دەنگیان', 'فێرخواز دەتوانێت پیتەکانی T–Z بناسێت و وشەی نموونە بە دروستی بخوێنێتەوە.', 6,
      [
        T('T, U, V, W', 'T /tiː/, U /juː/, V /viː/, W /ˈdʌbəljuː/', '/tiː, juː, viː, ˈdʌbəljuː/', 'T وەک /t/، U لە “umbrella” وەک /ʌ/، V وەک /v/، W وەک /w/.', 'T is for tree. U is for umbrella. V is for van. W is for water.', 'T بۆ “tree”، U بۆ “umbrella”، V بۆ “van”، W بۆ “water”.'),
        T('X, Y, Z', 'X /eks/, Y /waɪ/, Z /ziː/', '/eks, waɪ, ziː/', 'X وەک /ks/، Y وەک /j/، Z وەک /z/.', 'X is in “box”. Y is for yellow. Z is for zebra.', 'X لە “box”دا، Y بۆ “yellow”، Z بۆ “zebra”.')
      ],
      [D('water', 'ئاو', 'W-A-T-E-R')],
      [
        Q('W لە “water” چۆن دەخوێندرێتەوە؟', ['/w/', '/v/', '/uː/'], 0, 'W لە “water” دەنگی /w/ دەدات.'),
        Q('X لە “box” چۆن دەخوێندرێتەوە؟', ['/ks/', '/eks/', '/z/'], 0, 'X لە “box” وەک /ks/ دەخوێندرێتەوە.'),
        Q('ناوی پیتی Z چۆنە؟', ['/ziː/', '/zed/', '/zaɪ/'], 0, 'لە ئینگلیزیی ئەمریکی Z وەک /ziː/ دەخوێندرێتەوە.')
      ],
      [C('tree', 'درەخت', '/triː/', 'The tree is tall.', 'درەختەکە بەرزە.'), C('zebra', 'زێبرا', '/ˈziː.brə/', 'A zebra has black and white stripes.', 'زێبرا هێڵی ڕەش و سپی هەیە.')]
    ),

    /* ---------------- m2: Vowels & consonants ---------------- */
    L(5, 'm2', 'بزوێنە کورتەکان', '/æ/ /e/ /ɪ/ /ɒ/ /ʌ/', 'فێرخواز دەتوانێت دەنگی کورت لە وشەی CVCدا جیا بکاتەوە.', 7,
      [
        T('Short /æ/ and /e/', 'cat / bed', '/kæt, bed/', '/æ/ دەنگی نێوان A و E؛ /e/ دەنگی Eی کورت.', 'A cat is on the bed.', 'پشیلەکە لەسەر نۆرینگەکەیە.'),
        T('Short /ɪ/, /ɒ/, /ʌ/', 'sit / hot / cup', '/sɪt, hɒt, kʌp/', '/ɪ/ وەک “sit”، /ɒ/ وەک “hot”، /ʌ/ وەک “cup”.', 'Sit and drink from the cup.', 'دابنیشە و لە فنجانەکە بخۆرەوە.')
      ],
      [D('cat', 'پشیلە', 'C-A-T')],
      [
        Q('لە “cat” دەنگی بزوێن چۆنە؟', ['/æ/', '/e/', '/ɑː/'], 0, 'cat بزوێنی کورت /æ/ هەیە.'),
        Q('کام وشە بزوێنی /ɪ/ هەیە؟', ['sit', 'bed', 'hot'], 0, 'sit بزوێنی کورت /ɪ/ هەیە.'),
        Q('“cup” بزوێنی چۆنە؟', ['/ʌ/', '/uː/', '/ɒ/'], 0, 'cup بزوێنی کورت /ʌ/ هەیە.')
      ],
      [C('cat', 'پشیلە', '/kæt/', 'The cat is small.', 'پشیلەکە بچووکە.'), C('cup', 'فنجان', '/kʌp/', 'This cup is clean.', 'ئەم فنجانە پاکە.')]
    ),

    L(6, 'm2', 'بزوێنی درێژ و Magic E', '/eɪ/ /iː/ /aɪ/ /oʊ/ /juː/', 'فێرخواز دەتوانێت یاسای Magic E و بزوێنی درێژ بناسێت.', 7,
      [
        T('Magic E', 'cake / bike / home', '/keɪk, baɪk, hoʊm/', 'کاتێک وشە بە e کۆتایی بێت، بزوێنی ناوەڕاست درێژ دەبێت.', 'Sam bakes a cake at home.', 'سام لە ماڵەوە کێک دەپێت.'),
        T('Long /iː/ and /juː/', 'see / cute', '/siː, kjuːt/', 'ee دەنگی /iː/؛ u لە “cute” دەنگی /juː/.', 'I see a cute cat.', 'پشیلەیەکی خۆش دەبینم.')
      ],
      [D('cake', 'کێک', 'C-A-K-E')],
      [
        Q('لە “cake” بزوێنی A چۆنە؟', ['/eɪ/', '/æ/', '/iː/'], 0, 'Magic E بزوێنی A دەکاتە /eɪ/.'),
        Q('“bike” بزوێنی چۆنە؟', ['/aɪ/', '/ɪ/', '/iː/'], 0, 'bike بزوێنی درێژ /aɪ/ هەیە.'),
        Q('کام وشە بزوێنی /iː/ هەیە؟', ['see', 'cake', 'home'], 0, 'see بزوێنی درێژ /iː/ هەیە.')
      ],
      [C('cake', 'کێک', '/keɪk/', 'The cake is sweet.', 'کێکەکە شیرینە.'), C('bike', 'پاسکیل', '/baɪk/', 'I ride a bike.', 'پاسکیل دەسوارم.')]
    ),

    L(7, 'm2', 'دیگرافەکان: SH, CH, TH, PH', '/ʃ/ /tʃ/ /θ/ /ð/ /f/', 'فێرخواز دەتوانێت دەنگی دوو پیتیی ش، چ، ث و ف بناسێت.', 8,
      [
        T('SH and CH', 'ship / chair', '/ʃɪp, tʃeər/', 'SH دەنگی /ʃ/ (ش)؛ CH دەنگی /tʃ/ (چ).', 'The ship is near the chair.', 'کەشتییەکە لە نزیک کورسییەکەیە.'),
        T('TH, PH, WH', 'think / this / phone / white', '/θɪŋk, ðɪs, foʊn, waɪt/', 'TH دوو دەنگ هەیە: /θ/ و /ð/؛ PH وەک /f/؛ WH وەک /w/.', 'Think about this phone.', 'بیر لەم تەلەفۆنە بکەرەوە.')
      ],
      [D('ship', 'کەشتی', 'S-H-I-P')],
      [
        Q('SH چۆن دەخوێندرێتەوە؟', ['/ʃ/', '/s/', '/tʃ/'], 0, 'SH دەنگی /ʃ/ دەدات.'),
        Q('CH لە “chair” چۆنە؟', ['/tʃ/', '/k/', '/ʃ/'], 0, 'CH لە “chair” دەنگی /tʃ/ دەدات.'),
        Q('TH لە “this” چۆنە؟', ['/ð/', '/θ/', '/t/'], 0, 'TH لە “this” دەنگی /ð/ی نەرم دەدات.')
      ],
      [C('ship', 'کەشتی', '/ʃɪp/', 'The ship is big.', 'کەشتییەکە گەورەیە.'), C('chair', 'کورسی', '/tʃeər/', 'Sit on the chair.', 'لەسەر کورسییەکە دابنیشە.')]
    ),

    L(8, 'm2', 'کۆنسۆنەنت کڵاستەر و پیتی بێدەنگ', 'str- / -nd / kn- / wr- / -mb', 'فێرخواز دەتوانێت کۆنسۆنەنتە پێکەوە و پیتی بێدەنگ بناسێت.', 8,
      [
        T('Clusters', 'hand / desk / stop / frog', '/hænd, desk, stɒp, frɒɡ/', 'دوو یان سێ کۆنسۆنەنت پێکەوە دەخوێندرێنەوە بەبێ بزوێنی ناوەڕاست.', 'Stop and put the book on the desk.', 'بوەستە و کتێبەکە لەسەر مێزەکە دابنێ.'),
        T('Silent letters', 'know / write / lamb', '/noʊ, raɪt, læm/', 'K لە “know”، W لە “write”، B لە “lamb” بێدەنگن.', 'I know how to write.', 'دەزانم چۆن بنووسم.')
      ],
      [D('know', 'زانین', 'K-N-O-W')],
      [
        Q('لە “know” کام پیت بێدەنگە؟', ['K', 'N', 'O'], 0, 'K لە “know” بێدەنگە.'),
        Q('لە “write” کام پیت بێدەنگە؟', ['W', 'R', 'T'], 0, 'W لە “write” بێدەنگە.'),
        Q('“hand” بە چ کۆنسۆنەنت کۆتایی دێت؟', ['nd', 'st', 'fr'], 0, 'hand بە “nd” کۆتایی دێت.')
      ],
      [C('know', 'زانین', '/noʊ/', 'I know the answer.', 'وەڵامەکە دەزانم.'), C('write', 'نووسین', '/raɪt/', 'Write your name.', 'ناوت بنووسە.')]
    ),

    /* ---------------- m3: Blending ---------------- */
    L(9, 'm3', 'تێکەڵکردنی CVC', 'cat / dog / sit / pen', 'فێرخواز دەتوانێت دەنگەکان تێکەڵ بکات و وشەی CVC بخوێنێتەوە.', 7,
      [
        T('C-A-T', 'cat', '/kæt/', 'C + A + T = cat؛ هەر پیتێک دەنگێک.', 'The cat sat.', 'پشیلەکە دانیشت.'),
        T('D-O-G, S-I-T, P-E-N', 'dog / sit / pen', '/dɒɡ, sɪt, pen/', 'دەنگەکان بە یەکەوە تێکەڵ بکە: d-o-g، s-i-t، p-e-n.', 'The dog sits by the pen.', 'سەگەکە لە تەنیشت قەڵەمەکە دادەنیشێت.')
      ],
      [D('dog', 'سەگ', 'D-O-G')],
      [
        Q('کام وشە CVCیە؟', ['dog', 'desk', 'tree'], 0, 'dog لە CVC پێکهاتووە.'),
        Q('“dog” بزوێنی چۆنە؟', ['/ɒ/', '/oʊ/', '/ʌ/'], 0, 'dog بزوێنی کورت /ɒ/ هەیە.'),
        Q('“pen” چۆن دەخوێندرێتەوە؟', ['/pen/', '/pin/', '/pæn/'], 0, 'pen وەک /pen/ دەخوێندرێتەوە.')
      ],
      [C('dog', 'سەگ', '/dɒɡ/', 'The dog is friendly.', 'سەگەکە دۆستانە.'), C('pen', 'قەڵەم', '/pen/', 'This pen is blue.', 'ئەم قەڵەمە شینە.')]
    ),

    L(10, 'm3', 'CVCC و CCVC', 'hand / desk / stop / frog', 'فێرخواز دەتوانێت وشەی چوار دەنگی و سەرەتای دوو کۆنسۆنەنت بخوێنێتەوە.', 7,
      [
        T('CVCC', 'hand / desk', '/hænd, desk/', 'وشە بە دوو کۆنسۆنەنت کۆتایی دێت.', 'Put your hand on the desk.', 'دەستت لەسەر مێزەکە دابنێ.'),
        T('CCVC', 'stop / frog', '/stɒp, frɒɡ/', 'وشە بە دوو کۆنسۆنەنت دەست پێدەکات.', 'Stop and look at the frog.', 'بوەستە و سەیری بۆقەکە بکە.')
      ],
      [D('desk', 'مێز', 'D-E-S-K')],
      [
        Q('“hand” بە چ دەنگ کۆتایی دێت؟', ['/nd/', '/st/', '/d/'], 0, 'hand بە /nd/ کۆتایی دێت.'),
        Q('“stop” بە چ دەنگ دەست پێدەکات؟', ['/st/', '/sp/', '/s/'], 0, 'stop بە /st/ دەست پێدەکات.'),
        Q('“frog” بە چ دەنگ دەست پێدەکات؟', ['/fr/', '/f/', '/r/'], 0, 'frog بە /fr/ دەست پێدەکات.')
      ],
      [C('hand', 'دەست', '/hænd/', 'Raise your hand.', 'دەستت بەرز بکەرەوە.'), C('stop', 'بوەستە', '/stɒp/', 'Stop at the door.', 'لە بەر دەرگاکە بوەستە.')]
    ),

    L(11, 'm3', 'وشەی دوو بڕگەیی', 'apple / pencil / water / teacher', 'فێرخواز دەتوانێت وشەی دوو بڕگەیی بخوێنێتەوە و ژمارەی بڕگەکان بزانێت.', 7,
      [
        T('Two syllables', 'ap-ple / pen-cil', '/ˈæp.əl, ˈpen.səl/', 'هەر بەشێک بڕگەیەکە؛ زۆرجار بڕگەی یەکەم جەخت لەسەرە.', 'The apple is on the pencil.', 'سێوەکە لەسەر قەڵەمەکەیە.'),
        T('wa-ter / tea-cher', 'water / teacher', '/ˈwɔː.tər, ˈtiː.tʃər/', 'water دوو بڕگە؛ teacher دوو بڕگە.', 'The teacher drinks water.', 'مامۆستاکە ئاو دەخوات.')
      ],
      [D('pencil', 'قەڵەم', 'P-E-N-C-I-L')],
      [
        Q('“apple” چەند بڕگەیە؟', ['2', '1', '3'], 0, 'apple دوو بڕگەیە: ap-ple.'),
        Q('“water” چەند بڕگەیە؟', ['2', '3', '1'], 0, 'water دوو بڕگەیە: wa-ter.'),
        Q('“teacher” چەند بڕگەیە؟', ['2', '1', '4'], 0, 'teacher دوو بڕگەیە: tea-cher.')
      ],
      [C('apple', 'سێو', '/ˈæp.əl/', 'An apple a day is good.', 'سێو ڕۆژانە باشە.'), C('teacher', 'مامۆستا', '/ˈtiː.tʃər/', 'The teacher is in class.', 'مامۆستاکە لە پۆلە.')]
    ),

    L(12, 'm3', 'جەختی وشە', 'TA-ble / STU-dent / be-GIN', 'فێرخواز دەتوانێت بڕگەی جەختلێکراو لە وشەدا بناسێت.', 7,
      [
        T('First-syllable stress', 'TA-ble / STU-dent', '/ˈteɪ.bəl, ˈstjuː.dənt/', 'زۆر ناوی دوو بڕگەیی جەخت لەسەر بڕگەی یەکەمە.', 'The student sits at the table.', 'قوتابیکە لەسەر مێزەکە دادەنیشێت.'),
        T('Second-syllable stress', 'be-GIN / a-GAIN', '/bɪˈɡɪn, əˈɡen/', 'هەندێک وشە جەخت لەسەر بڕگەی دووەمە.', 'Begin again, please.', 'تکایە دووبارە دەست پێبکەرەوە.')
      ],
      [D('student', 'قوتابی', 'S-T-U-D-E-N-T')],
      [
        Q('لە “table” جەخت لەسەر کام بڕگەیە؟', ['یەکەم', 'دووەم', 'هیچ'], 0, 'TA-ble: جەخت لەسەر بڕگەی یەکەم.'),
        Q('لە “begin” جەخت لەسەر کام بڕگەیە؟', ['دووەم', 'یەکەم', 'هیچ'], 0, 'be-GIN: جەخت لەسەر بڕگەی دووەم.'),
        Q('لە “student” جەخت لەسەر کام بڕگەیە؟', ['یەکەم', 'دووەم', 'هیچ'], 0, 'STU-dent: جەخت لەسەر بڕگەی یەکەم.')
      ],
      [C('table', 'مێز', '/ˈteɪ.bəl/', 'The book is on the table.', 'کتێبەکە لەسەر مێزەکەیە.'), C('student', 'قوتابی', '/ˈstjuː.dənt/', 'The student is ready.', 'قوتابییەکە ئامادەیە.')]
    ),

    /* ---------------- m4: Greetings ---------------- */
    L(13, 'm4', 'سڵاو و بەیانی باش', 'Hello / Hi / Good morning', 'فێرخواز دەتوانێت سڵاو بکات و سڵاوی کاتی ڕۆژ بەکاربهێنێت.', 6,
      [
        T('Hello / Hi', 'Hello / Hi', '/həˈloʊ, haɪ/', 'Hello فەرمیتر؛ Hi نافەرمیتر.', 'Hello, my name is Ali.', 'سڵاو، ناوی من عەلییە.'),
        T('Good morning', 'Good morning / Good afternoon / Good evening', '/ɡʊd ˈmɔː.nɪŋ, ˈɑːf.tər.nuːn, ˈiːv.nɪŋ/', 'بەیانی باش، دوای نیوەڕۆ باش، ئێوارە باش.', 'Good morning, teacher.', 'بەیانی باش، مامۆستا.')
      ],
      [D('hello', 'سڵاو', 'H-E-L-L-O')],
      [
        Q('باشترین سڵاو بۆ بەیانیان کامەیە؟', ['Good morning', 'Good night', 'Goodbye'], 0, 'Good morning بۆ بەیانیانە.'),
        Q('“Hello” چۆن وەرگێڕدرێت؟', ['سڵاو', 'ماڵئاوا', 'بەخێربێی'], 0, 'Hello واتە سڵاو.'),
        Q('بۆ ئێوارە کام سڵاو دروستە؟', ['Good evening', 'Good morning', 'Good afternoon'], 0, 'Good evening بۆ ئێوارەیە.')
      ],
      [C('hello', 'سڵاو', '/həˈloʊ/', 'Hello, how are you?', 'سڵاو، چۆنی؟'), C('morning', 'بەیانی', '/ˈmɔː.nɪŋ/', 'Good morning, class.', 'بەیانی باش، پۆل.')]
    ),

    L(14, 'm4', 'چۆنی؟ و وەڵام', 'How are you? / I am fine', 'فێرخواز دەتوانێت بپرسێت “چۆنی؟” و وەڵامی گونجاو بداتەوە.', 6,
      [
        T('How are you?', 'How are you? / I am fine, thank you.', '/haʊ ɑːr juː, aɪ æm faɪn θæŋk juː/', 'پرسیاری حاڵ؛ وەڵام: I am fine.', 'How are you? I am fine, thank you.', 'چۆنی؟ باشم، سوپاس.'),
        T('And you?', 'And you?', '/ænd juː/', 'دوای وەڵام، پرسیار بۆ بەرامبەر.', 'I am fine. And you?', 'باشم. تۆش؟')
      ],
      [D('fine', 'باش', 'F-I-N-E')],
      [
        Q('وەڵامی “How are you?” کامەیە؟', ['I am fine', 'Good night', 'See you'], 0, 'I am fine وەڵامی گونجاوە.'),
        Q('“And you?” واتە؟', ['تۆش؟', 'ئێوارە باش', 'بۆ کوێ؟'], 0, 'And you? واتە “تۆش؟”.'),
        Q('کام ڕستە فەرمیترە؟', ['I am fine, thank you.', 'Fine.', 'OK.'], 0, 'I am fine, thank you فەرمیترە.')
      ],
      [C('fine', 'باش', '/faɪn/', 'I am fine today.', 'ئەمڕۆ باشم.'), C('thank you', 'سوپاس', '/θæŋk juː/', 'Thank you for your help.', 'سوپاس بۆ یارمەتیت.')]
    ),

    L(15, 'm4', 'ناساندنی خۆ و یەکتر', 'My name is... / This is... / Nice to meet you', 'فێرخواز دەتوانێت خۆی و کەسێکی تر بناسێنێت.', 7,
      [
        T('My name is...', 'My name is Ali.', '/maɪ neɪm ɪz ˈɑː.li/', 'ناساندنی ناو.', 'My name is Ali. I am a student.', 'ناوی من عەلییە. من قوتابیم.'),
        T('This is...', 'This is Sara. Nice to meet you.', '/ðɪs ɪz ˈsɑː.rə, naɪs tə miːt juː/', 'ناساندنی کەسێکی تر.', 'This is my friend, Sara.', 'ئەمە هاوڕێکەم سارایە.')
      ],
      [D('name', 'ناو', 'N-A-M-E')],
      [
        Q('چۆن خۆت بناسێنیت؟', ['My name is Ali.', 'Good night.', 'How much?'], 0, 'My name is... ناساندنی ناوە.'),
        Q('“Nice to meet you” واتە؟', ['خۆشحاڵم بە دیدارت', 'بەیانی باش', 'سوپاس'], 0, 'Nice to meet you = خۆشحاڵم بە دیدارت.'),
        Q('بۆ ناساندنی هاوڕێکەت چی دەڵێیت؟', ['This is my friend.', 'I am fine.', 'See you.'], 0, 'This is my friend ناساندنی کەسێکە.')
      ],
      [C('name', 'ناو', '/neɪm/', 'My name is Sara.', 'ناوی من سارایە.'), C('friend', 'هاوڕێ', '/frend/', 'This is my friend.', 'ئەمە هاوڕێکەمە.')]
    ),

    L(16, 'm4', 'ماڵئاوا و شەو باش', 'Goodbye / Good night / See you tomorrow', 'فێرخواز دەتوانێت بە شێوەی فەرمی و نافەرمی ماڵئاوا بکات.', 6,
      [
        T('Goodbye / Bye', 'Goodbye / Bye', '/ɡʊdˈbaɪ, baɪ/', 'Goodbye فەرمیتر؛ Bye نافەرمیتر.', 'Goodbye, teacher. See you tomorrow.', 'ماڵئاوا مامۆستا. سبەینێ دەتبینم.'),
        T('Good night', 'Good night', '/ɡʊd naɪt/', 'بۆ کاتی خەوتن یان کۆتایی شەو.', 'Good night, sleep well.', 'شەو باش، باش بخەوە.')
      ],
      [D('goodbye', 'ماڵئاوا', 'G-O-O-D-B-Y-E')],
      [
        Q('بۆ کاتی خەوتن چی دەڵێیت؟', ['Good night', 'Good morning', 'Hello'], 0, 'Good night بۆ شەوە.'),
        Q('“See you tomorrow” واتە؟', ['سبەینێ دەتبینم', 'ئێستا دەڕۆم', 'بەیانی باش'], 0, 'See you tomorrow = سبەینێ دەتبینم.'),
        Q('کامە نافەرمیترە؟', ['Bye', 'Goodbye', 'Good night'], 0, 'Bye نافەرمیترە.')
      ],
      [C('goodbye', 'ماڵئاوا', '/ɡʊdˈbaɪ/', 'Goodbye, my friend.', 'ماڵئاوا هاوڕێکەم.'), C('tomorrow', 'سبەینێ', '/təˈmɒr.oʊ/', 'See you tomorrow.', 'سبەینێ دەتبینم.')]
    ),

    /* ---------------- m5: Courtesy ---------------- */
    L(17, 'm5', 'تکایە و سوپاس', 'Please / Thank you / You are welcome', 'فێرخواز دەتوانێت داواکاریی بەئەدەب بکات و سوپاس بڵێت.', 6,
      [
        T('Please', 'Please', '/pliːz/', 'لە کۆتایی یان سەرەتای داواکاری.', 'Water, please.', 'ئاو، تکایە.'),
        T('Thank you / You are welcome', 'Thank you. / You are welcome.', '/θæŋk juː, juː ɑːr ˈwel.kəm/', 'وەڵامی سوپاس: You are welcome.', 'Thank you. You are welcome.', 'سوپاس. بەخێربێی.')
      ],
      [D('please', 'تکایە', 'P-L-E-A-S-E')],
      [
        Q('بۆ داواکاریی بەئەدەب چی دەڵێیت؟', ['Please', 'Sorry', 'Good night'], 0, 'Please = تکایە.'),
        Q('وەڵامی “Thank you” چییە؟', ['You are welcome', 'Goodbye', 'Excuse me'], 0, 'You are welcome وەڵامی سوپاسە.'),
        Q('“Thank you” واتە؟', ['سوپاس', 'تکایە', 'ببورە'], 0, 'Thank you = سوپاس.')
      ],
      [C('please', 'تکایە', '/pliːz/', 'Please help me.', 'تکایە یارمەتیم بدە.'), C('welcome', 'بەخێربێی', '/ˈwel.kəm/', 'You are welcome.', 'بەخێربێی.')]
    ),

    L(18, 'm5', 'ببورە و ببەخشە', 'Sorry / Excuse me / That is okay', 'فێرخواز دەتوانێت عەذرخواهی بکات و وەڵامی گونجاو بدات.', 6,
      [
        T('Sorry', 'Sorry', '/ˈsɑː.ri/', 'بۆ عەذرخواهی.', 'Sorry, I am late.', 'ببورە، درەنگم.'),
        T('Excuse me / That is okay', 'Excuse me / That is okay', '/ɪkˈskjuːz miː, ðæt ɪz oʊˈkeɪ/', 'Excuse me بۆ ڕاکێشانی سەرنج؛ That is okay وەڵامی عەذرخواهی.', 'Excuse me, where is the class? That is okay.', 'ببورە، پۆلەکە لە کوێیە؟ باشە.')
      ],
      [D('sorry', 'ببورە', 'S-O-R-R-Y')],
      [
        Q('بۆ عەذرخواهی چی دەڵێیت؟', ['Sorry', 'Please', 'Welcome'], 0, 'Sorry = ببورە.'),
        Q('“Excuse me” بۆ چی بەکاردێت؟', ['ڕاکێشانی سەرنج', 'ماڵئاوا', 'سوپاس'], 0, 'Excuse me بۆ ڕاکێشانی سەرنجی بەرامبەرە.'),
        Q('وەڵامی “Sorry” چییە؟', ['That is okay', 'Good morning', 'See you'], 0, 'That is okay وەڵامی عەذرخواهییە.')
      ],
      [C('sorry', 'ببورە', '/ˈsɑː.ri/', 'Sorry for the mistake.', 'ببورە بۆ هەڵەکە.'), C('excuse me', 'ببورە / بەڕێز', '/ɪkˈskjuːz miː/', 'Excuse me, can I ask?', 'ببورە، دەتوانم بپرسم؟')]
    ),

    L(19, 'm5', 'بەخێربێن', 'Welcome / Come in / Sit down', 'فێرخواز دەتوانێت میوان بەخێر بکات و ڕێنماییە سادە بدات.', 6,
      [
        T('Welcome', 'Welcome', '/ˈwel.kəm/', 'بۆ بەخێرهێنانی میوان.', 'Welcome to our class.', 'بەخێربێن بۆ پۆلەکەمان.'),
        T('Come in / Sit down', 'Come in. / Sit down.', '/kʌm ɪn, sɪt daʊn/', 'ڕێنماییە سادە.', 'Come in and sit down, please.', 'تکایە بچۆ ژوورەوە و دابنیشە.')
      ],
      [D('welcome', 'بەخێربێی', 'W-E-L-C-O-M-E')],
      [
        Q('چۆن میوان بەخێر دەکەیت؟', ['Welcome', 'Sorry', 'Goodbye'], 0, 'Welcome = بەخێربێی.'),
        Q('“Come in” واتە؟', ['بچۆ ژوورەوە', 'دابنیشە', 'ماڵئاوا'], 0, 'Come in = بچۆ ژوورەوە.'),
        Q('“Sit down” واتە؟', ['دابنیشە', 'بوەستە', 'بڕۆ'], 0, 'Sit down = دابنیشە.')
      ],
      [C('welcome', 'بەخێربێی', '/ˈwel.kəm/', 'Welcome to Zanvo.', 'بەخێربێی بۆ Zanvo.'), C('come in', 'بچۆ ژوورەوە', '/kʌm ɪn/', 'Please come in.', 'تکایە بچۆ ژوورەوە.')]
    ),

    L(20, 'm5', 'داواکاریی بەئەدەب', 'Can I have...? / Could you...?', 'فێرخواز دەتوانێت بە شێوەی بەئەدەب شت بخوازێت.', 7,
      [
        T('Can I have...?', 'Can I have water, please?', '/kæn aɪ hæv ˈwɔː.tər pliːz/', 'داواکاریی سادە.', 'Can I have a pen, please?', 'تکایە دەتوانم قەڵەمێکم پێ بدەیت؟'),
        T('Could you...?', 'Could you help me?', '/kʊd juː help miː/', 'فەرمیتر لە “Can you”.', 'Could you open the door?', 'دەتوانیت دەرگاکە بکەیتەوە؟')
      ],
      [D('can', 'دەتوانم', 'C-A-N')],
      [
        Q('کامە فەرمیترە؟', ['Could you help me?', 'Can you help me?', 'Help me!'], 0, 'Could you فەرمیترە لە Can you.'),
        Q('“Can I have...” واتە؟', ['دەتوانم ...م هەبێت؟', 'بڕۆ ...', 'ئەمە ...'], 0, 'Can I have...? = دەتوانم ...م هەبێت؟'),
        Q('وەڵامی “Here you are” واتە؟', ['ئەمە بۆ تۆ', 'ماڵئاوا', 'ببورە'], 0, 'Here you are = ئەمە بۆ تۆ.')
      ],
      [C('can', 'دەتوانم', '/kæn/', 'Can I help you?', 'دەتوانم یارمەتیت بدەم؟'), C('could', 'دەتوانیت', '/kʊd/', 'Could you wait?', 'دەتوانیت چاوەڕوان بیت؟')]
    ),

    /* ---------------- m6: Numbers ---------------- */
    L(21, 'm6', 'ژمارە 0–10', 'zero / one / ... / ten', 'فێرخواز دەتوانێت ژمارەکانی ٠ تا ١٠ بنووسێت و بڵێت.', 6,
      [
        T('0–5', 'zero, one, two, three, four, five', '/ˈzɪr.oʊ, wʌn, tuː, θriː, fɔːr, faɪv/', 'ژمارەکانی سفر تا پێنج.', 'I have two books.', 'دوو کتێبم هەیە.'),
        T('6–10', 'six, seven, eight, nine, ten', '/sɪks, ˈsev.ən, eɪt, naɪn, ten/', 'ژمارەکانی شەش تا دە.', 'There are ten students.', 'دە قوتابی هەن.')
      ],
      [D('seven', 'حەوت', 'S-E-V-E-N')],
      [
        Q('ژمارە ٧ چۆنە؟', ['seven', 'six', 'eight'], 0, 'seven = ٧.'),
        Q('“zero” چ ژمارەیە؟', ['0', '1', '10'], 0, 'zero = ٠.'),
        Q('ژمارە ١٠ چۆنە؟', ['ten', 'nine', 'two'], 0, 'ten = ١٠.')
      ],
      [C('zero', 'سفر', '/ˈzɪr.oʊ/', 'Zero is a number.', 'سفر ژمارەیەکە.'), C('seven', 'حەوت', '/ˈsev.ən/', 'Seven days in a week.', 'حەوت ڕۆژ لە هەفتەیەکدا.')]
    ),

    L(22, 'm6', 'ژمارە 11–20', 'eleven / twelve / ... / twenty', 'فێرخواز دەتوانێت ژمارەکانی ١١ تا ٢٠ بناسێت.', 6,
      [
        T('11–15', 'eleven, twelve, thirteen, fourteen, fifteen', '/ɪˈlev.ən, twelv, θɜːrˈtiːn, fɔːrˈtiːn, fɪfˈtiːn/', 'ژمارەکانی یازدە تا پازدە.', 'I am thirteen years old.', 'من سێزدە ساڵم.'),
        T('16–20', 'sixteen, seventeen, eighteen, nineteen, twenty', '/sɪksˈtiːn, sev.ənˈtiːn, eɪˈtiːn, naɪnˈtiːn, ˈtwen.ti/', 'ژمارەکانی شازدە تا بیست.', 'Twenty students are here.', 'بیست قوتابی لێرەن.')
      ],
      [D('thirteen', 'سێزدە', 'T-H-I-R-T-E-E-N')],
      [
        Q('ژمارە ١٢ چۆنە؟', ['twelve', 'twenty', 'two'], 0, 'twelve = ١٢.'),
        Q('“fifteen” چ ژمارەیە؟', ['15', '50', '5'], 0, 'fifteen = ١٥.'),
        Q('“twenty” چ ژمارەیە؟', ['20', '12', '2'], 0, 'twenty = ٢٠.')
      ],
      [C('eleven', 'یازدە', '/ɪˈlev.ən/', 'Eleven players are on the field.', 'یازدە یاریزان لە یاریگاکەدان.'), C('twenty', 'بیست', '/ˈtwen.ti/', 'Twenty minutes is enough.', 'بیست خولەک بەسە.')]
    ),

    L(23, 'm6', 'دەکان و سەد', 'twenty / thirty / ... / hundred', 'فێرخواز دەتوانێت دەکان و سەد بناسێت.', 6,
      [
        T('Tens', 'twenty, thirty, forty, fifty', '/ˈtwen.ti, ˈθɜːr.ti, ˈfɔːr.ti, ˈfɪf.ti/', 'بیست، سی، چل، پەنجا.', 'Thirty minutes, please.', 'تکایە سی خولەک.'),
        T('Sixty–hundred', 'sixty, seventy, eighty, ninety, hundred', '/ˈsɪks.ti, ˈsev.ən.ti, ˈeɪ.ti, ˈnaɪn.ti, ˈhʌn.drəd/', 'شەست، حەفتا، هەشتا، نەوەد، سەد.', 'One hundred students.', 'سەد قوتابی.')
      ],
      [D('thirty', 'سی', 'T-H-I-R-T-Y')],
      [
        Q('ژمارە ٣٠ چۆنە؟', ['thirty', 'thirteen', 'three'], 0, 'thirty = ٣٠.'),
        Q('“fifty” چ ژمارەیە؟', ['50', '15', '5'], 0, 'fifty = ٥٠.'),
        Q('“hundred” چ ژمارەیە؟', ['100', '10', '1000'], 0, 'hundred = ١٠٠.')
      ],
      [C('thirty', 'سی', '/ˈθɜːr.ti/', 'Thirty days in a month.', 'سی ڕۆژ لە مانگێکدا.'), C('hundred', 'سەد', '/ˈhʌn.drəd/', 'A hundred years is a century.', 'سەد ساڵ سەدەیەکە.')]
    ),

    L(24, 'm6', 'ژمارەی ڕیزبەندی، تەمەن و تەلەفۆن', 'first / second / third / age / phone', 'فێرخواز دەتوانێت ژمارەی ڕیزبەندی، تەمەن و ژمارەی تەلەفۆن بڵێت.', 7,
      [
        T('Ordinals', 'first, second, third', '/fɜːrst, ˈsek.ənd, θɜːrd/', 'یەکەم، دووەم، سێیەم.', 'This is my first class.', 'ئەمە یەکەم پۆلمە.'),
        T('Age and phone', 'I am ten years old. / My phone is 0770 123 4567.', '/aɪ æm ten jɪrz oʊld/', 'تەمەن بە “years old”؛ تەلەفۆن بە ژمارە.', 'I am twelve years old.', 'من دوازدە ساڵم.')
      ],
      [D('first', 'یەکەم', 'F-I-R-S-T')],
      [
        Q('“first” واتە؟', ['یەکەم', 'دووەم', 'سێیەم'], 0, 'first = یەکەم.'),
        Q('چۆن دەڵێیت “من دە ساڵم”؟', ['I am ten years old.', 'I have ten.', 'Ten me.'], 0, 'I am ten years old = من دە ساڵم.'),
        Q('“second” واتە؟', ['دووەم', 'یەکەم', 'سێیەم'], 0, 'second = دووەم.')
      ],
      [C('first', 'یەکەم', '/fɜːrst/', 'First, listen.', 'یەکەم، گوێ بگرە.'), C('second', 'دووەم', '/ˈsek.ənd/', 'Second, repeat.', 'دووەم، دووبارە بکەرەوە.')]
    ),

    /* ---------------- m7: Time ---------------- */
    L(25, 'm7', 'ڕۆژەکانی هەفتە', 'Monday / Tuesday / ... / Sunday', 'فێرخواز دەتوانێت ڕۆژەکانی هەفتە بناسێت و بەکاربهێنێت.', 6,
      [
        T('Monday–Wednesday', 'Monday, Tuesday, Wednesday', '/ˈmʌn.deɪ, ˈtuːz.deɪ, ˈwenz.deɪ/', 'دووشەممە، سێشەممە، چوارشەممە.', 'We study on Monday.', 'ئێمە دووشەممە دەخوێنین.'),
        T('Thursday–Sunday', 'Thursday, Friday, Saturday, Sunday', '/ˈθɜːrz.deɪ, ˈfraɪ.deɪ, ˈsæt.ər.deɪ, ˈsʌn.deɪ/', 'پێنجشەممە، هەینی، شەممە، یەکشەممە.', 'Friday is a good day.', 'هەینی ڕۆژێکی باشە.')
      ],
      [D('Monday', 'دووشەممە', 'M-O-N-D-A-Y')],
      [
        Q('ڕۆژی دوای Monday کامەیە؟', ['Tuesday', 'Sunday', 'Friday'], 0, 'دوای Monday، Tuesday دێت.'),
        Q('“Friday” واتە؟', ['هەینی', 'شەممە', 'یەکشەممە'], 0, 'Friday = هەینی.'),
        Q('کام ڕۆژ لە کۆتایی هەفتەدایە؟', ['Saturday', 'Monday', 'Wednesday'], 0, 'Saturday و Sunday کۆتایی هەفتەن.')
      ],
      [C('Monday', 'دووشەممە', '/ˈmʌn.deɪ/', 'Monday is the first day.', 'دووشەممە یەکەم ڕۆژە.'), C('Friday', 'هەینی', '/ˈfraɪ.deɪ/', 'Friday is my favourite day.', 'هەینی ڕۆژی دڵخوازمە.')]
    ),

    L(26, 'm7', 'مانگ و وەرزەکان', 'January–December / spring / summer / autumn / winter', 'فێرخواز دەتوانێت مانگەکان و وەرزەکان بناسێت.', 7,
      [
        T('Months 1–6', 'January, February, March, April, May, June', '/ˈdʒæn.ju.er.i, ˈfeb.ru.er.i, mɑːrtʃ, ˈeɪ.prəl, meɪ, dʒuːn/', 'مانگەکانی یەک تا شەش.', 'January is cold.', 'کانوونی دووەم ساردە.'),
        T('Months 7–12 & seasons', 'July–December / spring, summer, autumn, winter', '/dʒuˈlaɪ, ɔːˈɡʌst, sepˈtem.bər, ɑːkˈtoʊ.bər, noʊˈvem.bər, dɪˈsem.bər/', 'مانگەکانی حەوت تا دوازدە و وەرزەکان.', 'Summer is hot. Winter is cold.', 'هاوین گەرمە. زستان ساردە.')
      ],
      [D('January', 'کانوونی دووەم', 'J-A-N-U-A-R-Y')],
      [
        Q('یەکەم مانگی ساڵ کامەیە؟', ['January', 'December', 'June'], 0, 'January یەکەم مانگە.'),
        Q('“summer” واتە؟', ['هاوین', 'زستان', 'بەهار'], 0, 'summer = هاوین.'),
        Q('دوازدەهەم مانگ کامەیە؟', ['December', 'November', 'October'], 0, 'December دوازدەهەم مانگە.')
      ],
      [C('January', 'کانوونی دووەم', '/ˈdʒæn.ju.er.i/', 'January is the first month.', 'کانوونی دووەم یەکەم مانگە.'), C('summer', 'هاوین', '/ˈsʌm.ər/', 'Summer is hot here.', 'هاوین لێرە گەرمە.')]
    ),

    L(27, 'm7', 'کاتژمێر', 'o’clock / half past / quarter past', 'فێرخواز دەتوانێت کات بە ئینگلیزی بڵێت.', 7,
      [
        T('o’clock', 'It is three o’clock.', '/ɪt ɪz θriː əˈklɒk/', 'کاتژمێری تەواو.', 'Class starts at eight o’clock.', 'پۆل لە هەشتە تەواو دەست پێدەکات.'),
        T('half past / quarter past', 'It is half past six. / It is quarter past nine.', '/hɑːf pɑːst sɪks, ˈkwɔːr.tər pɑːst naɪn/', 'نیوە کاتژمێر و چارەک.', 'It is half past six now.', 'ئێستا شەش و نیوە.')
      ],
      [D('clock', 'کاتژمێر', 'C-L-O-C-K')],
      [
        Q('“It is three o’clock” واتە؟', ['کاتژمێر سێیە', 'سێ و نیوە', 'سێ و چارەک'], 0, 'o’clock کاتژمێری تەواوە.'),
        Q('“half past six” واتە؟', ['شەش و نیوە', 'شەش و چارەک', 'حەوت'], 0, 'half past six = شەش و نیوە.'),
        Q('“quarter past nine” واتە؟', ['نۆ و چارەک', 'نۆ و نیوە', 'هەشت و چارەک'], 0, 'quarter past nine = نۆ و چارەک.')
      ],
      [C('clock', 'کاتژمێر', '/klɒk/', 'Look at the clock.', 'سەیری کاتژمێرەکە بکە.'), C('half', 'نیو', '/hɑːf/', 'Half past five.', 'پێنج و نیو.')]
    ),

    L(28, 'm7', 'ڕۆتینی ڕۆژانە و ئامرازی کات', 'at 7 / in the morning / on Monday', 'فێرخواز دەتوانێت ڕۆتینی ڕۆژانە بە ئامرازی کات بڵێت.', 7,
      [
        T('Daily actions', 'wake up / go to school / study', '/weɪk ʌp, ɡoʊ tə skuːl, ˈstʌd.i/', 'بەخەبەربوون، چوون بۆ قوتابخانە، خوێندن.', 'I wake up at seven and go to school.', 'حەوت بەخەبەر دەبم و دەچم بۆ قوتابخانە.'),
        T('Time prepositions', 'at 7 / in the morning / on Monday', '/æt ˈsev.ən, ɪn ðə ˈmɔː.nɪŋ, ɒn ˈmʌn.deɪ/', 'at بۆ کاتژمێر، in بۆ بەیانی، on بۆ ڕۆژ.', 'I study in the morning on Monday.', 'دووشەممە بەیانیان دەخوێنم.')
      ],
      [D('study', 'خوێندن', 'S-T-U-D-Y')],
      [
        Q('پێش کاتژمێر کام ئامراز دروستە؟', ['at', 'on', 'in'], 0, 'at بۆ کاتژمێر بەکاردێت.'),
        Q('“in the morning” واتە؟', ['بەیانیان', 'ئێوارە', 'شەوان'], 0, 'in the morning = بەیانیان.'),
        Q('پێش ڕۆژی هەفتە کام ئامراز دروستە؟', ['on', 'at', 'in'], 0, 'on بۆ ڕۆژەکانی هەفتە بەکاردێت.')
      ],
      [C('wake up', 'بەخەبەربوون', '/weɪk ʌp/', 'I wake up early.', 'زوو بەخەبەر دەبم.'), C('study', 'خوێندن', '/ˈstʌd.i/', 'I study English.', 'ئینگلیزی دەخوێنم.')]
    ),

    /* ---------------- m8: Pronouns ---------------- */
    L(29, 'm8', 'جێناوی کەسی (Subject)', 'I / you / he / she / it / we / they', 'فێرخواز دەتوانێت جێناوی کەسی بەکاربهێنێت.', 6,
      [
        T('Singular', 'I, you, he, she, it', '/aɪ, juː, hiː, ʃiː, ɪt/', 'من، تۆ، ئەو (نێر)، ئەو (مێ)، ئەو (شت).', 'She is a teacher. He is a student.', 'ئەو مامۆستایە. ئەو قوتابییە.'),
        T('Plural', 'we, they', '/wiː, ðeɪ/', 'ئێمە، ئەوان.', 'We are ready. They are here.', 'ئێمە ئامادەین. ئەوان لێرەن.')
      ],
      [D('they', 'ئەوان', 'T-H-E-Y')],
      [
        Q('جێناوی “Ali” کامەیە؟', ['he', 'she', 'it'], 0, 'Ali نێرە، بۆیە he.'),
        Q('جێناوی “the book” کامەیە؟', ['it', 'he', 'they'], 0, 'book شتە، بۆیە it.'),
        Q('جێناوی “Sara and I” کامەیە؟', ['we', 'they', 'you'], 0, 'Sara and I = we.')
      ],
      [C('I', 'من', '/aɪ/', 'I am fine.', 'من باشم.'), C('they', 'ئەوان', '/ðeɪ/', 'They are students.', 'ئەوان قوتابین.')]
    ),

    L(30, 'm8', 'جێناوی کەسی (Object)', 'me / you / him / her / it / us / them', 'فێرخواز دەتوانێت جێناوی ئۆبجێکت بەکاربهێنێت.', 6,
      [
        T('me / you / him / her', 'me, you, him, her', '/miː, juː, hɪm, hɜːr/', 'من، تۆ، ئەو (نێر)، ئەو (مێ) وەک ئۆبجێکت.', 'I see him. She likes me.', 'من ئەو دەبینم. ئەو منی خۆشدەوێت.'),
        T('it / us / them', 'it, us, them', '/ɪt, ʌs, ðem/', 'ئەو (شت)، ئێمە، ئەوان وەک ئۆبجێکت.', 'We help them. They see us.', 'ئێمە یارمەتییان دەدەین. ئەوان ئێمە دەبینن.')
      ],
      [D('him', 'ئەو (نێر، ئۆبجێکت)', 'H-I-M')],
      [
        Q('“I see ___” بۆ Ali کامە؟', ['him', 'her', 'them'], 0, 'Ali نێرە، بۆیە him.'),
        Q('“She likes ___” بۆ من کامە؟', ['me', 'him', 'us'], 0, 'بۆ “من” وەک ئۆبجێکت me.'),
        Q('“We help ___” بۆ “the students” کامە؟', ['them', 'us', 'him'], 0, 'students کۆمەڵە، بۆیە them.')
      ],
      [C('me', 'من (ئۆبجێکت)', '/miː/', 'Look at me.', 'سەیری من بکە.'), C('him', 'ئەو (ئۆبجێکت)', '/hɪm/', 'I know him.', 'من ئەو دەناسم.')]
    ),

    L(31, 'm8', 'جێناوی ملکیت', 'my / your / his / her / our / their', 'فێرخواز دەتوانێت جێناوی ملکیت بەکاربهێنێت.', 7,
      [
        T('Singular possessives', 'my, your, his, her', '/maɪ, jɔːr, hɪz, hɜːr/', 'هی من، هی تۆ، هی ئەو (نێر)، هی ئەو (مێ).', 'This is my book. That is her pen.', 'ئەمە کتێبی منە. ئەوە قەڵەمی ئەوە.'),
        T('Plural possessives', 'our, their', '/ˈaʊər, ðeər/', 'هی ئێمە، هی ئەوان.', 'Our class is clean. Their books are new.', 'پۆلەکەمان پاکە. کتێبەکانیان نوێن.')
      ],
      [D('my', 'هی من', 'M-Y')],
      [
        Q('“Ali’s book” چۆن دەبێت؟', ['his book', 'her book', 'my book'], 0, 'Ali نێرە، بۆیە his book.'),
        Q('“هی من” چۆنە؟', ['my', 'me', 'mine'], 0, 'my = هی من.'),
        Q('“هی ئەوان” چۆنە؟', ['their', 'them', 'they'], 0, 'their = هی ئەوان.')
      ],
      [C('my', 'هی من', '/maɪ/', 'My name is Ali.', 'ناوی من عەلییە.'), C('her', 'هی ئەو (مێ)', '/hɜːr/', 'Her book is red.', 'کتێبەکەی ئەو سوورە.')]
    ),

    L(32, 'm8', 'ئاماژە: this / that / these / those', 'this / that / these / those', 'فێرخواز دەتوانێت نزیک و دوور و تاک و کۆمەڵ جیا بکاتەوە.', 7,
      [
        T('Near', 'this / these', '/ðɪs, ðiːz/', 'this بۆ تاک، these بۆ کۆمەڵی نزیک.', 'This is my pen. These are my books.', 'ئەمە قەڵەمەکەمە. ئەمانە کتێبەکانمن.'),
        T('Far', 'that / those', '/ðæt, ðoʊz/', 'that بۆ تاکی دوور، those بۆ کۆمەڵی دوور.', 'That is the door. Those are the chairs.', 'ئەوە دەرگایەکە. ئەوانە کورسییەکانن.')
      ],
      [D('this', 'ئەمە', 'T-H-I-S')],
      [
        Q('بۆ شتێکی نزیکی تاک کامە؟', ['this', 'that', 'these'], 0, 'this بۆ تاکی نزیکە.'),
        Q('بۆ کۆمەڵی دوور کامە؟', ['those', 'these', 'that'], 0, 'those بۆ کۆمەڵی دوورە.'),
        Q('“These are books” واتە؟', ['ئەمانە کتێبن', 'ئەوانە کتێبن', 'ئەمە کتێبە'], 0, 'These are books = ئەمانە کتێبن.')
      ],
      [C('this', 'ئەمە', '/ðɪs/', 'This is my class.', 'ئەمە پۆلەکەمە.'), C('those', 'ئەوانە', '/ðoʊz/', 'Those are my friends.', 'ئەوانە هاوڕێکانمن.')]
    ),

    /* ---------------- m9: Objects & places ---------------- */
    L(33, 'm9', 'شتی پۆل', 'book / pen / pencil / desk / chair / board / bag', 'فێرخواز دەتوانێت شتی پۆل بناسێت و بەکاربهێنێت.', 7,
      [
        T('Write and read', 'book / pen / pencil', '/bʊk, pen, ˈpen.səl/', 'کتێب، قەڵەم، قەڵەمی هەڵدەست.', 'I read a book with a pen.', 'بە قەڵەمێک کتێب دەخوێنمەوە.'),
        T('Classroom', 'desk / chair / board / bag', '/desk, tʃeər, bɔːrd, bæɡ/', 'مێز، کورسی، تابلۆ، جانتا.', 'My bag is on the chair.', 'جانتاکەم لەسەر کورسییەکەیە.')
      ],
      [D('pencil', 'قەڵەم', 'P-E-N-C-I-L')],
      [
        Q('بە چی دەنووسیت؟', ['pen', 'chair', 'desk'], 0, 'بە pen دەنووسیت.'),
        Q('لەسەر چی دادەنیشیت؟', ['chair', 'book', 'bag'], 0, 'لەسەر chair دادەنیشیت.'),
        Q('“bag” واتە؟', ['جانتا', 'کتێب', 'مێز'], 0, 'bag = جانتا.')
      ],
      [C('pen', 'قەڵەم', '/pen/', 'This pen writes well.', 'ئەم قەڵەمە باش دەنووسێت.'), C('chair', 'کورسی', '/tʃeər/', 'The chair is new.', 'کورسییەکە نوێیە.')]
    ),

    L(34, 'm9', 'ماڵ و کەلوپەل', 'house / room / door / window / table / bed', 'فێرخواز دەتوانێت بەشەکانی ماڵ و کەلوپەلی بناسێت.', 7,
      [
        T('House parts', 'house / room / door / window', '/haʊs, ruːm, dɔːr, ˈwɪn.doʊ/', 'ماڵ، ژوور، دەرگا، پەنجەرە.', 'Open the window, please.', 'تکایە پەنجەرەکە بکەرەوە.'),
        T('Furniture', 'table / bed / chair', '/ˈteɪ.bəl, bed, tʃeər/', 'مێز، نۆرینگە، کورسی.', 'The book is on the table.', 'کتێبەکە لەسەر مێزەکەیە.')
      ],
      [D('window', 'پەنجەرە', 'W-I-N-D-O-W')],
      [
        Q('لەسەر چی دەخەویت؟', ['bed', 'table', 'door'], 0, 'لەسەر bed دەخەویت.'),
        Q('بە چی دەچیتە ژوورەوە؟', ['door', 'window', 'table'], 0, 'بە door دەچیتە ژوورەوە.'),
        Q('“window” واتە؟', ['پەنجەرە', 'دەرگا', 'مێز'], 0, 'window = پەنجەرە.')
      ],
      [C('house', 'ماڵ', '/haʊs/', 'My house is small.', 'ماڵەکەم بچووکە.'), C('door', 'دەرگا', '/dɔːr/', 'The door is open.', 'دەرگاکە کراوەیە.')]
    ),

    L(35, 'm9', 'خواردن و خواردنەوە', 'water / bread / tea / milk / rice / egg / apple', 'فێرخواز دەتوانێت خواردن و خواردنەوەی ڕۆژانە بناسێت.', 7,
      [
        T('Drink', 'water / tea / milk', '/ˈwɔː.tər, tiː, mɪlk/', 'ئاو، چا، شیر.', 'I drink tea in the morning.', 'بەیانیان چا دەخۆمەوە.'),
        T('Food', 'bread / rice / egg / apple', '/bred, raɪs, eɡ, ˈæp.əl/', 'نان، برنج، هێلکە، سێو.', 'I eat bread and an egg.', 'نان و هێلکەیەک دەخۆم.')
      ],
      [D('bread', 'نان', 'B-R-E-A-D')],
      [
        Q('بۆ خواردنەوە کامەیە؟', ['water', 'bread', 'rice'], 0, 'water خواردنەوەیە.'),
        Q('بۆ خواردن کامەیە؟', ['bread', 'tea', 'milk'], 0, 'bread خواردنە.'),
        Q('“egg” واتە؟', ['هێلکە', 'شیر', 'نان'], 0, 'egg = هێلکە.')
      ],
      [C('water', 'ئاو', '/ˈwɔː.tər/', 'Drink water every day.', 'ڕۆژانە ئاو بخۆرەوە.'), C('bread', 'نان', '/bred/', 'This bread is fresh.', 'ئەم نانە تازەیە.')]
    ),

    L(36, 'm9', 'شوێنەکانی شار', 'school / home / shop / market / cafe / street / city', 'فێرخواز دەتوانێت شوێنەکانی ڕۆژانە بناسێت.', 7,
      [
        T('Daily places', 'school / home / shop', '/skuːl, hoʊm, ʃɒp/', 'قوتابخانە، ماڵ، دوکان.', 'I go to school. My home is near.', 'دەچم بۆ قوتابخانە. ماڵەکەم نزیکە.'),
        T('Town places', 'market / cafe / street / city', '/ˈmɑːr.kɪt, kæˈfeɪ, striːt, ˈsɪt.i/', 'بازاڕ، کافێ، شەقام، شار.', 'The cafe is on this street.', 'کافێکە لەم شەقامەدایە.')
      ],
      [D('school', 'قوتابخانە', 'S-C-H-O-O-L')],
      [
        Q('کوێ دەخوێنیت؟', ['school', 'shop', 'cafe'], 0, 'لە school دەخوێنیت.'),
        Q('کوێ نان دەکڕیت؟', ['shop', 'school', 'home'], 0, 'لە shop دەکڕیت.'),
        Q('“cafe” واتە؟', ['کافێ', 'دوکان', 'شەقام'], 0, 'cafe = کافێ.')
      ],
      [C('school', 'قوتابخانە', '/skuːl/', 'My school is big.', 'قوتابخانەکەم گەورەیە.'), C('shop', 'دوکان', '/ʃɒp/', 'The shop is open.', 'دوکانەکە کراوەیە.')]
    ),

    /* ---------------- m10: Basic verbs ---------------- */
    L(37, 'm10', 'کرداری “بوون” (To be)', 'I am / you are / he is / we are', 'فێرخواز دەتوانێت کرداری “بوون” لە ڕستەی سادەدا بەکاربهێنێت.', 7,
      [
        T('am / is / are', 'I am, you are, he is, she is, it is', '/aɪ æm, juː ɑːr, hiː ɪz, ʃiː ɪz, ɪt ɪz/', 'am لەگەڵ I؛ is لەگەڵ he/she/it؛ are لەگەڵ you/we/they.', 'She is a teacher. They are students.', 'ئەو مامۆستایە. ئەوان قوتابین.'),
        T('Contractions', 'I am = I’m / he is = he’s / they are = they’re', '/aɪm, hiːz, ðeər/', 'کورتکراوەکان لە قسەی ڕۆژانەدا.', 'I am fine = I’m fine.', 'من باشم.')
      ],
      [D('am', 'هستم', 'A-M')],
      [
        Q('“She ___ a teacher.”', ['is', 'are', 'am'], 0, 'لەگەڵ she، is بەکاردێت.'),
        Q('“They ___ students.”', ['are', 'is', 'am'], 0, 'لەگەڵ they، are بەکاردێت.'),
        Q('“I ___ fine.”', ['am', 'is', 'are'], 0, 'لەگەڵ I، am بەکاردێت.')
      ],
      [C('am', 'هستم', '/æm/', 'I am a student.', 'من قوتابیم.'), C('is', 'هەیە / ئەو ...ە', '/ɪz/', 'He is my friend.', 'ئەو هاوڕێکەمە.')]
    ),

    L(38, 'm10', 'کرداری “هەبوون” (To have)', 'I have / he has', 'فێرخواز دەتوانێت کرداری “هەبوون” بەکاربهێنێت.', 7,
      [
        T('have / has', 'I have a book. He has a pen.', '/aɪ hæv ə bʊk, hiː hæz ə pen/', 'have لەگەڵ I/you/we/they؛ has لەگەڵ he/she/it.', 'She has a blue bag.', 'ئەو جانتایەکی شینی هەیە.'),
        T('Questions', 'Do you have...? Does he have...?', '/duː juː hæv, dʌz hiː hæv/', 'پرسیاری هەبوون.', 'Do you have water?', 'ئاو هەیە؟')
      ],
      [D('have', 'هەبوون', 'H-A-V-E')],
      [
        Q('“He ___ a book.”', ['has', 'have', 'is'], 0, 'لەگەڵ he، has بەکاردێت.'),
        Q('“I ___ a pen.”', ['have', 'has', 'am'], 0, 'لەگەڵ I، have بەکاردێت.'),
        Q('“They ___ time.”', ['have', 'has', 'is'], 0, 'لەگەڵ they، have بەکاردێت.')
      ],
      [C('have', 'هەبوون', '/hæv/', 'I have a question.', 'پرسیارێکم هەیە.'), C('has', 'هەیە', '/hæz/', 'She has a car.', 'ئەو ئۆتۆمبێلێکی هەیە.')]
    ),

    L(39, 'm10', 'go / come و ئاراستە', 'go to school / come here / from', 'فێرخواز دەتوانێت جوڵە و ئاراستە بەکاربهێنێت.', 7,
      [
        T('go / come', 'go to school / go home / come here', '/ɡoʊ tə skuːl, ɡoʊ hoʊm, kʌm hɪr/', 'چوون و هاتن.', 'I go to school. Come here, please.', 'دەچم بۆ قوتابخانە. تکایە وەرە ئێرە.'),
        T('to / from', 'from Iraq / to the shop', '/frəm ɪˈrɑːk, tə ðə ʃɒp/', 'from بۆ سەرچاوە؛ to بۆ ئاراستە.', 'I am from Iraq. I go to the shop.', 'من لە عێراقم. دەچم بۆ دوکان.')
      ],
      [D('go', 'چوون', 'G-O')],
      [
        Q('“I go ___ school.”', ['to', 'from', 'in'], 0, 'go to school = چوون بۆ قوتابخانە.'),
        Q('“Come ___.”', ['here', 'there', 'from'], 0, 'Come here = وەرە ئێرە.'),
        Q('“I am ___ Iraq.”', ['from', 'to', 'at'], 0, 'from بۆ سەرچاوە بەکاردێت.')
      ],
      [C('go', 'چوون', '/ɡoʊ/', 'I go home at five.', 'پێنج دەچمەوە ماڵەوە.'), C('come', 'هاتن', '/kʌm/', 'Come with me.', 'لەگەڵ من وەرە.')]
    ),

    L(40, 'm10', 'eat / drink / like / want', 'I eat bread. I drink tea. I like... I want...', 'فێرخواز دەتوانێت کردارەکانی خواردن، خواردنەوە، حەز و ویست بەکاربهێنێت.', 8,
      [
        T('eat / drink', 'eat bread / drink water', '/iːt bred, drɪŋk ˈwɔː.tər/', 'خواردن و خواردنەوە.', 'I eat bread and drink water.', 'نان دەخۆم و ئاو دەخۆمەوە.'),
        T('like / want', 'I like tea. I want water.', '/laɪk tiː, wɑːnt ˈwɔː.tər/', 'like حەزکردن؛ want ویستن.', 'I like this book. I want a pen.', 'ئەم کتێبەم خۆشدەوێت. قەڵەمێکم دەوێت.')
      ],
      [D('drink', 'خواردنەوە', 'D-R-I-N-K')],
      [
        Q('“I ___ tea.” (خواردنەوە)', ['drink', 'eat', 'want'], 0, 'tea خواردنەوەیە، بۆیە drink.'),
        Q('“I ___ bread.” (خواردن)', ['eat', 'drink', 'like'], 0, 'bread خواردنە، بۆیە eat.'),
        Q('“I ___ a book.” (ویستن)', ['want', 'eat', 'drink'], 0, 'want = ویستن.')
      ],
      [C('eat', 'خواردن', '/iːt/', 'I eat rice.', 'برنج دەخۆم.'), C('drink', 'خواردنەوە', '/drɪŋk/', 'Drink water.', 'ئاو بخۆرەوە.')]
    ),

    /* ---------------- m11: Question words ---------------- */
    L(41, 'm11', 'What / Who', 'What is this? / Who is he?', 'فێرخواز دەتوانێت پرسیاری شت و کەس بکات.', 7,
      [
        T('What', 'What is this? / What do you want?', '/wʌt ɪz ðɪs, wʌt duː juː wɑːnt/', 'پرسیار بۆ شت.', 'What is this? This is a pen.', 'ئەمە چییە؟ ئەمە قەڵەمێکە.'),
        T('Who', 'Who is he? / Who is your teacher?', '/huː ɪz hiː, huː ɪz jɔːr ˈtiː.tʃər/', 'پرسیار بۆ کەس.', 'Who is she? She is Sara.', 'ئەو کییە؟ ئەو سارایە.')
      ],
      [D('what', 'چی', 'W-H-A-T')],
      [
        Q('بۆ پرسیاری شت کام وشە بەکاردێت؟', ['What', 'Who', 'Where'], 0, 'What بۆ شت.'),
        Q('بۆ پرسیاری کەس کام وشە بەکاردێت؟', ['Who', 'What', 'When'], 0, 'Who بۆ کەس.'),
        Q('“What is this?” وەڵامەکەی؟', ['This is a book.', 'He is Ali.', 'At seven.'], 0, 'This is a book وەڵامی شتە.')
      ],
      [C('what', 'چی', '/wʌt/', 'What is your name?', 'ناوت چییە؟'), C('who', 'کی', '/huː/', 'Who is that?', 'ئەو کییە؟')]
    ),

    L(42, 'm11', 'Where / When', 'Where are you? / When is class?', 'فێرخواز دەتوانێت پرسیاری شوێن و کات بکات.', 7,
      [
        T('Where', 'Where are you? / Where is the class?', '/weər ɑːr juː, weər ɪz ðə klæs/', 'پرسیار بۆ شوێن.', 'Where is the door? It is there.', 'دەرگاکە لە کوێیە؟ لەوێیە.'),
        T('When', 'When is class? / When do you study?', '/wen ɪz klæs, wen duː juː ˈstʌd.i/', 'پرسیار بۆ کات.', 'When is class? At eight.', 'پۆل کەیە؟ لە هەشت.')
      ],
      [D('where', 'کوێ', 'W-H-E-R-E')],
      [
        Q('بۆ پرسیاری شوێن کام وشە؟', ['Where', 'When', 'What'], 0, 'Where بۆ شوێن.'),
        Q('بۆ پرسیاری کات کام وشە؟', ['When', 'Where', 'Who'], 0, 'When بۆ کات.'),
        Q('“When is class?” وەڵامەکەی؟', ['At eight.', 'In the room.', 'Ali.'], 0, 'At eight وەڵامی کاتە.')
      ],
      [C('where', 'کوێ', '/weər/', 'Where is my pen?', 'قەڵەمەکەم لە کوێیە؟'), C('when', 'کەی', '/wen/', 'When is the test?', 'تاقیکردنەوەکە کەیە؟')]
    ),

    L(43, 'm11', 'Why / How', 'Why...? Because... / How are you? / How much?', 'فێرخواز دەتوانێت پرسیاری هۆکار، دۆخ و نرخ بکات.', 7,
      [
        T('Why / because', 'Why are you late? Because I am tired.', '/waɪ ɑːr juː leɪt, bɪˈkɔːz aɪ æm ˈtaɪərd/', 'پرسیار بۆ هۆکار و وەڵام بە because.', 'Why do you study? Because I want to learn.', 'بۆچی دەخوێنیت؟ چونکە دەمەوێت فێرببم.'),
        T('How / How much', 'How are you? / How much is it?', '/haʊ ɑːr juː, haʊ mʌtʃ ɪz ɪt/', 'پرسیار بۆ دۆخ و نرخ.', 'How much is the book? Ten dollars.', 'کتێبەکە چەندە؟ دە دۆلار.')
      ],
      [D('how', 'چۆن / چەند', 'H-O-W')],
      [
        Q('بۆ پرسیاری هۆکار کام وشە؟', ['Why', 'How', 'Where'], 0, 'Why بۆ هۆکار.'),
        Q('وەڵامی “Why?” بە چی دەست پێدەکات؟', ['Because', 'When', 'Who'], 0, 'because = چونکە.'),
        Q('“How much” بۆ چی بەکاردێت؟', ['نرخ', 'کات', 'شوێن'], 0, 'How much بۆ نرخ.')
      ],
      [C('why', 'بۆچی', '/waɪ/', 'Why are you here?', 'بۆچی لێرەی؟'), C('how', 'چۆن', '/haʊ/', 'How are you?', 'چۆنی؟')]
    ),

    L(44, 'm11', 'پرسیاری Yes/No', 'Are you...? / Is it...? / Do you...?', 'فێرخواز دەتوانێت پرسیاری بەڵێ/نەخێر بکات و وەڵام بداتەوە.', 7,
      [
        T('Are you...? / Is it...?', 'Are you a student? Yes, I am. / Is it a book? No, it is a pen.', '/ɑːr juː ə ˈstjuː.dənt, ɪz ɪt ə bʊk/', 'پرسیاری Yes/No بە be.', 'Are you ready? Yes, I am.', 'ئامادەی؟ بەڵێ، ئامادەم.'),
        T('Do you...?', 'Do you like tea? Yes, I do. / No, I do not.', '/duː juː laɪk tiː/', 'پرسیاری Yes/No بە do.', 'Do you have a pen? Yes, I do.', 'قەڵەمێکت هەیە؟ بەڵێ، هەیە.')
      ],
      [D('yes', 'بەڵێ', 'Y-E-S')],
      [
        Q('وەڵامی “Are you a student?”', ['Yes, I am.', 'Yes, I do.', 'No, it is.'], 0, 'بە “I am” وەڵام دەدرێتەوە.'),
        Q('وەڵامی “Do you like tea?”', ['Yes, I do.', 'Yes, I am.', 'No, I is.'], 0, 'بە “I do” وەڵام دەدرێتەوە.'),
        Q('“Is it a book?” وەڵامی نەخێر؟', ['No, it is not.', 'No, I do not.', 'No, I am not.'], 0, 'No, it is not وەڵامی دروستە.')
      ],
      [C('yes', 'بەڵێ', '/jes/', 'Yes, I understand.', 'بەڵێ، تێدەگەم.'), C('no', 'نەخێر', '/noʊ/', 'No, thank you.', 'نەخێر، سوپاس.')]
    ),

    /* ---------------- m12: Negation ---------------- */
    L(45, 'm12', 'نەفیکردن بە “be”', 'I am not / he is not / they are not', 'فێرخواز دەتوانێت ڕستەی نەفی بە “be” دروست بکات.', 6,
      [
        T('am not / is not', 'I am not tired. / He is not here.', '/aɪ æm nɒt ˈtaɪərd, hiː ɪz nɒt hɪr/', 'not دوای am/is/are.', 'She is not a teacher.', 'ئەو مامۆستا نییە.'),
        T('are not / contractions', 'They are not students. / isn’t, aren’t', '/ðeɪ ɑːr nɒt ˈstjuː.dənts/', 'are not = aren’t؛ is not = isn’t.', 'He is not ready = He isn’t ready.', 'ئەو ئامادە نییە.')
      ],
      [D('not', 'نە', 'N-O-T')],
      [
        Q('“She is a doctor.” بە نەفی؟', ['She is not a doctor.', 'She not is a doctor.', 'She does not a doctor.'], 0, 'She is not a doctor دروستە.'),
        Q('“I am fine.” بە نەفی؟', ['I am not fine.', 'I not am fine.', 'I do not fine.'], 0, 'I am not fine دروستە.'),
        Q('کورتکراوەی “is not”؟', ['isn’t', 'aren’t', 'amn’t'], 0, 'is not = isn’t.')
      ],
      [C('not', 'نە', '/nɒt/', 'I am not late.', 'من درەنگ نیم.'), C('isn’t', 'نییە', '/ˈɪz.ənt/', 'He isn’t here.', 'ئەو لێرە نییە.')]
    ),

    L(46, 'm12', 'نەفیکردن بە do / does', 'I do not like / he does not go', 'فێرخواز دەتوانێت ڕستەی نەفی بە do/does دروست بکات.', 7,
      [
        T('do not / don’t', 'I do not like coffee. / I don’t like coffee.', '/aɪ duː nɒt laɪk ˈkɒf.i/', 'do not = don’t لەگەڵ I/you/we/they.', 'They do not go to school.', 'ئەوان ناچن بۆ قوتابخانە.'),
        T('does not / doesn’t', 'He does not go. / She doesn’t like tea.', '/hiː dʌz nɒt ɡoʊ/', 'does not = doesn’t لەگەڵ he/she/it.', 'She does not want water.', 'ئەو ئاو ناوێت.')
      ],
      [D('do not', 'نە', 'D-O N-O-T')],
      [
        Q('“I ___ like coffee.”', ['do not', 'does not', 'am not'], 0, 'لەگەڵ I، do not بەکاردێت.'),
        Q('“He ___ go.”', ['does not', 'do not', 'is not'], 0, 'لەگەڵ he، does not بەکاردێت.'),
        Q('کورتکراوەی “does not”؟', ['doesn’t', 'don’t', 'isn’t'], 0, 'does not = doesn’t.')
      ],
      [C('do not', 'نە', '/duː nɒt/', 'I do not understand.', 'تێناگەم.'), C('does not', 'نە', '/dʌz nɒt/', 'He does not work.', 'ئەو کار ناکات.')]
    ),

    L(47, 'm12', 'can / cannot', 'I can swim. / I cannot fly.', 'فێرخواز دەتوانێت توانا و نەتوانین بە “can” بڵێت.', 6,
      [
        T('can', 'I can swim. / She can read.', '/aɪ kæn swɪm, ʃiː kæn riːd/', 'can = دەتوانم.', 'I can speak a little English.', 'هەندێک ئینگلیزی دەتوانم قسە بکەم.'),
        T('cannot / can’t', 'I cannot fly. / He can’t come.', '/aɪ ˈkæn.ɒt flaɪ/', 'cannot = can’t.', 'I can’t open the door.', 'ناتوانم دەرگاکە بکەمەوە.')
      ],
      [D('can', 'دەتوانم', 'C-A-N')],
      [
        Q('“I ___ swim.” (توانا)', ['can', 'cannot', 'do'], 0, 'can بۆ توانا.'),
        Q('“I ___ fly.” (نەتوانین)', ['cannot', 'can', 'am not'], 0, 'cannot بۆ نەتوانین.'),
        Q('پرسیاری “Can you...?” چۆن وەڵام دەدرێتەوە؟', ['Yes, I can.', 'Yes, I do.', 'Yes, I am.'], 0, 'Yes, I can وەڵامی دروستە.')
      ],
      [C('can', 'دەتوانم', '/kæn/', 'I can help you.', 'دەتوانم یارمەتیت بدەم.'), C('cannot', 'ناتوانم', '/ˈkæn.ɒt/', 'I cannot wait.', 'ناتوانم چاوەڕوان بم.')]
    ),

    L(48, 'm12', 'never / nothing / nobody', 'I never go. / Nothing is here. / Nobody is here.', 'فێرخواز دەتوانێت وشەی نەفیی زیاتر بناسێت.', 7,
      [
        T('never', 'I never go there.', '/aɪ ˈnev.ər ɡoʊ ðeər/', 'never = هەرگیز.', 'She never eats meat.', 'ئەو هەرگیز گۆشت ناخوات.'),
        T('nothing / nobody', 'Nothing is in the box. / Nobody is here.', '/ˈnʌθ.ɪŋ, ˈnoʊ.bʌd.i/', 'nothing = هیچ شتێک؛ nobody = هیچ کەس.', 'I see nothing.', 'هیچ شتێک نابینم.')
      ],
      [D('never', 'هەرگیز', 'N-E-V-E-R')],
      [
        Q('“I ___ go there.” (هەرگیز)', ['never', 'nothing', 'nobody'], 0, 'never = هەرگیز.'),
        Q('“There is ___ in the box.” (هیچ شتێک)', ['nothing', 'nobody', 'never'], 0, 'nothing = هیچ شتێک.'),
        Q('“___ is here.” (هیچ کەس)', ['Nobody', 'Nothing', 'Never'], 0, 'Nobody = هیچ کەس.')
      ],
      [C('never', 'هەرگیز', '/ˈnev.ər/', 'I never forget.', 'هەرگیز لەبیر ناکەم.'), C('nothing', 'هیچ شتێک', '/ˈnʌθ.ɪŋ/', 'Nothing is impossible.', 'هیچ شتێک ئەستەم نییە.')]
    ),

    /* ---------------- m13: Mini-dialogues ---------------- */
    L(49, 'm13', 'لە دوکان', 'How much is it? / I want... / Here you are.', 'فێرخواز دەتوانێت گفتوگۆی کڕین بکات.', 7,
      [
        T('Ask the price', 'How much is this? / It is five dollars.', '/haʊ mʌtʃ ɪz ðɪs/', 'پرسیاری نرخ.', 'How much is the bread? It is one dollar.', 'نانەکە چەندە؟ یەک دۆلار.'),
        T('Buy', 'I want bread, please. / Here you are.', '/aɪ wɑːnt bred pliːz, hɪr juː ɑːr/', 'داواکاری و وەڵام.', 'I want water, please. Here you are.', 'تکایە ئاوم دەوێت. ئەمە بۆ تۆ.')
      ],
      [D('how much', 'چەند', 'H-O-W M-U-C-H')],
      [
        Q('بۆ پرسیاری نرخ چی دەڵێیت؟', ['How much is it?', 'Who is it?', 'When is it?'], 0, 'How much بۆ نرخ.'),
        Q('“I want bread” واتە؟', ['نان دەمەوێت', 'نان دەخۆم', 'نان دەفرۆشم'], 0, 'I want bread = نان دەمەوێت.'),
        Q('دوای داواکاری، فرۆشیار چی دەڵێت؟', ['Here you are.', 'Good night.', 'Sorry.'], 0, 'Here you are = ئەمە بۆ تۆ.')
      ],
      [C('how much', 'چەند', '/haʊ mʌtʃ/', 'How much is the pen?', 'قەڵەمەکە چەندە؟'), C('want', 'ویستن', '/wɑːnt/', 'I want tea.', 'چام دەوێت.')]
    ),

    L(50, 'm13', 'لە کافێ', 'Can I have tea? / Here is your order.', 'فێرخواز دەتوانێت لە کافێ داواکاری بکات.', 7,
      [
        T('Order', 'Can I have tea, please? / Yes, of course.', '/kæn aɪ hæv tiː pliːz/', 'داواکاری لە کافێ.', 'Can I have coffee? Yes, of course.', 'دەتوانم قاوەم هەبێت؟ بەڵێ، بەدڵنیایی.'),
        T('Receive', 'Here is your order. / Thank you.', '/hɪr ɪz jɔːr ˈɔːr.dər/', 'وەرگرتنی داواکاری.', 'Here is your tea. Thank you.', 'ئەمە چاکەت. سوپاس.')
      ],
      [D('tea', 'چا', 'T-E-A')],
      [
        Q('چۆن چا داوا دەکەیت؟', ['Can I have tea, please?', 'Tea is here.', 'I am tea.'], 0, 'Can I have tea, please? داواکارییەکی دروستە.'),
        Q('“Here is your order” واتە؟', ['ئەمە داواکارییەکەت', 'ئەمە چاکەت', 'بڕۆ'], 0, 'Here is your order = ئەمە داواکارییەکەت.'),
        Q('دوای وەرگرتن چی دەڵێیت؟', ['Thank you', 'Goodbye', 'Sorry'], 0, 'Thank you = سوپاس.')
      ],
      [C('tea', 'چا', '/tiː/', 'I like tea.', 'چام خۆشدەوێت.'), C('order', 'داواکاری', '/ˈɔːr.dər/', 'This is my order.', 'ئەمە داواکاریی منە.')]
    ),

    L(51, 'm13', 'لە پۆل', 'Open your book. / Listen and repeat. / I have a question.', 'فێرخواز دەتوانێت ڕێنمایی پۆل تێبگەێت.', 7,
      [
        T('Instructions', 'Open your book. / Listen and repeat.', '/ˈoʊ.pən jɔːr bʊk, ˈlɪs.ən ænd rɪˈpiːt/', 'ڕێنماییەکانی پۆل.', 'Open your book and listen.', 'کتێبەکەت بکەرەوە و گوێ بگرە.'),
        T('Ask', 'I have a question. / Can you repeat, please?', '/aɪ hæv ə ˈkwes.tʃən/', 'پرسیار و داواکاری دووبارەکردنەوە.', 'I have a question, teacher.', 'مامۆستا، پرسیارێکم هەیە.')
      ],
      [D('open', 'کردنەوە', 'O-P-E-N')],
      [
        Q('“Open your book” واتە؟', ['کتێبەکەت بکەرەوە', 'کتێبەکەت دابخە', 'کتێب بخوێنە'], 0, 'Open = کردنەوە.'),
        Q('“I have a question” واتە؟', ['پرسیارێکم هەیە', 'وەڵامێکم هەیە', 'کتێبێکم هەیە'], 0, 'question = پرسیار.'),
        Q('“Listen and repeat” واتە؟', ['گوێ بگرە و دووبارە بکەرەوە', 'بکەرەوە و دابخە', 'بنووسە'], 0, 'Listen and repeat = گوێ بگرە و دووبارە بکەرەوە.')
      ],
      [C('open', 'کردنەوە', '/ˈoʊ.pən/', 'Open the door.', 'دەرگاکە بکەرەوە.'), C('question', 'پرسیار', '/ˈkwes.tʃən/', 'I have a question.', 'پرسیارێکم هەیە.')]
    ),

    L(52, 'm13', 'پرسیاری ئاراستە', 'Where is...? / Go straight. / Turn left / right.', 'فێرخواز دەتوانێت ئاراستە بپرسێت و ڕێنمایی بدات.', 7,
      [
        T('Ask', 'Where is the shop? / It is near.', '/weər ɪz ðə ʃɒp, ɪt ɪz nɪr/', 'پرسیاری شوێن و وەڵام.', 'Where is the cafe? It is near the school.', 'کافێکە لە کوێیە؟ لە نزیک قوتابخانەکەیە.'),
        T('Give directions', 'Go straight. / Turn left. / Turn right.', '/ɡoʊ streɪt, tɜːrn left, tɜːrn raɪt/', 'ڕێنمایی ئاراستە.', 'Go straight and turn left.', 'ڕاستەوخۆ بڕۆ و بەرەو چەپ بپێچە.')
      ],
      [D('left', 'چەپ', 'L-E-F-T')],
      [
        Q('بۆ پرسیاری شوێن چی دەڵێیت؟', ['Where is...?', 'When is...?', 'Who is...?'], 0, 'Where بۆ شوێن.'),
        Q('“Turn left” واتە؟', ['بەرەو چەپ بپێچە', 'ڕاست بڕۆ', 'بوەستە'], 0, 'Turn left = بەرەو چەپ بپێچە.'),
        Q('“near” واتە؟', ['نزیک', 'دوور', 'ڕاست'], 0, 'near = نزیک.')
      ],
      [C('left', 'چەپ', '/left/', 'Turn left here.', 'لێرە بەرەو چەپ بپێچە.'), C('right', 'ڕاست', '/raɪt/', 'Turn right at the shop.', 'لە دوکانەکە بەرەو ڕاست بپێچە.')]
    ),

    /* ---------------- m14: Listening ---------------- */
    L(53, 'm14', 'جیاکردنەوەی دەنگ', '/ɪ/ vs /iː/ /æ/ vs /e/ /b/ vs /p/', 'فێرخواز دەتوانێت جیاوازیی دەنگە نزیکەکان ببیستێت.', 8,
      [
        T('/ɪ/ vs /iː/', 'ship / sheep', '/ʃɪp, ʃiːp/', 'ship بزوێنی کورت /ɪ/؛ sheep بزوێنی درێژ /iː/.', 'The ship is near the sheep.', 'کەشتییەکە لە نزیک مەڕەکەیە.'),
        T('/b/ vs /p/', 'bat / pat', '/bæt, pæt/', 'b دەنگی /b/؛ p دەنگی /p/.', 'The bat is on the path.', 'دارەکە لەسەر ڕێڕەوەکەیە.')
      ],
      [D('ship', 'کەشتی', 'S-H-I-P')],
      [
        Q('کام وشە بزوێنی درێژ /iː/ هەیە؟', ['sheep', 'ship', 'sit'], 0, 'sheep بزوێنی /iː/ هەیە.', 'sheep'),
        Q('کام وشە دەنگی /b/ لە سەرەتادا هەیە؟', ['bat', 'pat', 'cat'], 0, 'bat بە /b/ دەست پێدەکات.', 'bat'),
        Q('کام وشە دەنگی /p/ لە سەرەتادا هەیە؟', ['pat', 'bat', 'mat'], 0, 'pat بە /p/ دەست پێدەکات.', 'pat')
      ],
      [C('ship', 'کەشتی', '/ʃɪp/', 'The ship is big.', 'کەشتییەکە گەورەیە.'), C('sheep', 'مەڕ', '/ʃiːp/', 'The sheep is white.', 'مەڕەکە سپییە.')]
    ),

    L(54, 'm14', 'جەختی وشە لە گوێگرتن', 'TA-ble / be-GIN', 'فێرخواز دەتوانێت بڕگەی جەختلێکراو ببیستێت.', 7,
      [
        T('First syllable', 'TA-ble / STU-dent', '/ˈteɪ.bəl, ˈstjuː.dənt/', 'جەخت لەسەر بڕگەی یەکەم.', 'Listen: TA-ble, STU-dent.', 'گوێ بگرە: TA-ble، STU-dent.'),
        T('Second syllable', 'be-GIN / a-GAIN', '/bɪˈɡɪn, əˈɡen/', 'جەخت لەسەر بڕگەی دووەم.', 'Listen: be-GIN, a-GAIN.', 'گوێ بگرە: be-GIN، a-GAIN.')
      ],
      [D('begin', 'دەستپێکردن', 'B-E-G-I-N')],
      [
        Q('لە “table” جەخت لەسەر کام بڕگەیە؟', ['یەکەم', 'دووەم', 'هیچ'], 0, 'TA-ble: یەکەم.', 'table'),
        Q('لە “begin” جەخت لەسەر کام بڕگەیە؟', ['دووەم', 'یەکەم', 'هیچ'], 0, 'be-GIN: دووەم.', 'begin'),
        Q('لە “student” جەخت لەسەر کام بڕگەیە؟', ['یەکەم', 'دووەم', 'هیچ'], 0, 'STU-dent: یەکەم.', 'student')
      ],
      [C('begin', 'دەستپێکردن', '/bɪˈɡɪn/', 'Begin the lesson.', 'وانەکە دەست پێبکەرەوە.'), C('again', 'دووبارە', '/əˈɡen/', 'Say it again.', 'دووبارە بڵێیەوە.')]
    ),

    L(55, 'm14', 'ڕیتمی ڕستە', 'I WANT a BOOK. / content words', 'فێرخواز دەتوانێت وشەکانی جەختلێکراو لە ڕستەدا ببیستێت.', 7,
      [
        T('Content words', 'I WANT a BOOK.', '/aɪ wɑːnt ə bʊk/', 'وشەی ناوەکی وەک want و book جەختیان لەسەرە.', 'I WANT a PEN.', 'قەڵەمێکم دەوێت.'),
        T('Weak words', 'a / the / to / and', '/ə, ðə, tə, ænd/', 'وشەی ئامرازی زۆرجار لاواز دەخوێندرێنەوە.', 'I want a book and a pen.', 'کتێب و قەڵەمێکم دەوێت.')
      ],
      [D('want', 'ویستن', 'W-A-N-T')],
      [
        Q('لە “I WANT a BOOK” کام وشە جەختلێکراوە؟', ['WANT', 'a', 'I'], 0, 'WANT و BOOK جەختلێکراون.'),
        Q('کام وشە ئامرازییە؟', ['a', 'book', 'want'], 0, 'a وشەی ئامرازییە.'),
        Q('“I want a book” واتە؟', ['کتێبێکم دەوێت', 'کتێب دەخوێنم', 'کتێبم هەیە'], 0, 'I want a book = کتێبێکم دەوێت.')
      ],
      [C('want', 'ویستن', '/wɑːnt/', 'I want water.', 'ئاوم دەوێت.'), C('book', 'کتێب', '/bʊk/', 'I want a book.', 'کتێبێکم دەوێت.')]
    ),

    L(56, 'm14', 'دیكتەیشن', 'Listen and write.', 'فێرخواز دەتوانێت ڕستەی کورت لە گوێگرتن بنووسێت.', 8,
      [
        T('Listen', 'Listen to the sentence.', '/ˈlɪs.ən tə ðə ˈsen.təns/', 'گوێ بگرە بۆ ڕستەکە.', 'I am fine.', 'من باشم.'),
        T('Write', 'Write the sentence.', '/raɪt ðə ˈsen.təns/', 'ڕستەکە بنووسە.', 'My name is Ali.', 'ناوی من عەلییە.')
      ],
      [D('fine', 'باش', 'F-I-N-E')],
      [
        Q('کام ڕستە دروستە؟', ['I am fine.', 'I fine am.', 'Am I fine.'], 0, 'I am fine ڕستەیەکی دروستە.', 'I am fine.'),
        Q('کام ڕستە دروستە؟', ['My name is Ali.', 'My name Ali is.', 'Name my is Ali.'], 0, 'My name is Ali دروستە.', 'My name is Ali.'),
        Q('کام وشە بە “f” دەست پێدەکات؟', ['fine', 'nine', 'line'], 0, 'fine بە f دەست پێدەکات.', 'fine')
      ],
      [C('fine', 'باش', '/faɪn/', 'I am fine.', 'من باشم.'), C('name', 'ناو', '/neɪm/', 'My name is Sara.', 'ناوی من سارایە.')]
    ),

    /* ---------------- m15: SRS checks ---------------- */
    L(57, 'm15', 'پێداچوونەوە: ئەلفوبێ و بزوێن', 'A–Z / short vowels / magic e', 'فێرخواز پیتەکان و بزوێنەکان پێداچوونەوە دەکات.', 8,
      [
        T('Letters', 'A–Z', '/eɪ tə ziː/', 'ناسینی پیتەکان و ناویان.', 'A, B, C, D, E, F, G.', 'A، B، C، D، E، F، G.'),
        T('Vowels', 'cat / cake / see / bike', '/kæt, keɪk, siː, baɪk/', 'بزوێنی کورت و درێژ.', 'A cat can see a bike.', 'پشیلەیەک پاسکیل دەبینێت.')
      ],
      [D('cake', 'کێک', 'C-A-K-E')],
      [
        Q('کام وشە بزوێنی درێژ هەیە؟', ['cake', 'cat', 'sit'], 0, 'cake بزوێنی درێژ /eɪ/ هەیە.'),
        Q('“see” بزوێنی چۆنە؟', ['/iː/', '/ɪ/', '/e/'], 0, 'see بزوێنی /iː/ هەیە.'),
        Q('ناوی پیتی H چۆنە؟', ['/eɪtʃ/', '/h/', '/heɪ/'], 0, 'H = /eɪtʃ/.')
      ],
      [C('cat', 'پشیلە', '/kæt/', 'The cat is here.', 'پشیلەکە لێرەیە.'), C('cake', 'کێک', '/keɪk/', 'The cake is sweet.', 'کێکەکە شیرینە.')]
    ),

    L(58, 'm15', 'پێداچوونەوە: سڵاو و ئەدەب', 'Hello / please / sorry / welcome', 'فێرخواز سڵاو و ئەدەبی کۆمەڵایەتی پێداچوونەوە دەکات.', 8,
      [
        T('Greetings', 'Hello / Good morning / Good night', '/həˈloʊ, ɡʊd ˈmɔː.nɪŋ, ɡʊd naɪt/', 'سڵاوی کاتی ڕۆژ.', 'Good morning, teacher.', 'بەیانی باش، مامۆستا.'),
        T('Courtesy', 'Please / Thank you / Sorry', '/pliːz, θæŋk juː, ˈsɑː.ri/', 'وشەی ئەدەب.', 'Please help me. Thank you.', 'تکایە یارمەتیم بدە. سوپاس.')
      ],
      [D('please', 'تکایە', 'P-L-E-A-S-E')],
      [
        Q('بۆ داواکاریی بەئەدەب چی دەڵێیت؟', ['Please', 'Sorry', 'Goodbye'], 0, 'Please = تکایە.'),
        Q('وەڵامی “Thank you”؟', ['You are welcome', 'Good night', 'Excuse me'], 0, 'You are welcome وەڵامی سوپاسە.'),
        Q('بۆ عەذرخواهی چی دەڵێیت؟', ['Sorry', 'Please', 'Welcome'], 0, 'Sorry = ببورە.')
      ],
      [C('hello', 'سڵاو', '/həˈloʊ/', 'Hello, my friend.', 'سڵاو هاوڕێکەم.'), C('please', 'تکایە', '/pliːz/', 'Please sit down.', 'تکایە دابنیشە.')]
    ),

    L(59, 'm15', 'پێداچوونەوە: ژمارە و کات', 'seven / Monday / half past six', 'فێرخواز ژمارە، ڕۆژ و کات پێداچوونەوە دەکات.', 8,
      [
        T('Numbers', 'seven / twenty / hundred', '/ˈsev.ən, ˈtwen.ti, ˈhʌn.drəd/', 'ژمارەکانی بنەڕەتی.', 'Seven days in a week.', 'حەوت ڕۆژ لە هەفتەیەکدا.'),
        T('Time', 'Monday / at eight / half past six', '/ˈmʌn.deɪ, æt eɪt, hɑːf pɑːst sɪks/', 'ڕۆژ و کات.', 'Class is at eight on Monday.', 'پۆل دووشەممە لە هەشتە.')
      ],
      [D('Monday', 'دووشەممە', 'M-O-N-D-A-Y')],
      [
        Q('“seven” چ ژمارەیە؟', ['7', '11', '70'], 0, 'seven = ٧.'),
        Q('“half past six” واتە؟', ['شەش و نیوە', 'شەش و چارەک', 'حەوت'], 0, 'half past six = شەش و نیوە.'),
        Q('پێش کاتژمێر کام ئامراز؟', ['at', 'on', 'in'], 0, 'at بۆ کاتژمێر.')
      ],
      [C('seven', 'حەوت', '/ˈsev.ən/', 'Seven days in a week.', 'حەوت ڕۆژ لە هەفتەیەکدا.'), C('Monday', 'دووشەممە', '/ˈmʌn.deɪ/', 'Monday is the first day.', 'دووشەممە یەکەم ڕۆژە.')]
    ),

    L(60, 'm15', 'پێداچوونەوەی کۆتایی A0', 'be / have / go / want / mini-dialogue', 'فێرخواز ئامادەیی A0 بۆ A1 پێداچوونەوە دەکات.', 9,
      [
        T('Core verbs', 'I am / I have / I go / I want', '/aɪ æm, aɪ hæv, aɪ ɡoʊ, aɪ wɑːnt/', 'کردارە بنەڕەتییەکان.', 'I am a student. I have a book. I go to school. I want water.', 'من قوتابیم. کتێبم هەیە. دەچم بۆ قوتابخانە. ئاوم دەوێت.'),
        T('Mini-dialogue', 'Hello. How are you? / I am fine. And you?', '/həˈloʊ, haʊ ɑːr juː/', 'گفتوگۆی سادە.', 'Hello. How are you? I am fine, thank you.', 'سڵاو. چۆنی؟ باشم، سوپاس.')
      ],
      [D('want', 'ویستن', 'W-A-N-T')],
      [
        Q('“I ___ a student.”', ['am', 'have', 'go'], 0, 'I am a student دروستە.'),
        Q('“I ___ water.”', ['want', 'am', 'go'], 0, 'I want water = ئاوم دەوێت.'),
        Q('وەڵامی “How are you?”', ['I am fine', 'I have fine', 'I go fine'], 0, 'I am fine وەڵامی دروستە.')
      ],
      [C('go', 'چوون', '/ɡoʊ/', 'I go to school.', 'دەچم بۆ قوتابخانە.'), C('want', 'ویستن', '/wɑːnt/', 'I want a book.', 'کتێبێکم دەوێت.')]
    )
  ];

  /* Derive prerequisites & lookup */
  LESSONS.forEach((l, i) => {
    l.unlockAfter = i > 0 ? LESSONS[i - 1].id : null;
    l.prerequisites = i > 0 ? [LESSONS[i - 1].id] : [];
  });
  const LESSON_BY_ID = {};
  LESSONS.forEach((l) => { LESSON_BY_ID[l.id] = l; });
  const LESSON_INDEX = {};
  LESSONS.forEach((l, i) => { LESSON_INDEX[l.id] = i; });

  /* ========================================================================
     4) State normalisation, accounts, progress
     ======================================================================== */
  function emptyProgress() {
    return {
      lessons: {},
      xp: 0,
      streak: 0,
      lastStudyDate: null,
      dailyDate: todayKey(),
      dailyXP: 0,
      totalMinutes: 0,
      dailyGoal: 50
    };
  }
  function emptySrs() { return { cards: {} }; }
  function emptyAccount() {
    return {
      id: uid(),
      fullName: '',
      method: 'local',
      email: null,
      phone: null,
      pass: null,
      pin: null,
      recovery: null,
      passkey: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      progress: emptyProgress(),
      srs: emptySrs(),
      log: [],
      settings: { tts: true, slowRate: 0.62, normalRate: 0.92, lastSection: 'a0' },
      certificate: { issuedAt: null, score: null }
    };
  }
  function normalizeProgress(src) {
    const out = emptyProgress();
    const srcLessons = (src && typeof src.lessons === 'object') ? src.lessons : {};
    for (let i = 0; i < LESSONS.length; i++) {
      const l = LESSONS[i];
      const p = srcLessons[l.id];
      if (!p || typeof p !== 'object') break;
      const best = Number(p.bestScore);
      if (!isFinite(best) || best < l.passThreshold) break;
      out.lessons[l.id] = {
        completed: true,
        bestScore: clamp(Math.round(best), 0, 100),
        attempts: Math.max(1, parseInt(p.attempts, 10) || 1),
        lastAt: Number(p.lastAt) || Date.now()
      };
    }
    out.xp = Math.max(0, Math.round(Number(src && src.xp) || 0));
    out.streak = Math.max(0, Math.round(Number(src && src.streak) || 0));
    out.lastStudyDate = typeof (src && src.lastStudyDate) === 'string' ? src.lastStudyDate : null;
    out.dailyDate = typeof (src && src.dailyDate) === 'string' ? src.dailyDate : todayKey();
    out.dailyXP = Math.max(0, Math.round(Number(src && src.dailyXP) || 0));
    out.totalMinutes = Math.max(0, Math.round(Number(src && src.totalMinutes) || 0));
    out.dailyGoal = clamp(Math.round(Number(src && src.dailyGoal) || 50), 10, 200);
    return out;
  }
  function normalizeSrs(src) {
    const out = emptySrs();
    const cards = (src && typeof src.cards === 'object') ? src.cards : {};
    Object.keys(cards).forEach((key) => {
      const parts = key.split('::');
      if (parts.length !== 2) return;
      const lesson = LESSON_BY_ID[parts[0]];
      const idx = parseInt(parts[1], 10);
      if (!lesson || !lesson.cards || !lesson.cards[idx]) return;
      const c = cards[key];
      if (!c || typeof c !== 'object') return;
      out.cards[key] = {
        id: key,
        lessonId: lesson.id,
        en: lesson.cards[idx].en,
        ku: lesson.cards[idx].ku,
        ipa: lesson.cards[idx].ipa,
        ex: lesson.cards[idx].ex,
        exKu: lesson.cards[idx].exKu,
        due: Number(c.due) || Date.now(),
        interval: Math.max(0, Number(c.interval) || 0),
        ease: clamp(Number(c.ease) || 2.5, 1.3, 3.2),
        reps: Math.max(0, Math.round(Number(c.reps) || 0)),
        lapses: Math.max(0, Math.round(Number(c.lapses) || 0)),
        createdAt: Number(c.createdAt) || Date.now()
      };
    });
    return out;
  }
  function normalizeAccount(a) {
    if (!a || typeof a !== 'object') return null;
    const base = emptyAccount();
    base.id = typeof a.id === 'string' && a.id ? a.id : uid();
    base.fullName = String(a.fullName || '').trim().slice(0, 80);
    base.method = ['local', 'email', 'phone', 'passkey', 'pin', 'imported'].indexOf(a.method) >= 0 ? a.method : 'local';
    base.email = a.email ? String(a.email).toLowerCase().slice(0, 160) : null;
    base.phone = a.phone ? String(a.phone).slice(0, 20) : null;
    base.pass = a.pass && typeof a.pass === 'object' ? a.pass : null;
    base.pin = a.pin && typeof a.pin === 'object' ? a.pin : null;
    base.recovery = a.recovery && typeof a.recovery === 'object' ? a.recovery : null;
    base.passkey = a.passkey && typeof a.passkey === 'object' ? a.passkey : null;
    base.createdAt = Number(a.createdAt) || Date.now();
    base.updatedAt = Number(a.updatedAt) || Date.now();
    base.progress = normalizeProgress(a.progress);
    base.srs = normalizeSrs(a.srs);
    base.log = Array.isArray(a.log) ? a.log.slice(-MAX_LOG) : [];
    base.settings = Object.assign(base.settings, (a.settings && typeof a.settings === 'object') ? a.settings : {});
    base.certificate = Object.assign(base.certificate, (a.certificate && typeof a.certificate === 'object') ? a.certificate : {});
    return base;
  }
  function loadState() {
    const raw = store.read();
    if (!raw) return;
    const data = safeJson(raw, null);
    if (!data || !Array.isArray(data.accounts)) { store.backupCorrupt(raw); return; }
    const accounts = data.accounts.map(normalizeAccount).filter(Boolean);
    state = {
      version: 1,
      accounts: accounts,
      activeAccountId: (typeof data.activeAccountId === 'string' && accounts.some((a) => a.id === data.activeAccountId)) ? data.activeAccountId : null,
      guest: null,
      meta: (data.meta && typeof data.meta === 'object') ? data.meta : { createdAt: Date.now() }
    };
  }
  function saveState() {
    const ok = store.write({
      version: 1,
      accounts: state.accounts,
      activeAccountId: state.activeAccountId,
      meta: state.meta
    });
    if (!ok && !storageWarned) {
      storageWarned = true;
      setTimeout(() => toast('پاشەکەوتنی ناوخۆیی سەرکەوتوو نەبوو. شوێنی پاشەکەوتنی وێبگەڕەکەت بپشکنە.', 'warn'), 0);
    }
    return ok;
  }
  function getActive() {
    if (state.activeAccountId) {
      const a = state.accounts.find((x) => x.id === state.activeAccountId);
      if (a) return a;
    }
    return state.guest || null;
  }
  function isRegistered(a) {
    return !!(a && !a.isGuest && state.accounts.some((x) => x.id === a.id));
  }
  function createGuest() {
    const g = emptyAccount();
    g.id = 'guest';
    g.isGuest = true;
    g.fullName = 'میوان';
    g.method = 'guest';
    g.progress.dailyGoal = 20;
    g.log = [];
    return g;
  }
  function log(account, type, detail) {
    if (!account) return;
    if (!Array.isArray(account.log)) account.log = [];
    account.log.push({ at: Date.now(), type: String(type || ''), detail: String(detail == null ? '' : detail) });
    if (account.log.length > MAX_LOG) account.log.splice(0, account.log.length - MAX_LOG);
  }

  /* ========================================================================
     5) Hashing, WebAuthn, phone/OTP helpers
     ======================================================================== */
  async function hashWithSalt(secret, saltB64, algo, iterations) {
    const text = String(secret);
    const it = iterations || 80000;
    if (window.crypto && crypto.subtle && te) {
      try {
        const salt = unb64(saltB64);
        if (algo === 'PBKDF2') {
          const key = await crypto.subtle.importKey('raw', te.encode(text), 'PBKDF2', false, ['deriveBits']);
          const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: it, hash: 'SHA-256' }, key, 256);
          return { algo: 'PBKDF2-SHA256', iterations: it, salt: saltB64, hash: b64(bits) };
        }
        if (algo === 'SHA-256') {
          const digest = await crypto.subtle.digest('SHA-256', te.encode(saltB64 + ':' + text));
          return { algo: 'SHA-256', salt: saltB64, hash: b64(digest) };
        }
      } catch (e) {}
    }
    return { algo: 'FNV-1a', salt: saltB64, hash: fnv1a(saltB64 + ':' + text) };
  }
  async function makeCredential(secret) {
    const salt = randomSalt();
    if (window.crypto && crypto.subtle) {
      try { return await hashWithSalt(secret, salt, 'PBKDF2', 80000); } catch (e) {}
      try { return await hashWithSalt(secret, salt, 'SHA-256'); } catch (e) {}
    }
    return await hashWithSalt(secret, salt, 'FNV');
  }
  function timingSafeEqual(a, b) {
    const x = String(a || '');
    const y = String(b || '');
    let diff = x.length ^ y.length;
    const len = Math.max(x.length, y.length);
    for (let i = 0; i < len; i++) diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0);
    return diff === 0;
  }
  async function verifyCredential(secret, cred) {
    if (!cred || !cred.algo || !cred.salt || !cred.hash) return false;
    const algo = cred.algo === 'PBKDF2-SHA256' ? 'PBKDF2' : (cred.algo === 'SHA-256' ? 'SHA-256' : 'FNV');
    const out = await hashWithSalt(secret, cred.salt, algo, cred.iterations || 80000);
    return timingSafeEqual(out.hash, cred.hash);
  }

  function passkeySupported() {
    return !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
  }
  async function createPasskey(fullName) {
    if (!passkeySupported()) throw new Error('passkey-unsupported');
    const challenge = randBytes(32);
    const userId = randBytes(16);
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge: challenge,
        rp: { name: 'Zanvo Institution', id: location.hostname || 'localhost' },
        user: { id: userId, name: 'zanvo-' + uid(), displayName: String(fullName || 'Zanvo') },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'preferred' },
        timeout: 60000,
        attestation: 'none'
      }
    });
    if (!cred || !cred.rawId) throw new Error('passkey-cancelled');
    return { credentialId: b64url(cred.rawId), createdAt: Date.now() };
  }
  async function verifyPasskey(account) {
    if (!passkeySupported() || !account.passkey || !account.passkey.credentialId) throw new Error('passkey-unavailable');
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: randBytes(32),
        allowCredentials: [{ type: 'public-key', id: unb64url(account.passkey.credentialId) }],
        userVerification: 'preferred',
        timeout: 60000
      }
    });
    if (!assertion) throw new Error('passkey-cancelled');
    return true;
  }

  function normalizeIraqPhone(input) {
    let s = String(input || '').replace(/[\s\-()]/g, '');
    if (s.indexOf('+964') === 0) s = s.slice(4);
    else if (s.indexOf('00964') === 0) s = s.slice(5);
    else if (s.indexOf('964') === 0) s = s.slice(3);
    else if (s.indexOf('0') === 0) s = s.slice(1);
    if (/^7\d{9}$/.test(s)) return '+964' + s;
    return null;
  }
  function formatIraqPhone(phone) {
    const s = String(phone || '').replace('+964', '');
    if (/^7\d{9}$/.test(s)) return '+964 ' + s.slice(0, 3) + ' ' + s.slice(3, 6) + ' ' + s.slice(6);
    return phone || '';
  }

  /* ========================================================================
     6) Validation
     ======================================================================== */
  function validateFullName(value) {
    const name = String(value || '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) return 'ناوی تەواو دەبێت لانیکەم ٢ پیت بێت.';
    if (name.length > 80) return 'ناوی تەواو زۆر درێژە؛ تکایە کورتی بکەرەوە.';
    if (!/^[\p{L}\p{M}\s'’\-]+$/u.test(name)) return 'ناوی تەواو تەنها پیت و بۆشایی دەگرێتەوە.';
    return null;
  }
  function validateEmail(value) {
    const s = String(value || '').trim().toLowerCase();
    if (!s) return 'ئیمەیڵ بنووسە.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'شێوەی ئیمەیڵ دروست نییە.';
    return null;
  }
  function validatePassword(value) {
    const s = String(value || '');
    if (s.length < 6) return 'وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت.';
    if (s.length > 128) return 'وشەی نهێنی زۆر درێژە.';
    return null;
  }
  function validatePin(value) {
    const s = String(value || '').trim();
    if (!/^\d{4,6}$/.test(s)) return 'کۆدی PIN دەبێت ٤ تا ٦ ژمارە بێت.';
    return null;
  }
  function validatePhone(value) {
    if (!normalizeIraqPhone(value)) return 'ژمارەی مۆبایل بە شێوەی +964 7XX XXX XXXX بنووسە.';
    return null;
  }

  /* ========================================================================
     7) Auth operations
     ======================================================================== */
  function findByEmail(email) {
    const e = String(email || '').trim().toLowerCase();
    return state.accounts.find((a) => String(a.email || '').toLowerCase() === e) || null;
  }
  function findByPhone(phone) {
    const p = normalizeIraqPhone(phone);
    return state.accounts.find((a) => a.phone === p) || null;
  }
  function adoptGuestProgress(account) {
    if (!state.guest || !account) return;
    const g = state.guest;
    for (let i = 0; i < Math.min(GUEST_LIMIT, LESSONS.length); i++) {
      const l = LESSONS[i];
      const p = g.progress.lessons[l.id];
      if (!p || !p.completed || p.bestScore < l.passThreshold) break;
      account.progress.lessons[l.id] = {
        completed: true,
        bestScore: p.bestScore,
        attempts: p.attempts || 1,
        lastAt: p.lastAt || Date.now()
      };
    }
    account.progress.xp = Math.max(account.progress.xp, g.progress.xp || 0);
    account.progress.totalMinutes = Math.max(account.progress.totalMinutes, g.progress.totalMinutes || 0);
    log(account, 'lesson', 'پێشکەوتنی میوان گوازرایەوە');
  }
  function activateAccount(account) {
    state.activeAccountId = account.id;
    state.guest = null;
    account.updatedAt = Date.now();
    log(account, 'signin', methodLabel(account));
    saveState();
    ui.gateOpen = false;
    ui.gateMode = 'methods';
    ui.method = null;
    ui.formError = null;
    ui.pendingOTP = null;
    ui.section = account.settings.lastSection || 'a0';
    render();
  }
  function registerLocalAccount(fullName) {
    const nameErr = validateFullName(fullName);
    if (nameErr) throw new Error(nameErr);
    const a = emptyAccount();
    a.fullName = String(fullName).trim().replace(/\s+/g, ' ');
    a.method = 'local';
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    log(a, 'register', 'پڕۆفایلی ناوخۆیی');
    adoptGuestProgress(a);
    state.accounts.push(a);
    activateAccount(a);
    return a;
  }
  async function registerEmailAccount(fullName, email, password, password2) {
    const nameErr = validateFullName(fullName);
    if (nameErr) throw new Error(nameErr);
    const emailErr = validateEmail(email);
    if (emailErr) throw new Error(emailErr);
    const passErr = validatePassword(password);
    if (passErr) throw new Error(passErr);
    if (String(password) !== String(password2)) throw new Error('وشەی نهێنی و دووبارەکردنەوەی وەک یەک نین.');
    if (findByEmail(email)) throw new Error('ئەم ئیمەیڵە پێشتر تۆمارکراوە.');
    const a = emptyAccount();
    a.fullName = String(fullName).trim().replace(/\s+/g, ' ');
    a.method = 'email';
    a.email = String(email).trim().toLowerCase();
    a.pass = await makeCredential(password);
    const recoveryCode = randomRecovery();
    a.recovery = await makeCredential(recoveryCode);
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    log(a, 'register', 'ئیمەیڵ');
    adoptGuestProgress(a);
    state.accounts.push(a);
    saveState();
    return { account: a, recoveryCode: recoveryCode };
  }
  async function registerPhoneAccount(fullName, phone) {
    const nameErr = validateFullName(fullName);
    if (nameErr) throw new Error(nameErr);
    const phoneErr = validatePhone(phone);
    if (phoneErr) throw new Error(phoneErr);
    const p = normalizeIraqPhone(phone);
    if (findByPhone(p)) throw new Error('ئەم ژمارەیە پێشتر تۆمارکراوە.');
    const a = emptyAccount();
    a.fullName = String(fullName).trim().replace(/\s+/g, ' ');
    a.method = 'phone';
    a.phone = p;
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    log(a, 'register', 'مۆبایل');
    adoptGuestProgress(a);
    state.accounts.push(a);
    activateAccount(a);
    return a;
  }
  async function registerPinAccount(fullName, pin, pin2) {
    const nameErr = validateFullName(fullName);
    if (nameErr) throw new Error(nameErr);
    const pinErr = validatePin(pin);
    if (pinErr) throw new Error(pinErr);
    if (String(pin) !== String(pin2)) throw new Error('کۆدی PIN و دووبارەکردنەوەی وەک یەک نین.');
    const a = emptyAccount();
    a.fullName = String(fullName).trim().replace(/\s+/g, ' ');
    a.method = 'pin';
    a.pin = await makeCredential(String(pin));
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    log(a, 'register', 'PIN');
    adoptGuestProgress(a);
    state.accounts.push(a);
    activateAccount(a);
    return a;
  }
  async function registerPasskeyAccount(fullName, pin, pin2) {
    const nameErr = validateFullName(fullName);
    if (nameErr) throw new Error(nameErr);
    const pinErr = validatePin(pin);
    if (pinErr) throw new Error(pinErr);
    if (String(pin) !== String(pin2)) throw new Error('کۆدی PIN و دووبارەکردنەوەی وەک یەک نین.');
    if (!passkeySupported()) throw new Error('Passkey لەسەر ئەم ئامێرە بەردەست نییە؛ بە PIN تۆمار بکە.');
    const pk = await createPasskey(fullName);
    const a = emptyAccount();
    a.fullName = String(fullName).trim().replace(/\s+/g, ' ');
    a.method = 'passkey';
    a.pin = await makeCredential(String(pin));
    a.passkey = pk;
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    log(a, 'register', 'Passkey');
    adoptGuestProgress(a);
    state.accounts.push(a);
    activateAccount(a);
    return a;
  }
  function enterGuest() {
    state.guest = createGuest();
    state.activeAccountId = null;
    ui.gateOpen = false;
    ui.section = 'a0';
    ui.gateMode = 'methods';
    render();
  }
  function signInLocal(account) {
    activateAccount(account);
  }
  async function signInWithPassword(account, password) {
    if (!account || !account.pass) throw new Error('ئەم هەژمارە وشەی نهێنیی ناوخۆیی نییە.');
    const ok = await verifyCredential(password, account.pass);
    if (!ok) throw new Error('وشەی نهێنی دروست نییە.');
    activateAccount(account);
  }
  async function signInWithPin(account, pin) {
    if (!account || !account.pin) throw new Error('PIN بۆ ئەم هەژمارە دانەنراوە.');
    const ok = await verifyCredential(String(pin), account.pin);
    if (!ok) throw new Error('کۆدی PIN دروست نییە.');
    activateAccount(account);
  }
  async function signInWithPasskey(account) {
    if (!account || !account.passkey) throw new Error('Passkey بۆ ئەم هەژمارە دانەنراوە.');
    await verifyPasskey(account);
    activateAccount(account);
  }
  async function recoverWithCode(email, code, newPass, newPass2) {
    const a = findByEmail(email);
    if (!a) throw new Error('هەژمارێک بەم ئیمەیڵە نەدۆزرایەوە.');
    if (!a.recovery) throw new Error('کۆدی گەڕانەوە بۆ ئەم هەژمارە بەردەست نییە.');
    const ok = await verifyCredential(code, a.recovery);
    if (!ok) throw new Error('کۆدی گەڕانەوە دروست نییە.');
    const passErr = validatePassword(newPass);
    if (passErr) throw new Error(passErr);
    if (String(newPass) !== String(newPass2)) throw new Error('وشەی نهێنی و دووبارەکردنەوەی وەک یەک نین.');
    a.pass = await makeCredential(newPass);
    a.updatedAt = Date.now();
    log(a, 'pass', 'وشەی نهێنی بە کۆدی گەڕانەوە نوێکرایەوە');
    saveState();
    activateAccount(a);
    return a;
  }
  function signOut() {
    const acc = getActive();
    if (acc && !acc.isGuest) log(acc, 'signout', '');
    state.activeAccountId = null;
    state.guest = null;
    saveState();
    ui.gateOpen = true;
    ui.gateMode = 'methods';
    ui.method = null;
    ui.formError = null;
    ui.pendingOTP = null;
    ui.section = 'a0';
    render();
  }

  /* ========================================================================
     8) Progress, strict lock engine
     ======================================================================== */
  function isLessonCompleted(lesson, account) {
    if (!lesson || !account) return false;
    const p = account.progress && account.progress.lessons ? account.progress.lessons[lesson.id] : null;
    return !!(p && p.completed && Number(p.bestScore) >= lesson.passThreshold);
  }
  function completedPrefixCount(account) {
    if (!account || !account.progress) return 0;
    let n = 0;
    for (let i = 0; i < LESSONS.length; i++) {
      if (isLessonCompleted(LESSONS[i], account)) n++;
      else break;
    }
    return n;
  }
  function isUnlocked(lesson, account) {
    if (!lesson || !account) return false;
    const idx = LESSON_INDEX[lesson.id];
    if (idx === undefined || idx < 0) return false;
    if (account.isGuest && idx >= GUEST_LIMIT) return false;
    return idx < completedPrefixCount(account) + 1;
  }
  function nextLesson(account) {
    const n = completedPrefixCount(account);
    return n < LESSONS.length ? LESSONS[n] : null;
  }
  function updateStreak(account) {
    if (!account || !account.progress) return;
    const today = todayKey();
    const last = account.progress.lastStudyDate;
    if (!last) account.progress.streak = 1;
    else if (last === today) { /* no change */ }
    else {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      account.progress.streak = (last === todayKey(y)) ? (account.progress.streak || 0) + 1 : 1;
    }
    account.progress.lastStudyDate = today;
  }
  function completeLesson(account, lesson, score) {
    if (!account || !lesson) throw new Error('داتای وانە بەردەست نییە.');
    if (!isUnlocked(lesson, account)) throw new Error('ئەم وانەیە قوفڵکراوە؛ سەرەتا وانەی پێشوو تەواو بکە.');
    const s = clamp(Math.round(Number(score) || 0), 0, 100);
    if (s < lesson.passThreshold) throw new Error('نمرە لە سنووری پاس کەمترە.');
    const today = todayKey();
    const prev = account.progress.lessons[lesson.id];
    const first = !(prev && prev.completed);
    account.progress.lessons[lesson.id] = {
      completed: true,
      bestScore: Math.max(prev ? Number(prev.bestScore) || 0 : 0, s),
      attempts: (prev ? Number(prev.attempts) || 0 : 0) + 1,
      lastAt: Date.now()
    };
    const xpGain = first ? (20 + Math.round(s / 20)) : Math.max(2, Math.round(s / 20));
    account.progress.xp = (account.progress.xp || 0) + xpGain;
    if (account.progress.dailyDate !== today) {
      account.progress.dailyDate = today;
      account.progress.dailyXP = 0;
    }
    account.progress.dailyXP = (account.progress.dailyXP || 0) + xpGain;
    if (first) account.progress.totalMinutes = (account.progress.totalMinutes || 0) + (lesson.minutes || 0);
    updateStreak(account);
    SRS.addLessonCards(account, lesson);
    log(account, 'lesson', lesson.id + ' • ' + s + '%');
    const allDone = completedPrefixCount(account) >= LESSONS.length;
    if (allDone) {
      account.certificate = { issuedAt: Date.now(), score: averageBestScore(account) };
      log(account, 'certificate', 'A0');
    }
    account.updatedAt = Date.now();
    saveState();
    return { first: first, xpGain: xpGain, allDone: allDone };
  }
  function averageBestScore(account) {
    let sum = 0;
    let n = 0;
    LESSONS.forEach((l) => {
      const p = account.progress.lessons[l.id];
      if (p && p.completed) { sum += Number(p.bestScore) || 0; n++; }
    });
    return n ? Math.round(sum / n) : 0;
  }

  /* ========================================================================
     9) SRS engine
     ======================================================================== */
  const SRS = {
    addLessonCards(account, lesson) {
      if (!account || !lesson || !Array.isArray(lesson.cards)) return;
      if (!account.srs || !account.srs.cards) account.srs = emptySrs();
      lesson.cards.forEach((c, idx) => {
        const key = lesson.id + '::' + idx;
        if (account.srs.cards[key]) return;
        account.srs.cards[key] = {
          id: key,
          lessonId: lesson.id,
          en: c.en,
          ku: c.ku,
          ipa: c.ipa,
          ex: c.ex,
          exKu: c.exKu,
          due: Date.now(),
          interval: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          createdAt: Date.now()
        };
      });
    },
    dueCards(account) {
      if (!account || !account.srs || !account.srs.cards) return [];
      const now = Date.now();
      return Object.keys(account.srs.cards)
        .map((k) => account.srs.cards[k])
        .filter((c) => c && Number(c.due) <= now)
        .sort((a, b) => (a.due || 0) - (b.due || 0));
    },
    grade(account, cardId, grade) {
      if (!account || !cardId || !account.srs || !account.srs.cards[cardId]) return null;
      const c = account.srs.cards[cardId];
      const now = Date.now();
      let interval = Number(c.interval) || 0;
      let ease = Number(c.ease) || 2.5;
      c.reps = (Number(c.reps) || 0) + 1;
      if (grade === 'again') {
        c.lapses = (Number(c.lapses) || 0) + 1;
        interval = 0;
        ease = Math.max(1.3, ease - 0.2);
        c.due = now + 10 * 60 * 1000;
      } else if (grade === 'hard') {
        interval = interval > 0 ? Math.max(1, Math.round(interval * 1.2)) : 1;
        ease = Math.max(1.3, ease - 0.15);
        c.due = now + interval * 86400000;
      } else if (grade === 'easy') {
        interval = interval > 0 ? Math.max(3, Math.round(interval * ease * 1.3)) : 3;
        ease = Math.min(3.2, ease + 0.15);
        c.due = now + interval * 86400000;
      } else {
        interval = interval > 0 ? Math.max(1, Math.round(interval * ease)) : 1;
        c.due = now + interval * 86400000;
      }
      c.interval = interval;
      c.ease = ease;
      log(account, 'review', cardId + ' • ' + grade);
      account.updatedAt = Date.now();
      saveState();
      return c;
    }
  };

  /* ========================================================================
     10) Backup / import
     ======================================================================== */
  function backupPayload(account) {
    return {
      app: 'Zanvo Institution',
      version: 1,
      curriculum: 'a0i-60',
      exportedAt: new Date().toISOString(),
      note: 'وشەی نهێنی، PIN، کۆدی گەڕانەوە و Passkey لەم پاشەکەوتەدا نییە.',
      profile: {
        fullName: account.fullName,
        method: account.method,
        createdAt: account.createdAt,
        settings: account.settings,
        progress: account.progress,
        srs: account.srs,
        certificate: account.certificate,
        log: (account.log || []).slice(-100)
      }
    };
  }
  function downloadJson(filename, obj) {
    try {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} a.remove(); }, 500);
      return true;
    } catch (e) { return false; }
  }
  function importBackup(data) {
    if (!data || data.app !== 'Zanvo Institution' || !data.profile) {
      throw new Error('فایلی پاشەکەوت دروست نییە یان لەم وەشانە نەناسرێت.');
    }
    const p = data.profile;
    const nameErr = validateFullName(p.fullName);
    if (nameErr) throw new Error(nameErr);
    const a = emptyAccount();
    a.fullName = String(p.fullName).trim().replace(/\s+/g, ' ');
    a.method = 'imported';
    a.createdAt = Date.now();
    a.updatedAt = Date.now();
    a.progress = normalizeProgress(p.progress);
    a.srs = normalizeSrs(p.srs);
    a.settings = Object.assign(a.settings, (p.settings && typeof p.settings === 'object') ? p.settings : {});
    a.log = Array.isArray(p.log) ? p.log.slice(-100) : [];
    log(a, 'import', 'پاشەکەوت هێنرا');
    const allDone = completedPrefixCount(a) >= LESSONS.length;
    a.certificate = allDone ? { issuedAt: Date.now(), score: averageBestScore(a) } : { issuedAt: null, score: null };
    state.accounts.push(a);
    activateAccount(a);
    return a;
  }

  /* ========================================================================
     11) UI state
     ======================================================================== */
  let ui = {
    gateOpen: false,
    gateMode: 'methods', // methods | form | signin | recover | recovery-code
    method: null,
    formError: null,
    pendingOTP: null,
    pendingRegistration: null,
    signInAccountId: null,
    recoveryCode: null,
    pendingAccountId: null,
    section: 'a0',
    lesson: null,
    srs: null,
    lab: null,
    lexicon: { query: '', module: 'all' },
    dossierError: null,
    dossierNotice: null,
    editingName: false,
    showPinForm: false,
    showPasswordForm: false
  };

  function resetGateState() {
    ui.formError = null;
    ui.pendingOTP = null;
    ui.pendingRegistration = null;
    ui.signInAccountId = null;
    ui.recoveryCode = null;
    ui.pendingAccountId = null;
  }
  function openGate(mode) {
    ui.gateOpen = true;
    ui.gateMode = mode || 'methods';
    ui.method = null;
    resetGateState();
    render();
  }
  function closeGate() {
    if (!getActive()) return;
    ui.gateOpen = false;
    render();
  }
  function openLesson(id) {
    const acc = getActive();
    const l = LESSON_BY_ID[id];
    if (!acc || !l) return;
    if (!isUnlocked(l, acc)) {
      if (acc.isGuest && LESSON_INDEX[id] >= GUEST_LIMIT) toast('ئەم وانەیە بۆ میوان قوفڵکراوە. بۆ بەردەوامبوون تۆمار بکە.', 'warn');
      else toast('ئەم وانەیە قوفڵکراوە؛ سەرەتا وانەی پێشوو تەواو بکە و تاقیکردنەوەکەی ببە.', 'warn');
      return;
    }
    ui.lesson = {
      id: id,
      stage: 'study', // study | drill | quiz | result
      drillIndex: 0,
      drillValue: '',
      drillChecked: false,
      drillError: null,
      drillAnswerShown: false,
      quizIndex: 0,
      answers: [],
      score: 0,
      passed: false,
      result: null
    };
    render();
  }

  /* ========================================================================
     12) Icons & labels
     ======================================================================== */
  const ICONS = {
    door: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 21V4h11v17M8 21V7h5v14M16 12h3"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.2"/><path d="M5 20c0-3.4 3.1-5.5 7-5.5s7 2.1 7 5.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10 18.5h4"/></svg>',
    key: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="15" r="3"/><path d="m10.5 12.5 8-8M15 8l2 2M17 6l2 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/></svg>',
    wave: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h2l2-6 3 12 3-9 2 6 2-3h4"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    sound: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 6 12 12M18 6 6 18"/></svg>'
  };
  function icon(name, size) {
    const svg = ICONS[name] || ICONS.book;
    return svg.replace('width="20"', 'width="' + (size || 20) + '"').replace('height="20"', 'height="' + (size || 20) + '"');
  }
  function methodLabel(account) {
    if (!account) return '';
    const m = account.isGuest ? 'guest' : account.method;
    return {
      local: 'پڕۆفایلی ناوخۆیی',
      email: 'ئیمەیڵ',
      phone: 'مۆبایل',
      passkey: 'Passkey',
      pin: 'PIN',
      imported: 'گێڕدراوە',
      guest: 'میوان'
    }[m] || 'ناوخۆیی';
  }
  function methodGlyph(account) {
    if (!account) return '—';
    const m = account.isGuest ? 'guest' : account.method;
    return { local: 'ن', email: 'ئ', phone: 'ژ', passkey: 'P', pin: 'P', imported: 'گ', guest: 'م' }[m] || 'ن';
  }
  function initials(name) {
    const parts = String(name || 'Zanvo').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'Z';
    const a = parts[0].charAt(0);
    const b = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return (a + b).toUpperCase();
  }
  function logLabel(type) {
    return {
      register: 'تۆماربوون',
      signin: 'چوونەژوورەوە',
      signout: 'دەرچوون',
      lesson: 'وانە تەواوکرا',
      review: 'پێداچوونەوە',
      backup: 'پاشەکەوت',
      import: 'هێنان',
      pin: 'PIN',
      pass: 'وشەی نهێنی',
      name: 'ناو گۆڕدرا',
      certificate: 'بڕوانامە',
      guest: 'میوان'
    }[type] || type;
  }

  /* ========================================================================
     13) CSS (institutional / editorial dark)
     ======================================================================== */
  const CSS = `
:host {
  --zv-bg:#0a0e13; --zv-surface:#10161d; --zv-surface-2:#141c25; --zv-surface-3:#18222c;
  --zv-ink:#e9eef4; --zv-muted:#97a6b5; --zv-faint:#6f7e8c;
  --zv-border:#25313d; --zv-border-strong:#344454;
  --zv-accent:#b9a37a; --zv-accent-ink:#141a20; --zv-accent-soft:rgba(185,163,122,.12);
  --zv-ok:#7fa88a; --zv-warn:#c2a36b; --zv-danger:#b46a6a;
  --zv-radius:8px; --zv-radius-lg:12px; --zv-max:760px;
  --zv-font:'Vazirmatn','Noto Naskh Arabic','Segoe UI',Tahoma,sans-serif;
  --zv-latin:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;
  position:fixed; inset:0; z-index:100005; pointer-events:none; direction:rtl;
  font-family:var(--zv-font); color:var(--zv-ink); background:transparent;
  -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale;
}
:host, :host * { box-sizing:border-box; }
button, input, textarea, select { font-family:inherit; }
button { cursor:pointer; }
button:disabled { cursor:not-allowed; }
.zv-layer { position:fixed; inset:0; pointer-events:none; }
.zv-layer.open { pointer-events:auto; background:var(--zv-bg); overflow:hidden; display:flex; flex-direction:column; }
.zv-launcher { position:fixed; left:16px; bottom:calc(16px + env(safe-area-inset-bottom)); width:46px; height:46px; border-radius:50%; border:1px solid var(--zv-border-strong); background:var(--zv-surface); color:var(--zv-accent); font-family:var(--zv-latin); font-weight:700; font-size:12px; letter-spacing:.04em; pointer-events:auto; box-shadow:0 2px 10px rgba(0,0,0,.35); }
.zv-launcher.hidden { display:none; }
.zv-shell { display:flex; flex-direction:column; height:100dvh; background:var(--zv-bg); color:var(--zv-ink); }
.zv-top { flex:0 0 auto; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 18px; border-bottom:1px solid var(--zv-border); background:var(--zv-surface); padding-top:calc(14px + env(safe-area-inset-top)); }
.zv-brand { display:flex; flex-direction:column; line-height:1.25; }
.zv-brand strong { font-family:var(--zv-latin); font-size:14px; letter-spacing:.16em; font-weight:700; color:var(--zv-ink); }
.zv-brand span { font-size:11px; color:var(--zv-muted); }
.zv-top-actions { display:flex; align-items:center; gap:8px; }
.zv-status { display:inline-flex; align-items:center; gap:6px; font-size:11px; color:var(--zv-muted); border:1px solid var(--zv-border); border-radius:999px; padding:5px 10px; background:var(--zv-bg); }
.zv-dot { width:6px; height:6px; border-radius:50%; background:var(--zv-ok); display:inline-block; }
.zv-dot.warn { background:var(--zv-warn); }
.zv-content { flex:1; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; }
.zv-container { max-width:var(--zv-max); margin:0 auto; width:100%; padding:22px 18px 32px; }
.zv-bottom { flex:0 0 auto; display:flex; background:var(--zv-surface); border-top:1px solid var(--zv-border); padding-bottom:env(safe-area-inset-bottom); }
.zv-bottom button { flex:1; background:transparent; border:0; color:var(--zv-muted); padding:9px 2px 10px; display:flex; flex-direction:column; align-items:center; gap:3px; font-size:10px; font-weight:600; border-top:2px solid transparent; }
.zv-bottom button.active { color:var(--zv-accent); border-top-color:var(--zv-accent); }
.zv-bottom button svg { width:19px; height:19px; }
.zv-h1 { font-size:clamp(22px,4.4vw,30px); line-height:1.35; margin:0 0 8px; font-weight:700; letter-spacing:-.01em; }
.zv-h2 { font-size:18px; line-height:1.45; margin:26px 0 10px; font-weight:700; }
.zv-h3 { font-size:15px; line-height:1.5; margin:0 0 6px; font-weight:700; }
.zv-sub { color:var(--zv-muted); font-size:13px; line-height:1.9; margin:0; }
.zv-muted { color:var(--zv-muted); }
.zv-small { font-size:11px; line-height:1.7; }
.zv-latin, .zv-en, .zv-ipa { font-family:var(--zv-latin); direction:ltr; text-align:left; }
.zv-card { background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:var(--zv-radius-lg); padding:18px; margin-bottom:14px; }
.zv-card.tight { padding:14px; }
.zv-card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
.zv-row { display:flex; align-items:center; gap:10px; }
.zv-row.between { justify-content:space-between; }
.zv-grid { display:grid; gap:10px; }
.zv-grid.two { grid-template-columns:repeat(2,minmax(0,1fr)); }
.zv-grid.three { grid-template-columns:repeat(3,minmax(0,1fr)); }
@media (max-width:520px) { .zv-grid.two, .zv-grid.three { grid-template-columns:1fr; } }
.zv-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; border:1px solid transparent; border-radius:999px; padding:10px 18px; background:var(--zv-accent); color:var(--zv-accent-ink); font-size:13px; font-weight:700; line-height:1.2; transition:transform .1s ease, opacity .1s ease; }
.zv-btn:active { transform:scale(.98); }
.zv-btn.secondary { background:var(--zv-bg); color:var(--zv-ink); border-color:var(--zv-border-strong); }
.zv-btn.ghost { background:transparent; color:var(--zv-muted); border-color:transparent; }
.zv-btn.danger { background:transparent; color:var(--zv-danger); border-color:var(--zv-danger); }
.zv-btn.small { padding:7px 12px; font-size:12px; }
.zv-btn.block { width:100%; }
.zv-btn:disabled { opacity:.45; }
.zv-link { background:transparent; border:0; color:var(--zv-accent); font-size:12px; padding:4px 0; text-decoration:underline; text-underline-offset:3px; }
.zv-badge { display:inline-flex; align-items:center; gap:5px; border:1px solid var(--zv-border); border-radius:999px; padding:4px 9px; font-size:10px; color:var(--zv-muted); background:var(--zv-bg); }
.zv-badge.ok { color:var(--zv-ok); border-color:rgba(127,168,138,.4); }
.zv-badge.warn { color:var(--zv-warn); border-color:rgba(194,163,107,.4); }
.zv-avatar { width:44px; height:44px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:var(--zv-surface-3); border:1px solid var(--zv-border-strong); color:var(--zv-accent); font-family:var(--zv-latin); font-weight:700; font-size:14px; flex:0 0 auto; }
.zv-progress { height:4px; background:var(--zv-surface-3); border-radius:999px; overflow:hidden; margin:10px 0; }
.zv-progress > i { display:block; height:100%; background:var(--zv-accent); transition:width .3s ease; }
.zv-divider { height:1px; background:var(--zv-border); margin:18px 0; border:0; }
.zv-list { display:flex; flex-direction:column; gap:8px; }
.zv-item { display:flex; align-items:flex-start; gap:12px; padding:13px 14px; background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:var(--zv-radius); text-align:right; width:100%; color:var(--zv-ink); }
button.zv-item { cursor:pointer; }
button.zv-item:active { transform:scale(.995); }
.zv-item.locked { opacity:.55; }
.zv-item.done { border-color:rgba(127,168,138,.45); }
.zv-item .zv-ic { width:32px; height:32px; display:flex; align-items:center; justify-content:center; border-radius:8px; background:var(--zv-surface-3); color:var(--zv-muted); flex:0 0 auto; }
.zv-item.done .zv-ic { color:var(--zv-ok); }
.zv-item.locked .zv-ic { color:var(--zv-faint); }
.zv-item-body { flex:1; min-width:0; }
.zv-item-title { font-size:13px; font-weight:700; line-height:1.55; }
.zv-item-sub { font-size:11px; color:var(--zv-muted); line-height:1.7; margin-top:2px; }
.zv-item-end { flex:0 0 auto; font-size:11px; color:var(--zv-muted); align-self:center; }
.zv-field { display:flex; flex-direction:column; gap:6px; margin-bottom:14px; }
.zv-label { font-size:12px; color:var(--zv-muted); }
.zv-input { width:100%; background:var(--zv-bg); border:1px solid var(--zv-border-strong); border-radius:var(--zv-radius); color:var(--zv-ink); padding:11px 12px; font-size:14px; line-height:1.5; outline:none; }
.zv-input:focus { border-color:var(--zv-accent); box-shadow:0 0 0 2px var(--zv-accent-soft); }
.zv-input.ltr { direction:ltr; text-align:left; font-family:var(--zv-latin); }
.zv-help { font-size:11px; color:var(--zv-faint); line-height:1.7; }
.zv-error { border:1px solid rgba(180,106,106,.45); background:rgba(180,106,106,.08); color:#d9a3a3; border-radius:var(--zv-radius); padding:10px 12px; font-size:12px; line-height:1.8; margin-bottom:12px; }
.zv-notice { border:1px solid rgba(194,163,107,.35); background:rgba(194,163,107,.07); color:#d8c09a; border-radius:var(--zv-radius); padding:10px 12px; font-size:12px; line-height:1.8; margin-bottom:12px; }
.zv-empty { text-align:center; padding:44px 16px; color:var(--zv-muted); font-size:13px; line-height:2; }
.zv-tabs { display:flex; gap:6px; overflow-x:auto; padding:2px 0 12px; -webkit-overflow-scrolling:touch; }
.zv-tabs button { flex:0 0 auto; border:1px solid var(--zv-border); background:var(--zv-surface); color:var(--zv-muted); border-radius:999px; padding:7px 13px; font-size:12px; }
.zv-tabs button.active { border-color:var(--zv-accent); color:var(--zv-accent); background:var(--zv-accent-soft); }
.zv-gate { min-height:100%; overflow-y:auto; background:radial-gradient(1100px 520px at 85% -10%, rgba(185,163,122,.07), transparent 60%), var(--zv-bg); padding:28px 16px 40px; display:flex; justify-content:center; align-items:flex-start; }
.zv-gate-card { width:100%; max-width:580px; background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:14px; padding:26px 22px; }
.zv-gate-brand { display:flex; align-items:baseline; gap:10px; margin-bottom:18px; }
.zv-gate-brand strong { font-family:var(--zv-latin); letter-spacing:.18em; font-size:14px; color:var(--zv-ink); }
.zv-gate-brand span { font-size:10px; color:var(--zv-muted); letter-spacing:.12em; }
.zv-method-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:18px 0; }
@media (max-width:520px) { .zv-method-grid { grid-template-columns:1fr; } }
.zv-method { display:flex; align-items:flex-start; gap:11px; padding:14px; background:var(--zv-bg); border:1px solid var(--zv-border); border-radius:var(--zv-radius); text-align:right; color:var(--zv-ink); width:100%; }
.zv-method:hover { border-color:var(--zv-border-strong); }
.zv-method .zv-ic { color:var(--zv-accent); flex:0 0 auto; }
.zv-method strong { display:block; font-size:13px; margin-bottom:3px; }
.zv-method span { display:block; font-size:11px; color:var(--zv-muted); line-height:1.7; }
.zv-method.guest { border-style:dashed; }
.zv-account-list { display:flex; flex-direction:column; gap:8px; margin:12px 0; }
.zv-account { display:flex; align-items:center; gap:12px; padding:12px 14px; background:var(--zv-bg); border:1px solid var(--zv-border); border-radius:var(--zv-radius); width:100%; text-align:right; color:var(--zv-ink); }
.zv-account .zv-avatar { width:38px; height:38px; font-size:12px; }
.zv-account-body { flex:1; min-width:0; }
.zv-account-name { font-size:13px; font-weight:700; }
.zv-account-meta { font-size:10px; color:var(--zv-muted); margin-top:2px; }
.zv-step { display:flex; align-items:center; gap:6px; font-size:10px; color:var(--zv-faint); margin:6px 0 14px; }
.zv-step span.on { color:var(--zv-accent); }
.zv-topic { background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:var(--zv-radius); padding:14px; margin-bottom:10px; }
.zv-topic-title { font-size:12px; color:var(--zv-muted); margin-bottom:4px; }
.zv-topic-en { font-family:var(--zv-latin); direction:ltr; text-align:left; font-size:16px; font-weight:700; line-height:1.4; }
.zv-topic-ipa { font-family:var(--zv-latin); direction:ltr; text-align:left; color:var(--zv-accent); font-size:12px; margin-top:2px; }
.zv-topic-ku { font-size:12px; color:var(--zv-muted); line-height:1.9; margin-top:6px; }
.zv-topic-ex { border-top:1px dashed var(--zv-border); margin-top:9px; padding-top:9px; font-size:12px; line-height:1.8; }
.zv-topic-ex .zv-en { font-weight:600; }
.zv-audio-row { display:flex; gap:6px; margin-top:8px; flex-wrap:wrap; }
.zv-audio-row button { border:1px solid var(--zv-border); background:var(--zv-bg); color:var(--zv-muted); border-radius:999px; padding:5px 10px; font-size:11px; display:inline-flex; align-items:center; gap:5px; }
.zv-audio-row button svg { width:14px; height:14px; }
.zv-quiz-opt { display:block; width:100%; text-align:right; padding:12px 14px; margin-bottom:8px; background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:var(--zv-radius); color:var(--zv-ink); font-size:14px; line-height:1.6; }
.zv-quiz-opt.ltr { direction:ltr; text-align:left; font-family:var(--zv-latin); }
.zv-quiz-opt.correct { border-color:rgba(127,168,138,.7); background:rgba(127,168,138,.1); }
.zv-quiz-opt.wrong { border-color:rgba(180,106,106,.7); background:rgba(180,106,106,.1); }
.zv-quiz-opt:disabled { cursor:default; }
.zv-result { text-align:center; padding:18px 0 8px; }
.zv-result .zv-score { font-family:var(--zv-latin); font-size:42px; font-weight:700; color:var(--zv-accent); line-height:1; }
.zv-result .zv-result-label { font-size:13px; color:var(--zv-muted); margin-top:6px; }
.zv-srs-card { background:var(--zv-surface); border:1px solid var(--zv-border-strong); border-radius:var(--zv-radius-lg); padding:28px 20px; text-align:center; margin-bottom:14px; }
.zv-srs-front { font-family:var(--zv-latin); font-size:28px; font-weight:700; line-height:1.3; }
.zv-srs-back { border-top:1px dashed var(--zv-border); margin-top:16px; padding-top:16px; }
.zv-srs-back .zv-srs-ku { font-size:18px; font-weight:700; }
.zv-srs-back .zv-srs-ex { font-size:12px; color:var(--zv-muted); line-height:1.9; margin-top:8px; }
.zv-srs-actions { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; }
.zv-srs-actions button { padding:10px 4px; border-radius:var(--zv-radius); border:1px solid var(--zv-border); background:var(--zv-surface); color:var(--zv-ink); font-size:11px; }
.zv-srs-actions button.again { border-color:rgba(180,106,106,.5); color:#d9a3a3; }
.zv-srs-actions button.easy { border-color:rgba(127,168,138,.5); color:var(--zv-ok); }
.zv-cert { border:1px solid var(--zv-accent); border-radius:10px; padding:24px 18px; text-align:center; background:linear-gradient(180deg, rgba(185,163,122,.05), transparent); }
.zv-cert h3 { font-family:var(--zv-latin); letter-spacing:.18em; font-size:13px; color:var(--zv-accent); margin:0 0 8px; }
.zv-cert .zv-cert-name { font-size:22px; font-weight:700; margin:10px 0 4px; }
.zv-cert .zv-cert-meta { font-size:11px; color:var(--zv-muted); line-height:2; }
.zv-stat-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
@media (min-width:560px) { .zv-stat-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
.zv-stat { background:var(--zv-surface); border:1px solid var(--zv-border); border-radius:var(--zv-radius); padding:13px; }
.zv-stat .v { font-family:var(--zv-latin); font-size:20px; font-weight:700; color:var(--zv-ink); }
.zv-stat .l { font-size:10px; color:var(--zv-muted); margin-top:2px; }
.zv-log { max-height:260px; overflow-y:auto; -webkit-overflow-scrolling:touch; }
.zv-log-row { display:flex; justify-content:space-between; gap:10px; padding:8px 0; border-bottom:1px solid var(--zv-border); font-size:11px; color:var(--zv-muted); }
.zv-log-row:last-child { border-bottom:0; }
.zv-toast { position:fixed; left:50%; bottom:calc(76px + env(safe-area-inset-bottom)); transform:translateX(-50%); background:var(--zv-surface-3); border:1px solid var(--zv-border-strong); color:var(--zv-ink); border-radius:999px; padding:10px 16px; font-size:12px; line-height:1.6; z-index:100020; pointer-events:none; max-width:90vw; text-align:center; }
.zv-toast.warn { border-color:rgba(194,163,107,.55); color:#d8c09a; }
.zv-toast.error { border-color:rgba(180,106,106,.55); color:#d9a3a3; }
.zv-hidden { display:none !important; }
`;
  /* ========================================================================
     14) Render helpers
     ======================================================================== */
  function toast(msg, type) {
    let el = shadowRoot ? shadowRoot.getElementById('zv-toast') : null;
    if (!el) {
      if (!shadowRoot) return;
      el = document.createElement('div');
      el.id = 'zv-toast';
      el.className = 'zv-toast';
      shadowRoot.appendChild(el);
    }
    el.textContent = String(msg || '');
    el.className = 'zv-toast' + (type === 'warn' ? ' warn' : type === 'error' ? ' error' : '');
    el.style.display = 'block';
    clearTimeout(toast.__t);
    toast.__t = setTimeout(() => { if (el) el.style.display = 'none'; }, 3600);
  }
  function speak(text, rate) {
    const acc = getActive();
    if (acc && acc.settings && acc.settings.tts === false) {
      toast('دەنگ لە ڕێکخستنەکاندا کوژاوەتەوە.', 'warn');
      return;
    }
    if (!text || !('speechSynthesis' in window)) {
      toast('خوێندنەوەی دەنگی لەسەر ئەم ئامێرە بەردەست نییە.', 'warn');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = Number(rate) || 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('خوێندنەوە سەرکەوتوو نەبوو.', 'error'); }
  }

  function progressBar(pct) {
    return '<div class="zv-progress"><i style="width:' + clamp(Math.round(pct), 0, 100) + '%"></i></div>';
  }
  function statusDot(acc) {
    if (!acc) return '<span class="zv-dot"></span>';
    return '<span class="zv-dot' + (acc.isGuest ? ' warn' : '') + '"></span>';
  }
  function accountCard(acc, opts) {
    const o = opts || {};
    const guest = !!acc.isGuest;
    return '<button type="button" class="zv-account" data-action="' + (o.action || 'account-pick') + '" data-id="' + esc(acc.id) + '">' +
      '<span class="zv-avatar">' + esc(methodGlyph(acc)) + '</span>' +
      '<span class="zv-account-body"><span class="zv-account-name">' + esc(acc.fullName || (guest ? 'میوان' : 'بێ ناو')) + '</span>' +
      '<span class="zv-account-meta">' + esc(methodLabel(acc)) + (guest ? ' • پیشاندانی سنووردار' : ' • ' + esc(fmtDate(acc.createdAt))) + '</span></span>' +
      '<span class="zv-item-end">' + (o.end || '') + '</span>' +
      '</button>';
  }
  function sectionHead(title, sub) {
    return '<h1 class="zv-h1">' + esc(title) + '</h1>' + (sub ? '<p class="zv-sub">' + esc(sub) + '</p>' : '');
  }

  /* ========================================================================
     15) Gate render
     ======================================================================== */
  function renderGate() {
    if (ui.gateMode === 'form' && ui.method) return renderGateForm();
    if (ui.gateMode === 'signin') return renderGateSignInList();
    if (ui.gateMode === 'recover') return renderGateRecover();
    if (ui.gateMode === 'recovery-code') return renderGateRecoveryCode();
    return renderGateMethods();
  }
  function renderGateMethods() {
    const active = getActive();
    const accounts = state.accounts.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    let existing = '';
    if (accounts.length) {
      existing = '<hr class="zv-divider"><h2 class="zv-h2">هەژماری ئێستا</h2><div class="zv-account-list">' +
        accounts.map((a) => accountCard(a, { end: a.id === state.activeAccountId ? 'چالاک' : '' })).join('') +
        '</div><button type="button" class="zv-btn secondary block" data-action="gate-method" data-method="new">دروستکردنی هەژماری نوێ</button>';
    }
    const methods = [
      { id: 'local', ic: 'user', t: 'ناو + پڕۆفایلی ناوخۆیی', d: 'بێ وشەی نهێنی؛ خێراترین شێوە. پێشکەوتن لەسەر ئەم ئامێرە دەمێنێتەوە.' },
      { id: 'email', ic: 'mail', t: 'ئیمەیڵ + وشەی نهێنی', d: 'پاراستنی ناوخۆیی بە hash؛ کۆدی گەڕانەوە وەک یەدەگ.' },
      { id: 'phone', ic: 'phone', t: 'ژمارەی مۆبایل', d: 'فۆرماتی +964؛ کۆدی پشکنینی نمایشی لەسەر ئەم ئامێرە.' },
      { id: 'passkey', ic: 'key', t: 'Passkey / PIN', d: 'پشکنینی خێرای ئامێر؛ PIN وەک یەدەگی پاراستن.' },
      { id: 'guest', ic: 'door', t: 'میوان / پیشاندانی سنووردار', d: 'تەنها سەرەتای ڕێگا؛ پێشکەوتن هەڵنەگیراوە تا تۆمار دەبیت.', guest: true }
    ];
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      '<div class="zv-gate-brand"><strong>ZANVO</strong><span>INSTITUTIONAL A0</span></div>' +
      sectionHead('دەروازەی فێربوونی A0', 'تۆماربوون یان چوونەژوورەوە بۆ ڕێگای فەرمیی A0. هەموو داتاکان لەسەر ئەم ئامێرە دەمێننەوە.') +
      (active ? '<div class="zv-notice">تۆ ئێستا بە <strong>' + esc(active.fullName || 'میوان') + '</strong> چوویتە ژوورەوە. دەتوانیت هەژمار بگۆڕیت یان بەردەوام بیت.</div>' +
        '<div class="zv-row" style="margin-bottom:14px"><button type="button" class="zv-btn secondary" data-action="close-gate">گەڕانەوە بۆ ئەپ</button></div>' : '') +
      existing +
      '<h2 class="zv-h2">شێوازی تۆماربوون</h2>' +
      '<div class="zv-method-grid">' +
      methods.map((m) =>
        '<button type="button" class="zv-method' + (m.guest ? ' guest' : '') + '" data-action="gate-method" data-method="' + m.id + '">' +
        '<span class="zv-ic">' + icon(m.ic) + '</span><span><strong>' + esc(m.t) + '</strong><span>' + esc(m.d) + '</span></span></button>'
      ).join('') +
      '</div>' +
      '<p class="zv-small zv-muted">بە بەردەوامبوون، تۆ پشتڕاست دەکەیتەوە کە ئەم ئامێرە تایبەتە بە خۆت و دەتوانیت پاشەکەوتن هەڵبگریت.</p>' +
      '</div></div>';
  }
  function renderGateForm() {
    const m = ui.method;
    const err = ui.formError ? '<div class="zv-error">' + esc(ui.formError) + '</div>' : '';
    let title = '';
    let desc = '';
    let form = '';
    if (m === 'local') {
      title = 'پڕۆفایلی ناوخۆیی';
      desc = 'تەنها ناوەکەت پێویستە. پێشکەوتنت لەسەر ئەم ئامێرە دەمێنێتەوە.';
      form = '<form data-form="gate-register" data-method="local">' +
        field('fullName', 'ناوی تەواو', 'text', 'ناوی تەواوت بنووسە', 'name') +
        '<button type="submit" class="zv-btn block">دروستکردنی پڕۆفایل</button></form>';
    } else if (m === 'email') {
      title = 'تۆماربوون بە ئیمەیڵ';
      desc = 'وشەی نهێنی بە hashی ناوخۆیی پارێزراو دەبێت. کۆدی گەڕانەوە دوای تۆماربوون پیشان دەدرێت.';
      form = '<form data-form="gate-register" data-method="email">' +
        field('fullName', 'ناوی تەواو', 'text', 'ناوی تەواوت بنووسە', 'name') +
        field('email', 'ئیمەیڵ', 'email', 'name@example.com', 'email') +
        field('password', 'وشەی نهێنی', 'password', 'لانیکەم ٦ پیت', 'new-password') +
        field('password2', 'دووبارەکردنەوەی وشەی نهێنی', 'password', 'وشەی نهێنی دووبارە بنووسەوە', 'new-password') +
        '<button type="submit" class="zv-btn block">تۆماربوون</button></form>';
    } else if (m === 'phone') {
      title = 'تۆماربوون بە مۆبایل';
      desc = 'ژمارە بە فۆرماتی عێراق (+964). کۆدی پشکنین لەسەر ئەم ئامێرە نمایش دەکرێت؛ ئەمە وەشانی ناوخۆییە.';
      if (ui.pendingOTP) {
        form = '<form data-form="gate-verify-otp">' +
          field('fullName', 'ناوی تەواو', 'text', '', 'name', ui.pendingRegistration ? ui.pendingRegistration.fullName : '') +
          field('phone', 'ژمارەی مۆبایل', 'tel', '+964 7XX XXX XXXX', 'tel', ui.pendingRegistration ? ui.pendingRegistration.phone : '') +
          '<div class="zv-notice">کۆدی پشکنین: <strong class="zv-latin" style="font-size:18px">' + esc(ui.pendingOTP.code) + '</strong><br>کۆدەکە لەسەر ئەم ئامێرە پیشان دەدرێت و ٥ خولەک بەسەردەچێت.</div>' +
          field('otp', 'کۆدی پشکنین', 'text', '٦ ژمارە', 'one-time-code', '', 'zv-input ltr') +
          '<div class="zv-row"><button type="submit" class="zv-btn">پشکنین و تەواوکردن</button>' +
          '<button type="button" class="zv-btn secondary" data-action="send-otp">ناردنی کۆدی نوێ</button></div></form>';
      } else {
        form = '<form data-form="gate-send-otp">' +
          field('fullName', 'ناوی تەواو', 'text', 'ناوی تەواوت بنووسە', 'name') +
          field('phone', 'ژمارەی مۆبایل', 'tel', '+964 7XX XXX XXXX', 'tel') +
          '<p class="zv-help">پێشگریش: 077 / 078 / 075 / 074 / 053. ژمارە بە شێوەی +964 7XX XXX XXXX دەنووسرێت.</p>' +
          '<button type="submit" class="zv-btn block">ناردنی کۆدی پشکنین</button></form>';
      }
    } else if (m === 'passkey') {
      title = 'Passkey / PIN';
      desc = 'ئەگەر ئامێرەکەت Passkey پشتگیری بکات، پشکنینی خێرا دەکرێت. PIN هەمیشە وەک یەدەگ دەمێنێتەوە.';
      const supported = passkeySupported();
      form = '<form data-form="gate-register" data-method="passkey">' +
        field('fullName', 'ناوی تەواو', 'text', 'ناوی تەواوت بنووسە', 'name') +
        field('pin', 'کۆدی PIN (٤–٦ ژمارە)', 'password', '••••', 'new-password', '', 'zv-input ltr') +
        field('pin2', 'دووبارەکردنەوەی PIN', 'password', '••••', 'new-password', '', 'zv-input ltr') +
        (supported ? '' : '<div class="zv-notice">Passkey لەسەر ئەم ئامێرە بەردەست نییە. دەتوانیت بە PIN تۆمار بکەیت.</div>') +
        '<button type="submit" class="zv-btn block"' + (supported ? '' : ' disabled') + '>تۆمارکردن بە Passkey</button>' +
        '<button type="button" class="zv-btn secondary block" data-action="gate-method" data-method="pin" style="margin-top:8px">تۆمارکردن بە PIN</button>' +
        '</form>';
    } else if (m === 'pin') {
      title = 'PINی خێرا';
      desc = 'کۆدێکی ٤ تا ٦ ژمارەیی بۆ چوونەژوورەوەی خێرا.';
      form = '<form data-form="gate-register" data-method="pin">' +
        field('fullName', 'ناوی تەواو', 'text', 'ناوی تەواوت بنووسە', 'name') +
        field('pin', 'کۆدی PIN (٤–٦ ژمارە)', 'password', '••••', 'new-password', '', 'zv-input ltr') +
        field('pin2', 'دووبارەکردنەوەی PIN', 'password', '••••', 'new-password', '', 'zv-input ltr') +
        '<button type="submit" class="zv-btn block">تۆماربوون بە PIN</button></form>';
    } else if (m === 'guest') {
      title = 'چوونەژوورەوە وەک میوان';
      desc = 'تەنها سەرەتا ڕێگای A0 دەتوانیت ببینیت. پێشکەوتن هەڵنەگیراوە و دوای نوێکردنەوەی لاپەڕە ون دەبێت.';
      form = '<div class="zv-notice">میوان ناتوانێت پێشکەوتن پاشەکەوت بکات، بڕوانامە بگرێت یان پاشەکەوت هەناردە بکات. بۆ بەردەوامبوون، دواتر تۆمار بکە.</div>' +
        '<button type="button" class="zv-btn block" data-action="guest-enter">چوونەژوورەوە وەک میوان</button>';
    }
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      '<div class="zv-row between" style="margin-bottom:14px"><button type="button" class="zv-link" data-action="gate-back">گەڕانەوە بۆ شێوازەکان</button>' + (getActive() ? '<button type="button" class="zv-link" data-action="close-gate">داخستن</button>' : '') + '</div>' +
      sectionHead(title, desc) + err + form +
      '</div></div>';
  }
  function field(name, label, type, placeholder, autocomplete, value, cls) {
    return '<label class="zv-field"><span class="zv-label">' + esc(label) + '</span>' +
      '<input class="' + (cls || 'zv-input') + (type === 'email' || type === 'tel' || type === 'password' ? ' ltr' : '') + '" type="' + esc(type) + '" name="' + esc(name) + '" placeholder="' + esc(placeholder || '') + '"' +
      (autocomplete ? ' autocomplete="' + esc(autocomplete) + '"' : '') +
      (type === 'tel' ? ' inputmode="tel" dir="ltr"' : '') +
      (type === 'password' ? ' dir="ltr"' : '') +
      (value ? ' value="' + esc(value) + '"' : '') +
      '></label>';
  }
  function renderGateSignInList() {
    const accounts = state.accounts.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      '<div class="zv-row between" style="margin-bottom:14px"><button type="button" class="zv-link" data-action="gate-back">گەڕانەوە</button>' + (getActive() ? '<button type="button" class="zv-link" data-action="close-gate">داخستن</button>' : '') + '</div>' +
      sectionHead('چوونەژوورەوە', 'هەژمارێک هەڵبژێرە بۆ چوونەژوورەوە.') +
      (accounts.length ? '<div class="zv-account-list">' + accounts.map((a) => accountCard(a, { action: 'account-pick' })).join('') + '</div>' :
        '<div class="zv-empty">هیچ هەژمارێکی ناوخۆیی نییە.<br><button type="button" class="zv-btn" data-action="gate-method" data-method="local">دروستکردنی هەژمار</button></div>') +
      '<button type="button" class="zv-btn secondary block" data-action="gate-methods" style="margin-top:10px">دروستکردنی هەژماری نوێ</button>' +
      '<button type="button" class="zv-btn ghost block" data-action="guest-enter" style="margin-top:6px">بەردەوامبوون وەک میوان</button>' +
      '</div></div>';
  }
  function renderGateSignInAccount(acc) {
    const err = ui.formError ? '<div class="zv-error">' + esc(ui.formError) + '</div>' : '';
    let form = '';
    if (acc.method === 'email') {
      form = '<form data-form="signin-email">' +
        field('password', 'وشەی نهێنی', 'password', 'وشەی نهێنی', 'current-password') +
        '<button type="submit" class="zv-btn block">چوونەژوورەوە</button>' +
        '<button type="button" class="zv-link" data-action="recover-open" data-id="' + esc(acc.id) + '" style="margin-top:10px">وشەی نهێنیم لەبیر چووە؟</button></form>';
    } else if (acc.method === 'phone') {
      if (ui.pendingOTP) {
        form = '<div class="zv-notice">کۆدی پشکنین: <strong class="zv-latin" style="font-size:18px">' + esc(ui.pendingOTP.code) + '</strong><br>کۆدەکە ٥ خولەک بەسەردەچێت.</div>' +
          '<form data-form="signin-otp">' + field('otp', 'کۆدی پشکنین', 'text', '٦ ژمارە', 'one-time-code', '', 'zv-input ltr') +
          '<div class="zv-row"><button type="submit" class="zv-btn">پشکنین</button><button type="button" class="zv-btn secondary" data-action="send-otp" data-id="' + esc(acc.id) + '">کۆدی نوێ</button></div></form>';
      } else {
        form = '<button type="button" class="zv-btn block" data-action="send-otp" data-id="' + esc(acc.id) + '">ناردنی کۆدی پشکنین</button>';
      }
    } else if (acc.method === 'passkey') {
      form = '<button type="button" class="zv-btn block" data-action="signin-passkey" data-id="' + esc(acc.id) + '">پشکنین بە Passkey</button>';
      if (acc.pin) form += '<div class="zv-divider"></div><form data-form="signin-pin">' + field('pin', 'یان PIN', 'password', '••••', 'current-password', '', 'zv-input ltr') + '<button type="submit" class="zv-btn secondary block">چوونەژوورەوە بە PIN</button></form>';
    } else {
      form = '<button type="button" class="zv-btn block" data-action="signin-local" data-id="' + esc(acc.id) + '">چوونەژوورەوە</button>';
      if (acc.pin) form += '<div class="zv-divider"></div><form data-form="signin-pin">' + field('pin', 'یان PIN', 'password', '••••', 'current-password', '', 'zv-input ltr') + '<button type="submit" class="zv-btn secondary block">چوونەژوورەوە بە PIN</button></form>';
    }
    if (acc.method !== 'passkey' && acc.pin) {
      form += '<div class="zv-divider"></div><form data-form="signin-pin">' + field('pin', 'یان بە PIN', 'password', '••••', 'current-password', '', 'zv-input ltr') + '<button type="submit" class="zv-btn secondary block">چوونەژوورەوە بە PIN</button></form>';
    }
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      '<div class="zv-row between" style="margin-bottom:14px"><button type="button" class="zv-link" data-action="gate-signin">گەڕانەوە بۆ هەژمارەکان</button>' + (getActive() ? '<button type="button" class="zv-link" data-action="close-gate">داخستن</button>' : '') + '</div>' +
      '<div class="zv-row" style="margin-bottom:16px"><span class="zv-avatar">' + esc(methodGlyph(acc)) + '</span><div><h1 class="zv-h1" style="font-size:20px;margin:0">' + esc(acc.fullName) + '</h1><p class="zv-sub" style="font-size:11px">' + esc(methodLabel(acc)) + ' • ' + esc(fmtDate(acc.createdAt)) + '</p></div></div>' +
      err + form + '</div></div>';
  }
  function renderGateRecover() {
    const err = ui.formError ? '<div class="zv-error">' + esc(ui.formError) + '</div>' : '';
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      '<button type="button" class="zv-link" data-action="gate-signin" style="margin-bottom:14px">گەڕانەوە</button>' +
      sectionHead('گەڕاندنەوەی وشەی نهێنی', 'ئیمەیڵ و کۆدی گەڕانەوە بنووسە. کۆدی گەڕانەوە تەنها لە کاتی تۆماربووندا پیشان دراوە.') + err +
      '<form data-form="recover"><label class="zv-field"><span class="zv-label">ئیمەیڵ</span><input class="zv-input ltr" type="email" name="email" dir="ltr" autocomplete="email"></label>' +
      '<label class="zv-field"><span class="zv-label">کۆدی گەڕانەوە</span><input class="zv-input ltr" type="text" name="code" dir="ltr" placeholder="XXXX-XXXX"></label>' +
      '<label class="zv-field"><span class="zv-label">وشەی نهێنی نوێ</span><input class="zv-input ltr" type="password" name="password" dir="ltr" autocomplete="new-password"></label>' +
      '<label class="zv-field"><span class="zv-label">دووبارەکردنەوەی وشەی نهێنی نوێ</span><input class="zv-input ltr" type="password" name="password2" dir="ltr" autocomplete="new-password"></label>' +
      '<button type="submit" class="zv-btn block">گەڕاندنەوە و چوونەژوورەوە</button></form></div></div>';
  }
  function renderGateRecoveryCode() {
    return '<div class="zv-gate"><div class="zv-gate-card">' +
      sectionHead('کۆدی گەڕانەوە', 'ئەم کۆدە تەنها ئێستا پیشان دەدرێت. لە شوێنێکی پارێزراو هەڵیبگرە؛ بۆ گەڕاندنەوەی وشەی نهێنی پێویستە.') +
      '<div class="zv-notice" style="text-align:center"><strong class="zv-latin" style="font-size:22px;letter-spacing:.08em">' + esc(ui.recoveryCode || '') + '</strong><br><button type="button" class="zv-btn small secondary" data-action="copy-recovery" style="margin-top:8px">کۆپیکردن</button></div>' +
      '<label class="zv-row" style="margin:14px 0"><input type="checkbox" id="zv-recovery-ack"> <span class="zv-small">کۆدەکەم هەڵگرتووە و دەزانم کە دواتر نابینمەوە.</span></label>' +
      '<button type="button" class="zv-btn block" data-action="recovery-continue">تەواوکردن و چوونەژوورەوە</button></div></div>';
  }

  /* ========================================================================
     16) Shell render
     ======================================================================== */
  let shadowRoot = null;
  let hostEl = null;
  let layerEl = null;
  let launcherEl = null;

  function render() {
    if (!shadowRoot) return;
    if (ui.gateOpen) {
      layerEl.className = 'zv-layer open';
      layerEl.innerHTML = renderGate();
      launcherEl.classList.add('hidden');
      return;
    }
    const acc = getActive();
    if (!acc) {
      layerEl.className = 'zv-layer';
      layerEl.innerHTML = '';
      launcherEl.classList.remove('hidden');
      return;
    }
    layerEl.className = 'zv-layer open';
    layerEl.innerHTML = renderShell(acc);
    launcherEl.classList.add('hidden');
  }
  function renderShell(acc) {
    const sections = [
      { id: 'gate', label: 'دەروازە', icon: 'door' },
      { id: 'a0', label: 'A0', icon: 'book' },
      { id: 'lab', label: 'دەنگ', icon: 'wave' },
      { id: 'lexicon', label: 'فەرهەنگ', icon: 'card' },
      { id: 'dossier', label: 'پڕۆفایل', icon: 'chart' }
    ];
    const section = sections.some((s) => s.id === ui.section) ? ui.section : 'a0';
    let content = '';
    if (section === 'gate') content = renderGateSection(acc);
    else if (section === 'a0') content = renderA0Section(acc);
    else if (section === 'lab') content = renderLabSection(acc);
    else if (section === 'lexicon') content = renderLexiconSection(acc);
    else content = renderDossierSection(acc);
    return '<div class="zv-shell">' +
      '<header class="zv-top"><div class="zv-brand"><strong>ZANVO</strong><span>فێربوونی A0 — وەشانی فەرمی</span></div>' +
      '<div class="zv-top-actions"><span class="zv-status">' + statusDot(acc) + esc(acc.fullName || 'میوان') + '</span>' +
      '<button type="button" class="zv-btn ghost small" data-action="open-gate">' + (acc.isGuest ? 'تۆماربوون' : 'هەژمار') + '</button></div></header>' +
      '<main class="zv-content"><div class="zv-container">' + content + '</div></main>' +
      '<nav class="zv-bottom">' + sections.map((s) =>
        '<button type="button" class="' + (s.id === section ? 'active' : '') + '" data-action="nav" data-section="' + s.id + '">' + icon(s.icon) + '<span>' + esc(s.label) + '</span></button>'
      ).join('') + '</nav></div>';
  }

  /* ========================================================================
     17) Section: Gate (authenticated)
     ======================================================================== */
  function renderGateSection(acc) {
    if (acc.isGuest) {
      return sectionHead('دەروازە و تۆماربوون', 'تۆ ئێستا وەک میوان چوویتە ژوورەوە. پێشکەوتنت هەڵنەگیراوە.') +
        '<div class="zv-card"><h3 class="zv-h3">میوان — پیشاندانی سنووردار</h3><p class="zv-sub">دەتوانیت تەنها سەرەتای ڕێگای A0 ببینی. بۆ تەواوکردن، پاشەکەوت، بڕوانامە و پێداچوونەوەی SRS، تۆمار بکە.</p>' +
        '<button type="button" class="zv-btn" data-action="open-gate" style="margin-top:12px">تۆماربوون یان چوونەژوورەوە</button></div>' +
        '<div class="zv-card"><h3 class="zv-h3">سنووری میوان</h3><p class="zv-small zv-muted">میوان تەنها ٣ وانەی یەکەم دەتوانێت تەواو بکات. دوای ئەوە قوفڵ دەبێت تا تۆمار دەبیت.</p></div>';
    }
    return sectionHead('دەروازە و هەژمار', 'ئەم بەشە ڕێکخستنی هەژمار، پاراستن و گۆڕینی هەژمار لەخۆدەگرێت.') +
      '<div class="zv-card"><div class="zv-row"><span class="zv-avatar">' + esc(methodGlyph(acc)) + '</span><div style="flex:1"><h3 class="zv-h3">' + esc(acc.fullName) + '</h3><p class="zv-small zv-muted">' + esc(methodLabel(acc)) + ' • لە ' + esc(fmtDate(acc.createdAt)) + 'ەوە</p></div><span class="zv-badge ok">چالاک</span></div>' +
      '<div class="zv-divider"></div><div class="zv-grid two">' +
      '<button type="button" class="zv-btn secondary" data-action="switch-account">گۆڕینی هەژمار</button>' +
      '<button type="button" class="zv-btn secondary" data-action="edit-name">گۆڕینی ناو</button>' +
      '<button type="button" class="zv-btn secondary" data-action="nav" data-section="dossier">پڕۆفایل و پاشەکەوت</button>' +
      '<button type="button" class="zv-btn danger" data-action="sign-out">دەرچوون</button>' +
      '</div></div>' +
      '<div class="zv-card"><h3 class="zv-h3">ڕێنمایی پاراستن</h3><p class="zv-small zv-muted">ئەم وەشانە ناوخۆییە و هیچ ڕاژەکارێک نییە. وشەی نهێنی، PIN و Passkey تەنها وەک hash لەسەر ئەم ئامێرە دەمێننەوە. بۆ دڵنیایی زیاتر، لە ڕێکخستنەکانی ئامێرەکەت کۆدی پاراستن دابنێ.</p></div>';
  }

  /* ========================================================================
     18) Section: A0 path
     ======================================================================== */
  function renderA0Section(acc) {
    if (ui.lesson) return renderLesson(acc);
    const done = completedPrefixCount(acc);
    const total = LESSONS.length;
    const next = nextLesson(acc);
    const pct = total ? (done / total) * 100 : 0;
    let html = sectionHead('ڕێگای فێربوونی A0', '٦٠ وانی میکرۆی A0 بە قوفڵی ڕیزبەندیی توند. هیچ وانەیەک بەبێ تەواوکردنی پێشوو ناکرێتەوە.') +
      '<div class="zv-card"><div class="zv-row between"><div><span class="zv-badge">' + (acc.isGuest ? 'میوان' : 'فێرخوازی تۆمارکراو') + '</span><div class="zv-small zv-muted" style="margin-top:4px">' + done + ' لە ' + total + ' وانە تەواوکراوە</div></div>' +
      '<button type="button" class="zv-btn small" data-action="open-gate">' + (acc.isGuest ? 'تۆماربوون' : 'هەژمار') + '</button></div>' +
      progressBar(pct) +
      (next ? '<div class="zv-row between"><div><div class="zv-item-title">وانەی داهاتوو: ' + esc(next.title) + '</div><div class="zv-item-sub">' + esc(next.subtitle) + '</div></div><button type="button" class="zv-btn small" data-action="lesson-open" data-id="' + esc(next.id) + '">دەستپێکردن</button></div>' :
        '<div class="zv-notice">هەموو ٦٠ وانەکە تەواو کراوە. بڕوانامەی ناوخۆیی لە پڕۆفایلەکەدا ئامادەیە.</div>') +
      '</div>';
    MODULES.forEach((m) => {
      const lessons = LESSONS.filter((l) => l.moduleId === m.id);
      const moduleDone = lessons.filter((l) => isLessonCompleted(l, acc)).length;
      const allDone = moduleDone === lessons.length;
      html += '<div class="zv-card tight"><div class="zv-card-head"><div><h2 class="zv-h2" style="margin:0 0 4px;font-size:15px">' + esc(m.title) + '</h2><p class="zv-small zv-muted" style="margin:0">' + esc(m.subtitle) + ' • ' + moduleDone + ' لە ' + lessons.length + '</p></div>' +
        '<span class="zv-badge' + (allDone ? ' ok' : '') + '">' + (allDone ? 'تەواو' : 'کراوە/قوفڵ') + '</span></div>' +
        '<div class="zv-list" style="margin-top:10px">' +
        lessons.map((l) => {
          const done = isLessonCompleted(l, acc);
          const unlocked = isUnlocked(l, acc);
          const guestBlocked = acc.isGuest && LESSON_INDEX[l.id] >= GUEST_LIMIT;
          const p = acc.progress.lessons[l.id];
          return '<button type="button" class="zv-item' + (done ? ' done' : '') + (unlocked ? '' : ' locked') + '" data-action="lesson-open" data-id="' + esc(l.id) + '"' + (unlocked ? '' : ' disabled') + '>' +
            '<span class="zv-ic">' + (done ? icon('check') : unlocked ? icon('book') : icon('lock')) + '</span>' +
            '<span class="zv-item-body"><span class="zv-item-title">' + esc(l.title) + '</span><span class="zv-item-sub">' + esc(l.subtitle) + '</span></span>' +
            '<span class="zv-item-end">' + (done ? (p ? p.bestScore + '٪' : 'تەواو') : guestBlocked ? 'میوان' : unlocked ? 'کراوە' : 'قوفڵ') + '</span></button>';
        }).join('') +
        '</div></div>';
    });
    return html;
  }

  /* ========================================================================
     19) Lesson player
     ======================================================================== */
  function renderLesson(acc) {
    const l = LESSON_BY_ID[ui.lesson.id];
    if (!l) { ui.lesson = null; return renderA0Section(acc); }
    if (!isUnlocked(l, acc)) {
      return sectionHead('وانەی قوفڵکراو', 'ئەم وانەیە بەردەست نییە تا وانەی پێشوو تەواو نەبێت.') +
        '<div class="zv-card"><p class="zv-sub">سەرەتا وانەی پێشوو تەواو بکە و تاقیکردنەوەکەی ببە.</p><button type="button" class="zv-btn" data-action="lesson-back">گەڕانەوە بۆ ڕێگا</button></div>';
    }
    const stage = ui.lesson.stage;
    const stepHtml = '<div class="zv-step"><span class="' + (stage === 'study' ? 'on' : '') + '">١ خوێندن</span> • <span class="' + (stage === 'drill' ? 'on' : '') + '">٢ ڕاهێنان</span> • <span class="' + (stage === 'quiz' || stage === 'result' ? 'on' : '') + '">٣ تاقیکردنەوە</span></div>';
    let body = '';
    if (stage === 'study') body = renderStudyStage(l);
    else if (stage === 'drill') body = renderDrillStage(l);
    else if (stage === 'quiz') body = renderQuizStage(l, acc);
    else body = renderResultStage(l, acc);
    return '<div class="zv-row between" style="margin-bottom:10px"><button type="button" class="zv-btn ghost small" data-action="lesson-back">' + icon('arrow') + ' گەڕانەوە</button><span class="zv-badge">A0 • ' + esc(l.id) + '</span></div>' +
      '<h1 class="zv-h1" style="font-size:21px">' + esc(l.title) + '</h1><p class="zv-sub">' + esc(l.subtitle) + '</p>' + stepHtml +
      '<div class="zv-card tight"><span class="zv-badge">ئامانج</span><p class="zv-small zv-muted" style="margin:8px 0 0;line-height:1.9">' + esc(l.objective) + '</p><span class="zv-badge" style="margin-top:8px">سنووری پاس: ' + l.passThreshold + '٪</span></div>' +
      body;
  }
  function audioButtons(text) {
    return '<div class="zv-audio-row">' +
      '<button type="button" data-action="speak" data-text="' + esc(text) + '" data-rate="0.62">' + icon('sound', 14) + ' هێواش</button>' +
      '<button type="button" data-action="speak" data-text="' + esc(text) + '" data-rate="0.92">' + icon('sound', 14) + ' ئاسایی</button>' +
      '</div>';
  }
  function renderStudyStage(l) {
    let html = '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0">خوێندن</h2>';
    l.topics.forEach((t) => {
      html += '<div class="zv-topic"><div class="zv-topic-title">' + esc(t.t) + '</div>' +
        '<div class="zv-topic-en">' + esc(t.en) + '</div>' +
        '<div class="zv-topic-ipa">' + esc(t.ipa) + '</div>' +
        '<div class="zv-topic-ku">' + esc(t.ku) + '</div>' +
        '<div class="zv-topic-ex"><div class="zv-en">' + esc(t.ex) + '</div><div class="zv-small zv-muted">' + esc(t.exKu) + '</div></div>' +
        audioButtons(t.en.split('/')[0].trim()) + '</div>';
    });
    html += '<button type="button" class="zv-btn block" data-action="study-next">دەستپێکردنی ڕاهێنان</button></div>';
    return html;
  }
  function renderDrillStage(l) {
    const d = l.drills[ui.lesson.drillIndex];
    if (!d) { ui.lesson.stage = 'quiz'; return renderQuizStage(l, getActive()); }
    const err = ui.lesson.drillError ? '<div class="zv-error">' + esc(ui.lesson.drillError) + '</div>' : '';
    return '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0">ڕاهێنانی هجێکردن</h2>' +
      '<p class="zv-sub">وشەی ئینگلیزی بۆ ئەم مانایە بنووسە:</p>' +
      '<div class="zv-topic"><div class="zv-topic-title">مانا</div><div class="zv-topic-ku" style="font-size:16px;color:var(--zv-ink)">' + esc(d.ku) + '</div>' +
      (d.hint ? '<div class="zv-small zv-muted" style="margin-top:6px">ڕێنمایی: ' + esc(d.hint) + '</div>' : '') + '</div>' +
      err +
      '<label class="zv-field"><span class="zv-label">وەڵام</span><input id="zv-drill-input" class="zv-input ltr" type="text" dir="ltr" autocomplete="off" spellcheck="false" value="' + esc(ui.lesson.drillValue || '') + '"></label>' +
      '<div class="zv-row">' +
      (ui.lesson.drillChecked ? '<button type="button" class="zv-btn" data-action="drill-next">' + (ui.lesson.drillIndex + 1 < l.drills.length ? 'ڕاهێنانی دواتر' : 'چوون بۆ تاقیکردنەوە') + '</button>' :
        '<button type="button" class="zv-btn" data-action="drill-check">پشکنین</button>') +
      '<button type="button" class="zv-btn secondary" data-action="drill-answer">پیشاندانی وەڵام</button>' +
      '</div>' +
      (ui.lesson.drillChecked ? '<div class="zv-notice" style="margin-top:12px">دروستە. وەڵامی دروست: <strong class="zv-latin">' + esc(d.en) + '</strong></div>' : '') +
      '</div>';
  }
  function renderQuizStage(l, acc) {
    const q = l.quiz[ui.lesson.quizIndex];
    if (!q) { ui.lesson.stage = 'result'; return renderResultStage(l, acc); }
    const answered = ui.lesson.answers.length > ui.lesson.quizIndex;
    const selected = answered ? ui.lesson.answers[ui.lesson.quizIndex] : -1;
    let opts = q.opts.map((opt, i) => {
      let cls = 'zv-quiz-opt' + (isLatin(opt) ? ' ltr' : '');
      if (answered) {
        if (i === q.ans) cls += ' correct';
        else if (i === selected) cls += ' wrong';
      }
      return '<button type="button" class="' + cls + '" data-action="quiz-option" data-index="' + i + '"' + (answered ? ' disabled' : '') + '>' + esc(opt) + '</button>';
    }).join('');
    const feedback = answered ? '<div class="' + (selected === q.ans ? 'zv-notice' : 'zv-error') + '" style="margin-top:10px">' +
      (selected === q.ans ? 'وەڵامی دروست. ' : 'وەڵامی هەڵە. ') + esc(q.why || '') + '</div>' : '';
    return '<div class="zv-card"><div class="zv-row between"><h2 class="zv-h2" style="margin:0">تاقیکردنەوە</h2><span class="zv-badge">' + (ui.lesson.quizIndex + 1) + ' لە ' + l.quiz.length + '</span></div>' +
      (q.audio ? '<div style="margin:12px 0"><button type="button" class="zv-btn secondary" data-action="speak" data-text="' + esc(q.audio) + '" data-rate="0.72">' + icon('sound') + ' گوێ بگرە</button></div>' : '') +
      '<p class="zv-sub" style="color:var(--zv-ink);font-size:15px;line-height:1.9;margin:10px 0 14px">' + esc(q.q) + '</p>' +
      opts + feedback +
      (answered ? '<button type="button" class="zv-btn block" data-action="quiz-next" style="margin-top:12px">' + (ui.lesson.quizIndex + 1 < l.quiz.length ? 'پرسیاری دواتر' : 'بینینی ئەنجام') + '</button>' : '') +
      '</div>';
  }
  function renderResultStage(l, acc) {
    const r = ui.lesson.result || { score: 0, passed: false, gained: 0 };
    const next = nextLesson(acc);
    return '<div class="zv-card"><div class="zv-result"><div class="zv-score">' + r.score + '٪</div><div class="zv-result-label">' + (r.passed ? 'تاقیکردنەوە تەواو کرا' : 'سنووری پاس بەدەست نەهێنرا') + '</div></div>' +
      (r.passed ? '<div class="zv-notice">وانەکە تەواو کرا. خاڵی زیادە: <strong class="zv-latin">+' + esc(r.gained || 0) + '</strong>. ' + (r.first ? 'ئەمە یەکەم تەواوکردنت بوو.' : 'تاکەرەوەت تەواو کرد.') + '</div>' :
        '<div class="zv-error">پێویستە لانیکەم ' + l.passThreshold + '٪ بەدەست بهێنیت. تکایە تاقیکردنەوەکە دووبارە بکەرەوە.</div>') +
      '<div class="zv-row" style="margin-top:12px">' +
      (r.passed && next ? '<button type="button" class="zv-btn" data-action="lesson-open" data-id="' + esc(next.id) + '">وانەی دواتر</button>' : '') +
      (r.passed ? '<button type="button" class="zv-btn secondary" data-action="lesson-back">گەڕانەوە بۆ ڕێگا</button>' : '<button type="button" class="zv-btn" data-action="quiz-retry">دووبارە هەوڵدان</button>') +
      '</div></div>';
  }

  /* ========================================================================
     20) Section: Phonetics lab
     ======================================================================== */
  const LAB_PAIRS = [
    { a: 'ship', b: 'sheep', ipa: '/ʃɪp ~ ʃiːp/', ku: 'کەشتی / مەڕ' },
    { a: 'cat', b: 'cut', ipa: '/kæt ~ kʌt/', ku: 'پشیلە / بڕین' },
    { a: 'bed', b: 'bad', ipa: '/bed ~ bæd/', ku: 'نۆرینگە / خراپ' },
    { a: 'live', b: 'leave', ipa: '/lɪv ~ liːv/', ku: 'ژین / جێهێشتن' },
    { a: 'sit', b: 'seat', ipa: '/sɪt ~ siːt/', ku: 'دانیشتن / کورسی' },
    { a: 'full', b: 'fool', ipa: '/fʊl ~ fuːl/', ku: 'پڕ / گێچەڵ' },
    { a: 'pen', b: 'pan', ipa: '/pen ~ pæn/', ku: 'قەڵەم / مەنگە' },
    { a: 'cheap', b: 'chip', ipa: '/tʃiːp ~ tʃɪp/', ku: 'هەرزان / پارچە' }
  ];
  const LAB_SOUNDS = [
    { ph: '/ɪ/', ex: 'sit, ship, chip', ku: 'بزوێنی کورت، نێوان E و I.' },
    { ph: '/iː/', ex: 'see, sheep, seat', ku: 'بزوێنی درێژ.' },
    { ph: '/æ/', ex: 'cat, bad, pan', ku: 'بزوێنی کورت و کراوە.' },
    { ph: '/e/', ex: 'bed, pen, red', ku: 'بزوێنی کورت.' },
    { ph: '/ʃ/', ex: 'ship, shop, wash', ku: 'دەنگی “ش”.' },
    { ph: '/tʃ/', ex: 'chair, chip, watch', ku: 'دەنگی “چ”.' },
    { ph: '/θ/', ex: 'think, three, mouth', ku: 'THی بێدەنگ.' },
    { ph: '/ð/', ex: 'this, that, mother', ku: 'THی نەرم.' }
  ];
  function initLab(acc) {
    if (ui.lab) return;
    const cards = completedCards(acc);
    ui.lab = {
      pairIndex: 0,
      pairOrder: LAB_PAIRS.map((_, i) => i),
      pairTarget: null,
      pairPlayed: false,
      pairAnswered: null,
      pairChoice: null,
      spellCard: cards.length ? cards[Math.floor(Math.random() * cards.length)] : null,
      spellValue: '',
      spellResult: null
    };
  }
  function completedCards(acc) {
    const out = [];
    LESSONS.forEach((l) => {
      if (!isLessonCompleted(l, acc)) return;
      (l.cards || []).forEach((c, i) => out.push({ key: l.id + '::' + i, en: c.en, ku: c.ku, ipa: c.ipa, ex: c.ex, exKu: c.exKu, lessonId: l.id }));
    });
    return out;
  }
  function renderLabSection(acc) {
    const done = completedPrefixCount(acc);
    if (done < 1) {
      return sectionHead('تاقیگەی دەنگ و پیت', 'ڕاهێنانی گوێگرتن و دەنگ بۆ پاش تەواوکردنی یەکەم وانە دەکرێتەوە.') +
        '<div class="zv-card"><p class="zv-sub">سەرەتا وانەی یەکەم تەواو بکە، پاشان ئەم تاقیگەیە بۆ ڕاهێنانی دەنگ و جیاکردنەوەی وشە ئامادە دەبێت.</p><button type="button" class="zv-btn" data-action="nav" data-section="a0">چوون بۆ ڕێگای A0</button></div>';
    }
    initLab(acc);
    const pair = LAB_PAIRS[ui.lab.pairOrder[ui.lab.pairIndex % ui.lab.pairOrder.length]];
    const pairFeedback = ui.lab.pairAnswered === true ? '<div class="zv-notice">دروستە. ' + esc(pair.ipa) + '</div>' :
      ui.lab.pairAnswered === false ? '<div class="zv-error">وەڵامی هەڵە. دووبارە گوێ بگرە و هەوڵ بدەرەوە.</div>' : '';
    let html = sectionHead('تاقیگەی دەنگ و پیت', 'جیاکردنەوەی دەنگ، جەخت و ڕاهێنانی هجێکردن. ئەم بەشە تەواوکردنی وانەکان زیاد ناکات.') +
      '<div class="zv-card"><div class="zv-row between"><h2 class="zv-h2" style="margin:0">جووتە وەک یەکەکان</h2><span class="zv-badge">' + (ui.lab.pairIndex + 1) + ' لە ' + LAB_PAIRS.length + '</span></div>' +
      '<p class="zv-sub">گوێ بگرە بۆ یەکێک لەم دوو وشەیە، پاشان وشەکە هەڵبژێرە.</p>' +
      '<div class="zv-row" style="margin:12px 0"><button type="button" class="zv-btn" data-action="lab-pair-play">' + icon('sound') + ' گوێگرتن</button>' +
      '<button type="button" class="zv-btn secondary" data-action="speak" data-text="' + esc(pair.a) + '" data-rate="0.72">' + esc(pair.a) + '</button>' +
      '<button type="button" class="zv-btn secondary" data-action="speak" data-text="' + esc(pair.b) + '" data-rate="0.72">' + esc(pair.b) + '</button></div>' +
      '<div class="zv-grid two">' +
      '<button type="button" class="zv-quiz-opt ltr' + (ui.lab.pairAnswered !== null ? (ui.lab.pairChoice === 0 ? (ui.lab.pairAnswered ? ' correct' : ' wrong') : '') : '') + '" data-action="lab-pair-answer" data-choice="0" dir="ltr">' + esc(pair.a) + '</button>' +
      '<button type="button" class="zv-quiz-opt ltr' + (ui.lab.pairAnswered !== null ? (ui.lab.pairChoice === 1 ? (ui.lab.pairAnswered ? ' correct' : ' wrong') : '') : '') + '" data-action="lab-pair-answer" data-choice="1" dir="ltr">' + esc(pair.b) + '</button>' +
      '</div>' + pairFeedback +
      '<div class="zv-row" style="margin-top:10px"><button type="button" class="zv-btn secondary" data-action="lab-next-pair">جووتەی دواتر</button></div>' +
      '<p class="zv-small zv-muted" style="margin-top:8px">' + esc(pair.ipa) + ' — ' + esc(pair.ku) + '</p></div>';
    html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0">کۆمەڵە دەنگەکان</h2><div class="zv-list">' +
      LAB_SOUNDS.map((s) => '<div class="zv-topic"><div class="zv-row between"><div><div class="zv-topic-ipa" style="color:var(--zv-accent)">' + esc(s.ph) + '</div><div class="zv-topic-ku">' + esc(s.ku) + '</div></div>' +
        '<button type="button" class="zv-btn small secondary" data-action="speak" data-text="' + esc(s.ex.split(',')[0].trim()) + '" data-rate="0.7">' + icon('sound', 14) + '</button></div>' +
        '<div class="zv-small zv-muted" style="margin-top:6px">' + esc(s.ex) + '</div></div>').join('') +
      '</div></div>';
    const cards = completedCards(acc);
    if (cards.length) {
      if (!ui.lab.spellCard) ui.lab.spellCard = cards[0];
      const sc = ui.lab.spellCard;
      html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0">ڕاهێنانی هجێکردن</h2>' +
        '<p class="zv-sub">گوێ بگرە و وشەکە بە ئینگلیزی بنووسە.</p>' +
        '<div class="zv-topic"><div class="zv-topic-title">مانا</div><div class="zv-topic-ku" style="font-size:16px;color:var(--zv-ink)">' + esc(sc.ku) + '</div>' +
        '<button type="button" class="zv-btn small secondary" data-action="speak" data-text="' + esc(sc.en) + '" data-rate="0.68" style="margin-top:8px">' + icon('sound', 14) + ' گوێ بگرە</button></div>' +
        (ui.lab.spellResult === true ? '<div class="zv-notice">دروستە.</div>' : ui.lab.spellResult === false ? '<div class="zv-error">هەڵە؛ دووبارە هەوڵ بدەرەوە.</div>' : '') +
        '<label class="zv-field"><span class="zv-label">وەڵام</span><input id="zv-lab-spell-input" class="zv-input ltr" type="text" dir="ltr" autocomplete="off" spellcheck="false" value="' + esc(ui.lab.spellValue || '') + '"></label>' +
        '<div class="zv-row"><button type="button" class="zv-btn" data-action="lab-spell-check">پشکنین</button><button type="button" class="zv-btn secondary" data-action="lab-next-spell">وشەی نوێ</button></div></div>';
    }
    return html;
  }

  /* ========================================================================
     21) Section: Lexicon & SRS
     ======================================================================== */
  function renderLexiconSection(acc) {
    if (ui.srs) return renderSrs(acc);
    const cards = completedCards(acc);
    const due = SRS.dueCards(acc);
    const totalCards = Object.keys(acc.srs && acc.srs.cards ? acc.srs.cards : {}).length;
    let html = sectionHead('فەرهەنگ و پێداچوونەوەی زیرەک', 'وشەکانی وانە تەواوکراوەکان، گەڕان و پێداچوونەوەی SRS. وشەی وانە قوفڵکراوەکان پیشان نادرێن.') +
      '<div class="zv-card"><div class="zv-row between"><div><h2 class="zv-h2" style="margin:0">پێداچوونەوەی SRS</h2><p class="zv-small zv-muted" style="margin:4px 0 0">' + due.length + ' کارت ئامادەی پێداچوونەوەیە • ' + totalCards + ' کارتی هەڵگیراو</p></div>' +
      (due.length ? '<button type="button" class="zv-btn" data-action="srs-start">دەستپێکردن</button>' : '<span class="zv-badge">هیچ کارتێک نییە</span>') + '</div>' +
      (due.length ? progressBar((Math.min(due.length, 20) / Math.max(due.length, 1)) * 100) : '') + '</div>';
    if (!cards.length) {
      html += '<div class="zv-empty">هێشتا هیچ وشەیەک نییە.<br>سەرەتا وانەیەک لە ڕێگای A0 تەواو بکە تا وشەکان لێرە دەربکەون.<br><button type="button" class="zv-btn" data-action="nav" data-section="a0" style="margin-top:10px">چوون بۆ ڕێگای A0</button></div>';
      return html;
    }
    const modules = MODULES.filter((m) => cards.some((c) => LESSON_BY_ID[c.lessonId].moduleId === m.id));
    const q = String(ui.lexicon.query || '').toLowerCase();
    html += '<div class="zv-card tight"><div class="zv-row between" style="flex-wrap:wrap"><h2 class="zv-h2" style="margin:0;font-size:15px">فەرهەنگی A0</h2>' +
      '<div class="zv-row"><input id="zv-lex-search" class="zv-input" style="min-width:160px" type="search" placeholder="گەڕان لە وشەکان..." value="' + esc(ui.lexicon.query || '') + '" dir="rtl"><button type="button" class="zv-btn small secondary" data-action="lex-clear">پاککردنەوە</button></div></div>' +
      '<div class="zv-tabs" style="margin-top:10px"><button type="button" class="' + (ui.lexicon.module === 'all' ? 'active' : '') + '" data-action="lex-module" data-module="all">هەموو</button>' +
      modules.map((m) => '<button type="button" class="' + (ui.lexicon.module === m.id ? 'active' : '') + '" data-action="lex-module" data-module="' + m.id + '">' + esc(m.title) + '</button>').join('') + '</div></div>';
    const filtered = cards.filter((c) => {
      if (ui.lexicon.module !== 'all' && LESSON_BY_ID[c.lessonId].moduleId !== ui.lexicon.module) return false;
      if (!q) return true;
      return (c.en + ' ' + c.ku + ' ' + c.ipa + ' ' + c.ex).toLowerCase().indexOf(q) >= 0;
    });
    html += '<div class="zv-list" id="zv-lex-list">' + filtered.map((c) => {
      return '<div class="zv-topic zv-lex-item" data-search="' + esc((c.en + ' ' + c.ku + ' ' + c.ipa + ' ' + c.ex).toLowerCase()) + '">' +
        '<div class="zv-row between"><div><div class="zv-topic-en">' + esc(c.en) + '</div><div class="zv-topic-ipa">' + esc(c.ipa) + '</div></div>' +
        '<button type="button" class="zv-btn small secondary" data-action="speak" data-text="' + esc(c.en) + '" data-rate="0.72">' + icon('sound', 14) + '</button></div>' +
        '<div class="zv-topic-ku">' + esc(c.ku) + '</div>' +
        '<div class="zv-topic-ex"><div class="zv-en">' + esc(c.ex) + '</div><div class="zv-small zv-muted">' + esc(c.exKu) + '</div></div></div>';
    }).join('') + '</div>';
    if (!filtered.length) html += '<div class="zv-empty">وشەیەک بۆ ئەم گەڕانە نەدۆزرایەوە.</div>';
    return html;
  }
  function renderSrs(acc) {
    const s = ui.srs;
    if (!s.queue || !s.queue.length) {
      return sectionHead('پێداچوونەوەی SRS', 'هیچ کارتێکی ئامادە نییە.') +
        '<div class="zv-card"><p class="zv-sub">کارتەکان دوای تەواوکردنی وانەکان و گەیشتن بە کاتی پێداچوونەوە لێرە دەردەکەون.</p><button type="button" class="zv-btn" data-action="srs-exit">گەڕانەوە بۆ فەرهەنگ</button></div>';
    }
    const cardId = s.queue[s.index];
    const c = acc.srs.cards[cardId];
    if (!c) { s.index++; if (s.index >= s.queue.length) { s.done = true; } return renderSrs(acc); }
    let html = '<div class="zv-row between" style="margin-bottom:10px"><button type="button" class="zv-btn ghost small" data-action="srs-exit">' + icon('arrow') + ' گەڕانەوە</button><span class="zv-badge">' + (s.index + 1) + ' لە ' + s.queue.length + '</span></div>' +
      sectionHead('پێداچوونەوەی SRS', 'وەڵامەکە بیر بکەرەوە، پاشان دەرکەوە و نرخاندنی کارتەکە هەڵبژێرە.') +
      '<div class="zv-srs-card"><div class="zv-srs-front">' + esc(c.en) + '</div>' +
      (s.revealed ? '<div class="zv-srs-back"><div class="zv-srs-ku">' + esc(c.ku) + '</div><div class="zv-topic-ipa" style="text-align:center">' + esc(c.ipa) + '</div><div class="zv-srs-ex"><span class="zv-en">' + esc(c.ex) + '</span><br>' + esc(c.exKu) + '</div></div>' : '') +
      '</div>';
    if (!s.revealed) {
      html += '<button type="button" class="zv-btn block" data-action="srs-reveal">پیشاندانی وەڵام</button>';
    } else {
      html += '<div class="zv-srs-actions">' +
        '<button type="button" class="again" data-action="srs-grade" data-grade="again">نەمزانی</button>' +
        '<button type="button" data-action="srs-grade" data-grade="hard">سەخت</button>' +
        '<button type="button" data-action="srs-grade" data-grade="good">باش</button>' +
        '<button type="button" class="easy" data-action="srs-grade" data-grade="easy">ئاسان</button></div>';
    }
    return html;
  }

  /* ========================================================================
     22) Section: Dossier / certificate
     ======================================================================== */
  function renderDossierSection(acc) {
    const done = completedPrefixCount(acc);
    const total = LESSONS.length;
    const avg = averageBestScore(acc);
    const due = SRS.dueCards(acc).length;
    const guest = !!acc.isGuest;
    const err = ui.dossierError ? '<div class="zv-error">' + esc(ui.dossierError) + '</div>' : '';
    const notice = ui.dossierNotice ? '<div class="zv-notice">' + esc(ui.dossierNotice) + '</div>' : '';
    let html = sectionHead('پڕۆفایل و بڕوانامەی ناوخۆیی', 'ئامار، پاشەکەوت، پاراستن و بڕوانامەی تەواوکردنی A0.') + err + notice;
    html += '<div class="zv-card"><div class="zv-row"><span class="zv-avatar">' + esc(initials(acc.fullName)) + '</span><div style="flex:1"><h2 class="zv-h2" style="margin:0;font-size:17px">' + esc(acc.fullName) + '</h2>' +
      '<p class="zv-small zv-muted" style="margin:3px 0 0">' + esc(methodLabel(acc)) + ' • لە ' + esc(fmtDate(acc.createdAt)) + ' • ' + (guest ? 'میوان' : 'تۆمارکراو') + '</p></div>' +
      (ui.editingName ? '' : '<button type="button" class="zv-btn small secondary" data-action="edit-name">گۆڕینی ناو</button>') + '</div>' +
      (ui.editingName ? '<form data-form="edit-name" style="margin-top:12px"><label class="zv-field"><span class="zv-label">ناوی تەواوی نوێ</span><input class="zv-input" type="text" name="fullName" value="' + esc(acc.fullName) + '"></label><div class="zv-row"><button type="submit" class="zv-btn">پاشەکەوت</button><button type="button" class="zv-btn secondary" data-action="cancel-edit-name">پاشگەزبوونەوە</button></div></form>' : '') +
      (guest ? '<div class="zv-notice" style="margin-top:12px">تۆ وەک میوان چوویتە ژوورەوە. پێشکەوتن هەڵنەگیراوە و بڕوانامە بەردەست نییە. بۆ پاراستن، تۆمار بکە.</div>' : '') +
      '</div>';
    html += '<div class="zv-stat-grid">' +
      stat('خاڵی XP', acc.progress.xp || 0) + stat('وانەی تەواو', done + ' / ' + total) +
      stat('بەردەوامی', acc.progress.streak || 0) + stat('نمرەی ناوەند', avg + '٪') +
      stat('کارتی ئامادە', due) + stat('خولەکی خوێندن', acc.progress.totalMinutes || 0) + '</div>';
    html += '<div class="zv-card"><div class="zv-row between"><h2 class="zv-h2" style="margin:0;font-size:15px">پێشکەوتنی بەشەکان</h2><span class="zv-badge">' + done + ' لە ' + total + '</span></div>' + progressBar(total ? (done / total) * 100 : 0) +
      '<div class="zv-list" style="margin-top:8px">' + MODULES.map((m) => {
        const ls = LESSONS.filter((l) => l.moduleId === m.id);
        const d = ls.filter((l) => isLessonCompleted(l, acc)).length;
        return '<div class="zv-row between" style="padding:6px 0;border-bottom:1px solid var(--zv-border)"><span class="zv-small">' + esc(m.title) + '</span><span class="zv-small zv-muted">' + d + '/' + ls.length + '</span></div>';
      }).join('') + '</div></div>';
    html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0;font-size:15px">بڕوانامەی ناوخۆیی</h2>';
    if (done >= total) {
      html += '<div class="zv-cert"><h3>ZANVO — A0 FOUNDATION</h3><p class="zv-small zv-muted">بڕوانامەی ناوخۆیی</p><div class="zv-cert-name">' + esc(acc.fullName) + '</div>' +
        '<p class="zv-cert-meta">بۆ تەواوکردنی ' + total + ' وانی A0<br>نمرەی ناوەند: ' + avg + '٪<br>بەروار: ' + esc(fmtDate(acc.certificate && acc.certificate.issuedAt ? acc.certificate.issuedAt : Date.now())) + '</p>' +
        '<button type="button" class="zv-btn small" data-action="cert-print" style="margin-top:12px">چاپکردن / هەڵگرتن</button></div>' +
        '<p class="zv-small zv-muted" style="margin-top:10px">ئەم بڕوانامەیە ناوخۆییە و بۆ هاندانە، نەک بڕوانامەی فەرمیی دەرەکی.</p>';
    } else {
      html += '<p class="zv-sub">بۆ بڕوانامە، هەموو ' + total + ' وانەکە تەواو بکە. ئێستا ' + done + ' وانە تەواو کراوە.</p>' + progressBar(total ? (done / total) * 100 : 0);
    }
    html += '</div>';
    if (!guest) {
      html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0;font-size:15px">پاشەکەوت و گێڕانەوە</h2>' +
        '<div class="zv-row" style="flex-wrap:wrap"><button type="button" class="zv-btn secondary" data-action="backup-export">دەرهێنانی پاشەکەوت (JSON)</button>' +
        '<button type="button" class="zv-btn secondary" data-action="backup-import-click">هێنانی پاشەکەوت</button>' +
        '<input type="file" accept="application/json,.json" data-role="import-file" hidden></div>' +
        '<p class="zv-small zv-muted" style="margin-top:8px">پاشەکەوت وشەی نهێنی، PIN، کۆدی گەڕانەوە و Passkey لەخۆ ناگرێت. هێنانی پاشەکەوت تەنها وانەکانی پێشەوەی ڕیزبەندی دەپارێزێت.</p></div>';
      html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0;font-size:15px">پاراستن</h2>' +
        '<div class="zv-row" style="flex-wrap:wrap"><button type="button" class="zv-btn secondary" data-action="toggle-tts">' + (acc.settings.tts === false ? 'دەنگ: کوژاوەتەوە' : 'دەنگ: کراوەیە') + '</button>' +
        '<button type="button" class="zv-btn secondary" data-action="pin-set">' + (acc.pin ? 'گۆڕینی PIN' : 'دانانی PIN') + '</button>' +
        (acc.method === 'email' ? '<button type="button" class="zv-btn secondary" data-action="password-change">گۆڕینی وشەی نهێنی</button>' : '') +
        '</div>' +
        (ui.showPinForm ? '<form data-form="pin-set" style="margin-top:12px"><label class="zv-field"><span class="zv-label">PINی نوێ (٤–٦ ژمارە)</span><input class="zv-input ltr" type="password" name="pin" dir="ltr" autocomplete="new-password"></label><div class="zv-row"><button type="submit" class="zv-btn">پاشەکەوت</button><button type="button" class="zv-btn secondary" data-action="cancel-pin">پاشگەزبوونەوە</button></div></form>' : '') +
        (ui.showPasswordForm ? '<form data-form="password-change" style="margin-top:12px"><label class="zv-field"><span class="zv-label">وشەی نهێنی ئێستا</span><input class="zv-input ltr" type="password" name="current" dir="ltr" autocomplete="current-password"></label><label class="zv-field"><span class="zv-label">وشەی نهێنی نوێ</span><input class="zv-input ltr" type="password" name="next" dir="ltr" autocomplete="new-password"></label><div class="zv-row"><button type="submit" class="zv-btn">پاشەکەوت</button><button type="button" class="zv-btn secondary" data-action="cancel-password">پاشگەزبوونەوە</button></div></form>' : '') +
        '</div>';
    }
    html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0;font-size:15px">تۆمارەکانی چالاکی</h2><div class="zv-log">' +
      ((acc.log || []).slice().reverse().slice(0, 40).map((x) => '<div class="zv-log-row"><span>' + esc(logLabel(x.type)) + (x.detail ? ' — ' + esc(x.detail) : '') + '</span><span class="zv-latin">' + esc(fmtDateTime(x.at)) + '</span></div>').join('') || '<div class="zv-empty">هیچ چالاکییەک تۆمار نەکراوە.</div>') +
      '</div></div>';
    html += '<div class="zv-card"><h2 class="zv-h2" style="margin-top:0;font-size:15px">دەربارەی وەشان</h2><p class="zv-small zv-muted">Zanvo Institutional A0 Add-on • وەشانی ' + VERSION + '<br>پاشەکەوت: localStorage — ' + NS + '<br>هیچ ڕاژەکارێک نییە؛ هەموو داتاکان لەسەر ئەم ئامێرەن.</p></div>';
    return html;
  }
  function stat(label, value) {
    return '<div class="zv-stat"><div class="v">' + esc(value) + '</div><div class="l">' + esc(label) + '</div></div>';
  }

  /* ========================================================================
     23) Certificate print
     ======================================================================== */
  function printCertificate(acc) {
    if (!acc || completedPrefixCount(acc) < LESSONS.length) {
      toast('بڕوانامە تەنها دوای تەواوکردنی هەموو وانەکان ئامادەیە.', 'warn');
      return;
    }
    const avg = averageBestScore(acc);
    const date = fmtDate(acc.certificate && acc.certificate.issuedAt ? acc.certificate.issuedAt : Date.now());
    const html = '<!doctype html><html dir="rtl" lang="ckb"><head><meta charset="utf-8"><title>Zanvo A0 — بڕوانامە</title>' +
      '<style>body{margin:0;padding:40px;background:#fff;color:#111;font-family:Tahoma,Arial,sans-serif;direction:rtl} .c{max-width:720px;margin:0 auto;border:2px solid #8a744d;padding:48px;text-align:center}.k{font-size:13px;letter-spacing:.18em;color:#8a744d}.n{font-size:34px;font-weight:bold;margin:18px 0 6px}.m{font-size:14px;line-height:2.2;color:#333}.s{margin-top:28px;font-size:13px;color:#555}.l{display:inline-block;border-top:1px solid #333;margin-top:40px;padding-top:8px;font-size:12px;color:#555}</style></head><body><div class="c">' +
      '<div class="k">ZANVO — A0 FOUNDATION</div><div class="n">' + esc(acc.fullName) + '</div>' +
      '<div class="m">بڕوانامەی ناوخۆیی بۆ تەواوکردنی ' + LESSONS.length + ' وانی A0<br>نمرەی ناوەند: ' + avg + '٪<br>بەروار: ' + esc(date) + '</div>' +
      '<div class="s">ئەم بڕوانامەیە ناوخۆییە و بۆ هاندانی فێرخوازە، نەک بڕوانامەی فەرمیی دەرەکی.</div>' +
      '<div class="l">Zanvo Institutional A0</div></div></body></html>';
    const w = window.open('', '_blank');
    if (!w) { toast('ڕێگە بە پەنجەرەی نوێ بدە بۆ چاپکردنی بڕوانامەکە.', 'warn'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 350);
  }

  /* ========================================================================
     24) Event handlers
     ======================================================================== */
  function readForm(form) {
    const fd = new FormData(form);
    const out = {};
    fd.forEach((v, k) => { out[k] = v; });
    return out;
  }
  async function handleSubmit(e) {
    const form = e.target.closest('form');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (!kind) return;
    ui.formError = null;
    try {
      if (kind === 'gate-register') {
        const d = readForm(form);
        const m = form.dataset.method;
        if (m === 'local') { registerLocalAccount(d.fullName); return; }
        if (m === 'email') {
          const res = await registerEmailAccount(d.fullName, d.email, d.password, d.password2);
          ui.pendingAccountId = res.account.id;
          ui.recoveryCode = res.recoveryCode;
          ui.gateMode = 'recovery-code';
          render();
          return;
        }
        if (m === 'pin') { await registerPinAccount(d.fullName, d.pin, d.pin2); return; }
        if (m === 'passkey') { await registerPasskeyAccount(d.fullName, d.pin, d.pin2); return; }
      }
      if (kind === 'gate-send-otp' || kind === 'gate-verify-otp') {
        await handlePhoneGate(kind, form);
        return;
      }
      if (kind === 'signin-email') {
        const acc = state.accounts.find((a) => a.id === ui.signInAccountId);
        await signInWithPassword(acc, readForm(form).password);
        return;
      }
      if (kind === 'signin-pin') {
        const acc = state.accounts.find((a) => a.id === ui.signInAccountId);
        await signInWithPin(acc, readForm(form).pin);
        return;
      }
      if (kind === 'signin-otp') {
        await verifySignInOtp(readForm(form).otp);
        return;
      }
      if (kind === 'recover') {
        const d = readForm(form);
        await recoverWithCode(d.email, d.code, d.password, d.password2);
        return;
      }
      if (kind === 'edit-name') {
        const acc = getActive();
        const name = readForm(form).fullName;
        const err = validateFullName(name);
        if (err) throw new Error(err);
        acc.fullName = String(name).trim().replace(/\s+/g, ' ');
        acc.updatedAt = Date.now();
        log(acc, 'name', acc.fullName);
        saveState();
        ui.editingName = false;
        render();
        return;
      }
      if (kind === 'pin-set') {
        const acc = getActive();
        const pin = readForm(form).pin;
        const err = validatePin(pin);
        if (err) throw new Error(err);
        acc.pin = await makeCredential(String(pin));
        acc.updatedAt = Date.now();
        log(acc, 'pin', 'PIN نوێکرایەوە');
        saveState();
        ui.showPinForm = false;
        toast('PIN پاشەکەوت کرا.');
        render();
        return;
      }
      if (kind === 'password-change') {
        const acc = getActive();
        const d = readForm(form);
        if (!acc.pass) throw new Error('وشەی نهێنی ناوخۆیی بۆ ئەم هەژمارە نییە.');
        const ok = await verifyCredential(d.current, acc.pass);
        if (!ok) throw new Error('وشەی نهێنی ئێستا دروست نییە.');
        const err = validatePassword(d.next);
        if (err) throw new Error(err);
        acc.pass = await makeCredential(d.next);
        acc.updatedAt = Date.now();
        log(acc, 'pass', 'وشەی نهێنی گۆڕدرا');
        saveState();
        ui.showPasswordForm = false;
        toast('وشەی نهێنی گۆڕدرا.');
        render();
        return;
      }
    } catch (err) {
      ui.formError = err && err.message ? err.message : 'هەڵەیەک ڕوویدا.';
      if (kind.indexOf('gate') === 0 || kind === 'recover') { render(); }
      else { ui.dossierError = ui.formError; render(); }
    }
  }
  async function handlePhoneGate(kind, form) {
    const d = readForm(form);
    const nameErr = validateFullName(d.fullName);
    if (nameErr) throw new Error(nameErr);
    const phone = normalizeIraqPhone(d.phone);
    if (!phone) throw new Error('ژمارەی مۆبایل بە شێوەی +964 7XX XXX XXXX بنووسە.');
    if (kind === 'gate-send-otp') {
      if (findByPhone(phone)) throw new Error('ئەم ژمارەیە پێشتر تۆمارکراوە.');
      const code = randomDigits(6);
      ui.pendingOTP = { code: code, phone: phone, purpose: 'register', expiresAt: Date.now() + 300000 };
      ui.pendingRegistration = { fullName: String(d.fullName).trim().replace(/\s+/g, ' '), phone: phone };
      ui.formError = null;
      render();
      return;
    }
    if (kind === 'gate-verify-otp') {
      const p = ui.pendingOTP;
      if (!p) throw new Error('کۆدێک نەنێردراوە. سەرەتا کۆدەکە بنێرە.');
      if (Date.now() > p.expiresAt) throw new Error('کۆدەکە بەسەرچووە؛ کۆدی نوێ بنێرە.');
      if (String(d.otp).trim() !== p.code) throw new Error('کۆدی پشکنین دروست نییە.');
      if (normalizeIraqPhone(d.phone) !== p.phone) throw new Error('ژمارە گۆڕدراوە؛ کۆدی نوێ بنێرە.');
      await registerPhoneAccount(ui.pendingRegistration.fullName, p.phone);
      return;
    }
  }
  async function verifySignInOtp(otp) {
    const p = ui.pendingOTP;
    if (!p) throw new Error('کۆدێک نەنێردراوە.');
    if (Date.now() > p.expiresAt) throw new Error('کۆدەکە بەسەرچووە؛ کۆدی نوێ بنێرە.');
    if (String(otp).trim() !== p.code) throw new Error('کۆدی پشکنین دروست نییە.');
    const acc = state.accounts.find((a) => a.id === ui.signInAccountId);
    if (!acc) throw new Error('هەژمارەکە نەدۆزرایەوە.');
    activateAccount(acc);
  }
  function handleClick(e) {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const action = t.dataset.action;
    try {
      if (action === 'open-gate') { openGate('methods'); return; }
      if (action === 'close-gate') { closeGate(); return; }
      if (action === 'open-shell') {
        if (getActive()) { ui.gateOpen = false; render(); } else { openGate('methods'); }
        return;
      }
      if (action === 'gate-method') {
        const m = t.dataset.method;
        if (m === 'new') { ui.gateMode = 'methods'; ui.method = null; resetGateState(); render(); return; }
        if (m === 'guest') { ui.method = 'guest'; ui.gateMode = 'form'; ui.formError = null; render(); return; }
        if (m === 'passkey') {
          ui.method = passkeySupported() ? 'passkey' : 'pin';
          ui.gateMode = 'form'; ui.formError = null; render(); return;
        }
        ui.method = m; ui.gateMode = 'form'; ui.formError = null; render(); return;
      }
      if (action === 'gate-back') { ui.gateMode = 'methods'; ui.method = null; resetGateState(); render(); return; }
      if (action === 'gate-methods') { ui.gateMode = 'methods'; ui.method = null; resetGateState(); render(); return; }
      if (action === 'gate-signin') { ui.gateMode = 'signin'; resetGateState(); render(); return; }
      if (action === 'account-pick') {
        ui.signInAccountId = t.dataset.id;
        ui.gateMode = 'signin';
        ui.formError = null;
        render();
        return;
      }
      if (action === 'signin-local') {
        const acc = state.accounts.find((a) => a.id === t.dataset.id);
        if (acc) signInLocal(acc);
        return;
      }
      if (action === 'signin-passkey') {
        const acc = state.accounts.find((a) => a.id === t.dataset.id);
        if (acc) signInWithPasskey(acc).catch((err) => { ui.formError = err.message || 'پشکنینی Passkey سەرکەوتوو نەبوو.'; render(); });
        return;
      }
      if (action === 'send-otp') {
        const acc = t.dataset.id ? state.accounts.find((a) => a.id === t.dataset.id) : null;
        if (acc) {
          if (!acc.phone) { toast('ژمارەی مۆبایل بۆ ئەم هەژمارە تۆمار نەکراوە.', 'warn'); return; }
          const code = randomDigits(6);
          ui.pendingOTP = { code: code, phone: acc.phone, purpose: 'signin', expiresAt: Date.now() + 300000 };
          ui.signInAccountId = acc.id;
          ui.formError = null;
          render();
          return;
        }
        const form = t.closest('form');
        if (form) { handlePhoneGate('gate-send-otp', form).catch((err) => { ui.formError = err.message; render(); }); }
        return;
      }
      if (action === 'guest-enter') { enterGuest(); return; }
      if (action === 'recover-open') {
        ui.gateMode = 'recover';
        ui.formError = null;
        render();
        return;
      }
      if (action === 'copy-recovery') {
        if (navigator.clipboard && ui.recoveryCode) navigator.clipboard.writeText(ui.recoveryCode).then(() => toast('کۆد کۆپیکرا.')).catch(() => toast('کۆپیکردن سەرکەوتوو نەبوو.', 'warn'));
        return;
      }
      if (action === 'recovery-continue') {
        const ack = shadowRoot.getElementById('zv-recovery-ack');
        if (!ack || !ack.checked) { toast('تکایە دڵنیابوونەوە کە کۆدەکەت هەڵگرتووە.', 'warn'); return; }
        const acc = state.accounts.find((a) => a.id === ui.pendingAccountId);
        if (acc) { ui.recoveryCode = null; activateAccount(acc); }
        return;
      }
      if (action === 'nav') {
        const sec = t.dataset.section;
        if (sec) {
          ui.section = sec;
          ui.lesson = null;
          ui.srs = null;
          const acc = getActive();
          if (acc && !acc.isGuest) { acc.settings.lastSection = sec; saveState(); }
          render();
        }
        return;
      }
      if (action === 'lesson-back') { ui.lesson = null; render(); return; }
      if (action === 'lesson-open') { openLesson(t.dataset.id); return; }
      if (action === 'study-next') { if (ui.lesson) { ui.lesson.stage = 'drill'; ui.lesson.drillIndex = 0; ui.lesson.drillValue = ''; ui.lesson.drillChecked = false; ui.lesson.drillError = null; render(); } return; }
      if (action === 'drill-check') { checkDrill(); return; }
      if (action === 'drill-answer') { showDrillAnswer(); return; }
      if (action === 'drill-next') {
        if (!ui.lesson) return;
        const l = LESSON_BY_ID[ui.lesson.id];
        ui.lesson.drillIndex++;
        ui.lesson.drillValue = '';
        ui.lesson.drillChecked = false;
        ui.lesson.drillError = null;
        if (ui.lesson.drillIndex >= l.drills.length) ui.lesson.stage = 'quiz';
        render();
        return;
      }
      if (action === 'quiz-option') { answerQuiz(parseInt(t.dataset.index, 10)); return; }
      if (action === 'quiz-next') { nextQuiz(); return; }
      if (action === 'quiz-retry') {
        if (ui.lesson) { ui.lesson.stage = 'quiz'; ui.lesson.quizIndex = 0; ui.lesson.answers = []; ui.lesson.score = 0; ui.lesson.passed = false; ui.lesson.result = null; render(); }
        return;
      }
      if (action === 'srs-start') {
        const acc = getActive();
        const due = SRS.dueCards(acc);
        if (!due.length) { toast('هیچ کارتێک ئامادەی پێداچوونەوە نییە.', 'warn'); return; }
        ui.srs = { queue: due.slice(0, 20).map((c) => c.id), index: 0, revealed: false };
        render();
        return;
      }
      if (action === 'srs-exit') { ui.srs = null; render(); return; }
      if (action === 'srs-reveal') { if (ui.srs) { ui.srs.revealed = true; render(); } return; }
      if (action === 'srs-grade') {
        if (!ui.srs) return;
        const acc = getActive();
        const cardId = ui.srs.queue[ui.srs.index];
        SRS.grade(acc, cardId, t.dataset.grade);
        ui.srs.index++;
        ui.srs.revealed = false;
        if (ui.srs.index >= ui.srs.queue.length) { ui.srs.done = true; }
        render();
        return;
      }
      if (action === 'lab-pair-play') {
        if (!ui.lab) return;
        const pair = LAB_PAIRS[ui.lab.pairOrder[ui.lab.pairIndex % ui.lab.pairOrder.length]];
        ui.lab.pairTarget = Math.random() < 0.5 ? 0 : 1;
        ui.lab.pairPlayed = true;
        ui.lab.pairAnswered = null;
        ui.lab.pairChoice = null;
        speak(ui.lab.pairTarget === 0 ? pair.a : pair.b, 0.72);
        render();
        return;
      }
      if (action === 'lab-pair-answer') {
        if (!ui.lab || !ui.lab.pairPlayed) { toast('سەرەتا گوێ بگرە.', 'warn'); return; }
        const choice = parseInt(t.dataset.choice, 10);
        ui.lab.pairChoice = choice;
        ui.lab.pairAnswered = choice === ui.lab.pairTarget;
        render();
        return;
      }
      if (action === 'lab-next-pair') {
        if (!ui.lab) return;
        ui.lab.pairIndex++;
        ui.lab.pairTarget = null;
        ui.lab.pairPlayed = false;
        ui.lab.pairAnswered = null;
        ui.lab.pairChoice = null;
        render();
        return;
      }
      if (action === 'lab-spell-check') {
        if (!ui.lab || !ui.lab.spellCard) return;
        const input = shadowRoot.getElementById('zv-lab-spell-input');
        ui.lab.spellValue = input ? input.value : '';
        ui.lab.spellResult = String(ui.lab.spellValue || '').trim().toLowerCase() === String(ui.lab.spellCard.en).toLowerCase();
        render();
        return;
      }
      if (action === 'lab-next-spell') {
        const acc = getActive();
        const cards = completedCards(acc);
        if (!cards.length) return;
        ui.lab.spellCard = cards[Math.floor(Math.random() * cards.length)];
        ui.lab.spellValue = '';
        ui.lab.spellResult = null;
        render();
        return;
      }
      if (action === 'lex-module') { ui.lexicon.module = t.dataset.module || 'all'; render(); return; }
      if (action === 'lex-clear') { ui.lexicon.query = ''; render(); return; }
      if (action === 'speak') { speak(t.dataset.text, parseFloat(t.dataset.rate) || 0.9); return; }
      if (action === 'edit-name') { ui.editingName = true; render(); return; }
      if (action === 'cancel-edit-name') { ui.editingName = false; render(); return; }
      if (action === 'toggle-tts') {
        const acc = getActive();
        if (!acc || acc.isGuest) return;
        acc.settings.tts = acc.settings.tts === false;
        saveState();
        render();
        return;
      }
      if (action === 'pin-set') { ui.showPinForm = true; render(); return; }
      if (action === 'cancel-pin') { ui.showPinForm = false; render(); return; }
      if (action === 'password-change') { ui.showPasswordForm = true; render(); return; }
      if (action === 'cancel-password') { ui.showPasswordForm = false; render(); return; }
      if (action === 'backup-export') {
        const acc = getActive();
        if (!acc || acc.isGuest) { toast('پاشەکەوت بۆ میوان بەردەست نییە.', 'warn'); return; }
        const ok = downloadJson('zanvo-a0-backup-' + fmtDate(Date.now()) + '.json', backupPayload(acc));
        if (ok) { log(acc, 'backup', 'هەناردە'); saveState(); ui.dossierNotice = 'پاشەکەوت هەناردە کرا.'; render(); }
        else { ui.dossierError = 'هەناردەکردن سەرکەوتوو نەبوو.'; render(); }
        return;
      }
      if (action === 'backup-import-click') {
        const input = shadowRoot.querySelector('[data-role="import-file"]');
        if (input) input.click();
        return;
      }
      if (action === 'cert-print') { printCertificate(getActive()); return; }
      if (action === 'switch-account') { signOut(); return; }
      if (action === 'sign-out') { signOut(); return; }
    } catch (err) {
      console.error('[Zanvo Institution]', err);
      if (ui.gateOpen) ui.formError = err.message || 'هەڵەیەک ڕوویدا.';
      else ui.dossierError = err.message || 'هەڵەیەک ڕوویدا.';
      render();
    }
  }
  function checkDrill() {
    if (!ui.lesson) return;
    const l = LESSON_BY_ID[ui.lesson.id];
    const d = l.drills[ui.lesson.drillIndex];
    const input = shadowRoot.getElementById('zv-drill-input');
    ui.lesson.drillValue = input ? input.value : '';
    const ok = String(ui.lesson.drillValue || '').trim().toLowerCase() === String(d.en).trim().toLowerCase();
    if (ok) {
      ui.lesson.drillChecked = true;
      ui.lesson.drillError = null;
    } else {
      ui.lesson.drillChecked = false;
      ui.lesson.drillError = 'هەڵە؛ دووبارە هەوڵ بدەرەوە.';
    }
    render();
  }
  function showDrillAnswer() {
    if (!ui.lesson) return;
    const l = LESSON_BY_ID[ui.lesson.id];
    const d = l.drills[ui.lesson.drillIndex];
    ui.lesson.drillValue = d.en;
    ui.lesson.drillError = 'وەڵامی دروست: ' + d.en;
    render();
  }
  function answerQuiz(idx) {
    if (!ui.lesson) return;
    const l = LESSON_BY_ID[ui.lesson.id];
    if (ui.lesson.answers.length > ui.lesson.quizIndex) return;
    ui.lesson.answers[ui.lesson.quizIndex] = idx;
    render();
  }
  function nextQuiz() {
    if (!ui.lesson) return;
    const l = LESSON_BY_ID[ui.lesson.id];
    if (ui.lesson.quizIndex + 1 < l.quiz.length) {
      ui.lesson.quizIndex++;
      render();
      return;
    }
    let correct = 0;
    l.quiz.forEach((q, i) => { if (ui.lesson.answers[i] === q.ans) correct++; });
    const score = Math.round((correct / l.quiz.length) * 100);
    const passed = score >= l.passThreshold;
    let result = { score: score, passed: passed, gained: 0, first: false };
    if (passed) {
      try {
        const acc = getActive();
        const res = completeLesson(acc, l, score);
        result.gained = res.xpGain;
        result.first = res.first;
      } catch (err) {
        result.passed = false;
        result.error = err.message;
      }
    }
    ui.lesson.result = result;
    ui.lesson.passed = result.passed;
    ui.lesson.score = score;
    ui.lesson.stage = 'result';
    render();
  }
  function handleInput(e) {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'zv-drill-input' && ui.lesson) ui.lesson.drillValue = t.value;
    if (t.id === 'zv-lab-spell-input' && ui.lab) ui.lab.spellValue = t.value;
    if (t.id === 'zv-lex-search') {
      ui.lexicon.query = t.value;
      const q = String(t.value || '').toLowerCase();
      const list = shadowRoot.getElementById('zv-lex-list');
      if (list) {
        $$('.zv-lex-item', list).forEach((el) => {
          const hay = el.dataset.search || '';
          el.style.display = (!q || hay.indexOf(q) >= 0) ? '' : 'none';
        });
      }
    }
  }
  async function handleChange(e) {
    const t = e.target;
    if (!t || t.dataset.role !== 'import-file') return;
    const file = t.files && t.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) { ui.dossierError = 'فایلەکە زۆر گەورەیە (زیاتر لە ١ مێگابایت).'; render(); return; }
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      importBackup(data);
      ui.dossierError = null;
      ui.dossierNotice = 'پاشەکەوت هێنرا و وەک هەژماری نوێ چالاک کرا.';
      render();
    } catch (err) {
      ui.dossierError = err && err.message ? err.message : 'فایلی پاشەکەوت نەخوێندرایەوە.';
      render();
    } finally { t.value = ''; }
  }

  /* ========================================================================
     25) Host, styles, boot
     ======================================================================== */
  function ensureHost() {
    if (document.getElementById(HOST_ID)) {
      hostEl = document.getElementById(HOST_ID);
      shadowRoot = hostEl.shadowRoot;
      layerEl = shadowRoot ? shadowRoot.getElementById('zv-layer') : null;
      launcherEl = shadowRoot ? shadowRoot.getElementById('zv-launcher') : null;
      return;
    }
    hostEl = document.createElement('div');
    hostEl.id = HOST_ID;
    hostEl.setAttribute('data-zanvo-institution', '1');
    shadowRoot = hostEl.attachShadow({ mode: 'open' });
    shadowRoot.innerHTML = '<style>' + CSS + '</style><div id="zv-layer" class="zv-layer"></div>' +
      '<button type="button" id="zv-launcher" class="zv-launcher" data-action="open-shell" aria-label="کردنەوەی دەروازەی A0">A0</button>';
    document.body.appendChild(hostEl);
    layerEl = shadowRoot.getElementById('zv-layer');
    launcherEl = shadowRoot.getElementById('zv-launcher');
    shadowRoot.addEventListener('click', handleClick);
    shadowRoot.addEventListener('submit', handleSubmit);
    shadowRoot.addEventListener('input', handleInput);
    shadowRoot.addEventListener('change', handleChange);
  }
  function wrapLegacyMount() {
    if (!window.ZV || !window.ZV.A1 || typeof window.ZV.A1.mount !== 'function' || window.ZV.A1.__instWrapped) return;
    const original = window.ZV.A1.mount;
    window.ZV.A1.mount = function (container) {
      if (getActive()) return original.call(this, container);
      openGate('methods');
      return null;
    };
    window.ZV.A1.__instWrapped = true;
  }
  function boot() {
    if (document.getElementById(HOST_ID)) return;
    loadState();
    ensureHost();
    wrapLegacyMount();
    render();
    if (!getActive()) setTimeout(() => openGate('methods'), 60);
  }

  /* ========================================================================
     26) Public API
     ======================================================================== */
  window.ZanvoInstitution = {
    __loaded: true,
    version: VERSION,
    mount: function (target) {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (!el) return false;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'کردنەوەی دەروازەی A0 — Zanvo';
      b.style.cssText = 'display:block;width:100%;margin:8px 0;padding:10px 12px;border:1px solid #344454;border-radius:8px;background:#10161d;color:#e9eef4;font:inherit;cursor:pointer';
      b.onclick = function () { if (getActive()) { ui.gateOpen = false; render(); } else openGate('methods'); };
      el.appendChild(b);
      return true;
    },
    open: function (section) {
      if (!getActive()) { openGate('methods'); return; }
      ui.gateOpen = false;
      if (section) ui.section = section;
      render();
    },
    openGate: function () { openGate('methods'); },
    close: function () { if (getActive()) { ui.gateOpen = false; render(); } },
    getCurriculum: function () { return LESSONS.slice(); },
    getModules: function () { return MODULES.slice(); },
    getState: function () { return { accounts: state.accounts.length, activeAccountId: state.activeAccountId, guest: !!state.guest }; },
    storageKey: NS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
