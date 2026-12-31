/* ============================================================================
 * Zanvo A1 Bundle — Single-File Curriculum + Sequential Lock Engine
 * Loaded via <script src="zanvo-a1-bundle.js"></script> inside index.html
 * Stages: A0 -> A0+ -> A1 Foundations -> A1 Core -> A1 Mastery
 * UI language: Central Kurdish (Sorani) + English target items
 * ========================================================================== */
(function () {
  'use strict';

  /* ==========================================================================
   * 0. Guard & Namespace
   * ======================================================================== */
  if (window.ZanvoA1Bundle && window.ZanvoA1Bundle.__loaded) {
    return;
  }

  var NS = (window.ZanvoA1Bundle = window.ZanvoA1Bundle || {});
  NS.__loaded = true;

  /* ==========================================================================
   * 1. Constants
   * ======================================================================== */
  var VERSION = 3;
  var STORAGE_KEY = 'zanvo_a1_bundle_state_v3';
  var LEGACY_KEYS = ['zv_a1_done', 'zanvo_a1_progress', 'ZV_A1_STATE'];
  var MIN_ACCURACY = 0.8;
  var XP_PER_LESSON = 10;
  var XP_PER_UNIT_CHECK = 25;
  var MOUNT_RETRIES = 4;
  var MOUNT_RETRY_DELAY = 1200;

  /* ==========================================================================
   * 2. Safe Storage (no crash in mobile WebView / private mode)
   * ======================================================================== */
  var storage = {
    available: (function () {
      try {
        var k = '__zv_test__';
        window.localStorage.setItem(k, '1');
        window.localStorage.removeItem(k);
        return true;
      } catch (e) {
        return false;
      }
    })(),
    set: function (key, value) {
      if (!this.available) return false;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    },
    get: function (key, fallback) {
      if (!this.available) return fallback;
      try {
        var raw = window.localStorage.getItem(key);
        if (raw == null) return fallback;
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    remove: function (key) {
      if (!this.available) return;
      try {
        window.localStorage.removeItem(key);
      } catch (e) {}
    }
  };

  /* ==========================================================================
   * 3. State
   * ======================================================================== */
  function defaultState() {
    return {
      version: VERSION,
      steps: {},
      lessons: {},
      unitChecks: {},
      activeLessonId: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  function normalizeState(input) {
    var def = defaultState();
    if (!input || typeof input !== 'object') return def;
    return {
      version: VERSION,
      steps: input.steps && typeof input.steps === 'object' ? input.steps : {},
      lessons: input.lessons && typeof input.lessons === 'object' ? input.lessons : {},
      unitChecks: input.unitChecks && typeof input.unitChecks === 'object' ? input.unitChecks : {},
      activeLessonId: input.activeLessonId || null,
      createdAt: input.createdAt || def.createdAt,
      updatedAt: Date.now()
    };
  }

  function migrateState(oldState) {
    /* Safe migration: preserve old lesson flags under a backup key,
       then start the new versioned structure. */
    if (oldState && typeof oldState === 'object') {
      try {
        storage.set(STORAGE_KEY + '_migrated_backup', oldState);
      } catch (e) {}
    }
    return defaultState();
  }

  function loadState() {
    var raw = storage.get(STORAGE_KEY, null);
    if (raw && typeof raw === 'object') {
      if (raw.version === VERSION) return normalizeState(raw);
      if (!raw.version || raw.version < VERSION) return migrateState(raw);
      return normalizeState(raw);
    }

    /* Try legacy keys (old bundle wrote zv_a1_done) */
    var legacy = {};
    var hasLegacy = false;
    LEGACY_KEYS.forEach(function (key) {
      var value = storage.get(key, null);
      if (value != null) {
        legacy[key] = value;
        hasLegacy = true;
      }
    });
    if (hasLegacy) {
      storage.set(STORAGE_KEY + '_legacy_backup', legacy);
    }
    return defaultState();
  }

  var state = loadState();

  function saveState() {
    state.updatedAt = Date.now();
    storage.set(STORAGE_KEY, state);
  }

  function resetProgress(silent) {
    state = defaultState();
    saveState();
    if (!silent) {
      session = makeIdleSession();
      renderHome();
      toast('پێشکەوتن سڕایەوە — لە سفرەوە دەست پێبکە.');
    }
  }

  function exportState() {
    return JSON.stringify({
      version: VERSION,
      exportedAt: new Date().toISOString(),
      state: state
    }, null, 2);
  }

  function importState(json) {
    var parsed;
    try {
      parsed = JSON.parse(json);
    } catch (e) {
      return { ok: false, error: 'JSON نادروستە.' };
    }
    var incoming = parsed && parsed.state ? parsed.state : parsed;
    if (!incoming || typeof incoming !== 'object') {
      return { ok: false, error: 'داتای هاوردە نادروستە.' };
    }
    state = normalizeState(incoming);
    saveState();
    session = makeIdleSession();
    renderHome();
    toast('داتا بە سەرکەوتوویی هاوردەکرا.');
    return { ok: true };
  }

  /* ==========================================================================
   * 4. Curriculum Step Helpers
   * ======================================================================== */
  function step(type, props) {
    var out = { type: type };
    if (props) {
      Object.keys(props).forEach(function (k) {
        out[k] = props[k];
      });
    }
    return out;
  }

  function teach(title, body, examples) {
    return step('teach', {
      title: title,
      body: body,
      examples: examples || []
    });
  }

  function match(prompt, pairs, note) {
    return step('match', {
      prompt: prompt,
      pairs: pairs.map(function (p) {
        return { left: p[0], right: p[1] };
      }),
      note: note || 'باشە! جووتەکانت بە دروستی گونجاند.'
    });
  }

  function mcq(prompt, correct, distractors, note) {
    var options = (distractors || []).slice(0, 3);
    var pos = (prompt.length + correct.length) % (options.length + 1);
    options.splice(pos, 0, correct);
    return step('mcq', {
      prompt: prompt,
      options: options,
      correct: pos,
      note: note || 'ڕاستە!'
    });
  }

  function fill(prompt, answer, hint, note) {
    return step('fill', {
      prompt: prompt,
      answer: answer,
      hint: hint || '',
      note: note || 'ڕاستە!'
    });
  }

  function order(prompt, words, answer, note) {
    return step('order', {
      prompt: prompt,
      words: words,
      answer: answer,
      note: note || 'ڕستەکە بە دروستی ڕێکخرا.'
    });
  }

  function listen(word, translation, note) {
    return step('listen', {
      word: word,
      translation: translation,
      note: note || 'گوێت لێبوو؟ باشە.'
    });
  }

  function yesno(prompt, correct, note) {
    return step('yesno', {
      prompt: prompt,
      correct: !!correct,
      note: note || ''
    });
  }

  function pickDistractors(correct, all, count) {
    var pool = all.filter(function (x) {
      return x !== correct;
    });
    var out = [];
    for (var i = 0; i < count && i < pool.length; i++) {
      out.push(pool[i]);
    }
    var idx = 0;
    while (out.length < count) {
      out.push(pool.length ? pool[idx % pool.length] : '—');
      idx++;
    }
    return out;
  }

  /* ==========================================================================
   * 5. Curriculum Builders
   * ======================================================================== */
  function makeIdleSession() {
    return {
      type: null,
      lessonId: null,
      unitId: null,
      stepIndex: 0,
      match: { selected: null, matched: [], wrong: false },
      mcqChoice: null,
      fillValue: '',
      order: { picked: [] },
      quiz: {
        index: 0,
        answers: [],
        selected: null,
        finished: false,
        accuracy: 0,
        passed: false
      }
    };
  }

  var session = makeIdleSession();

  function wordLesson(id, title, subtitle, words, opts) {
    opts = opts || {};
    var w = words.map(function (x) {
      if (typeof x === 'string') return { en: x, ku: '', ex: '' };
      return { en: x.en, ku: x.ku || '', ex: x.ex || '' };
    });
    var pairs = w.map(function (x) {
      return [x.en, x.ku];
    });

    var steps = [
      teach(
        title,
        opts.intro || subtitle,
        w.map(function (x) {
          return x.en + ' = ' + x.ku + (x.ex ? ' — ' + x.ex : '');
        })
      ),
      match('جووتەکانی وشە بگونجێنە', pairs, opts.matchNote),
      listen(w[0].en, w[0].ku)
    ];

    if (opts.extraSteps) {
      steps = steps.concat(opts.extraSteps);
    }

    var quiz = [];
    w.slice(0, 3).forEach(function (item) {
      var others = w
        .filter(function (x) {
          return x.en !== item.en;
        })
        .map(function (x) {
          return x.ku;
        });
      quiz.push(
        mcq(
          'واتای «' + item.en + '» چییە؟',
          item.ku,
          pickDistractors(item.ku, others, 3),
          'وشەکە بە باشی بیربکەرەوە: ' + item.en + ' = ' + item.ku
        )
      );
    });

    if (opts.extraQuiz) {
      quiz = quiz.concat(opts.extraQuiz);
    }

    return {
      id: id,
      title: title,
      subtitle: subtitle,
      goal: opts.goal || subtitle,
      steps: steps,
      quiz: quiz,
      minAccuracy: typeof opts.minAccuracy === 'number' ? opts.minAccuracy : MIN_ACCURACY,
      xp: typeof opts.xp === 'number' ? opts.xp : XP_PER_LESSON
    };
  }

  function phraseLesson(id, title, subtitle, phrases, opts) {
    opts = opts || {};
    var p = phrases.map(function (x) {
      if (typeof x === 'string') return { en: x, ku: '', ex: '' };
      return { en: x.en, ku: x.ku || '', ex: x.ex || '' };
    });

    var steps = [
      teach(
        title,
        opts.intro || subtitle,
        p.map(function (x) {
          return x.en + ' = ' + x.ku + (x.ex ? ' — ' + x.ex : '');
        })
      ),
      match('ڕستەکان بگونجێنە', p.map(function (x) {
        return [x.en, x.ku];
      }), opts.matchNote),
      listen(p[0].en, p[0].ku)
    ];

    if (opts.extraSteps) {
      steps = steps.concat(opts.extraSteps);
    }

    var quiz = [];
    p.slice(0, 3).forEach(function (item) {
      var others = p
        .filter(function (x) {
          return x.en !== item.en;
        })
        .map(function (x) {
          return x.ku;
        });
      quiz.push(
        mcq(
          'واتای «' + item.en + '» چییە؟',
          item.ku,
          pickDistractors(item.ku, others, 3),
          'ڕستەکە بیربکەرەوە: ' + item.en
        )
      );
    });

    if (opts.extraQuiz) {
      quiz = quiz.concat(opts.extraQuiz);
    }

    return {
      id: id,
      title: title,
      subtitle: subtitle,
      goal: opts.goal || subtitle,
      steps: steps,
      quiz: quiz,
      minAccuracy: typeof opts.minAccuracy === 'number' ? opts.minAccuracy : MIN_ACCURACY,
      xp: typeof opts.xp === 'number' ? opts.xp : XP_PER_LESSON
    };
  }

  function buildStage(id, order, title, subtitle, units) {
    return {
      id: id,
      order: order,
      title: title,
      subtitle: subtitle,
      units: units
    };
  }

  function buildUnit(id, order, title, subtitle, lessons) {
    return {
      id: id,
      order: order,
      title: title,
      subtitle: subtitle,
      lessons: lessons
    };
  }

  /* ==========================================================================
   * 6. Curriculum Data
   * ======================================================================== */
  function buildCurriculum() {
    var stages = [];

    /* ------------------------------------------------------------------------
     * STAGE 1 — A0 Absolute Zero
     * ---------------------------------------------------------------------- */
    stages.push(
      buildStage('a0', 0, 'A0 — سفر', 'لە سفرەوە دەست پێبکە: پیت، دەنگ، ژمارە و سڵاو', [
        buildUnit('u1', 0, 'یەکەم پیت و دەنگ', 'A, B, C — دەنگەکان و وشەی یەکەم', [
          wordLesson(
            'a0-u1-l1',
            'A, B, C — یەکەم پیتەکان',
            'پیتەکانی A، B، C و دەنگەکانیان',
            [
              { en: 'apple', ku: 'سێو', ex: 'An apple is red.' },
              { en: 'book', ku: 'کتێب', ex: 'This is a book.' },
              { en: 'cat', ku: 'پشیلە', ex: 'The cat is small.' }
            ],
            {
              intro:
                'A = /æ/ وەک لە apple، B = /b/ وەک لە book، C = /k/ وەک لە cat. ' +
                'ئەم پیتانە یەکەم هەنگاوی خوێندنەوەن.',
              extraSteps: [
                yesno('وشەی «cat» ئاژەڵە؟ بەڵێ یان نەخێر.', true, 'بەڵێ، cat = پشیلە.')
              ]
            }
          ),
          wordLesson(
            'a0-u1-l2',
            'D, E, F — پیتەکانی تر',
            'D = /d/، E = /e/، F = /f/',
            [
              { en: 'dog', ku: 'سەگ', ex: 'The dog is big.' },
              { en: 'egg', ku: 'هێلکە', ex: 'I eat an egg.' },
              { en: 'fish', ku: 'ماسی', ex: 'The fish is in water.' }
            ],
            {
              intro:
                'D = /d/ وەک لە dog، E = /e/ وەک لە egg، F = /f/ وەک لە fish. ' +
                'دەنگەکان بەرز و ڕوون بڵێ.',
              extraSteps: [
                mcq('کام پیت دەنگی /f/ دەدات؟', 'F', ['D', 'E'], 'F = /f/ وەک fish.')
              ]
            }
          ),
          phraseLesson(
            'a0-u1-l3',
            'سڵاوکردن ١ — Hello / Hi',
            'سڵاو، خوات لەگەڵ، بەڵێ و نەخێر',
            [
              { en: 'Hello', ku: 'سڵاو', ex: 'Hello, Ali!' },
              { en: 'Hi', ku: 'سڵاو (نێرم)', ex: 'Hi, Sara!' },
              { en: 'Goodbye', ku: 'خوات لەگەڵ', ex: 'Goodbye, teacher!' },
              { en: 'Yes', ku: 'بەڵێ', ex: 'Yes, I am a student.' },
              { en: 'No', ku: 'نەخێر', ex: 'No, I am not.' }
            ],
            {
              intro:
                'Hello و Hi بۆ سڵاوکردن بەکاردێن. Goodbye بۆ ماڵئاوایی. ' +
                'Yes = بەڵێ، No = نەخێر.',
              extraSteps: [
                yesno('«Hello» بۆ سڵاوکردن بەکاردێت؟', true, 'بەڵێ، Hello = سڵاو.')
              ]
            }
          ),
          wordLesson(
            'a0-u1-l4',
            'ژمارە ١–٥ و جێناوەکان',
            'One to Five — I, you, he, she',
            [
              { en: 'one', ku: 'یەک', ex: 'One book.' },
              { en: 'two', ku: 'دوو', ex: 'Two cats.' },
              { en: 'three', ku: 'سێ', ex: 'Three apples.' },
              { en: 'four', ku: 'چوار', ex: 'Four eggs.' },
              { en: 'five', ku: 'پێنج', ex: 'Five dogs.' }
            ],
            {
              intro:
                'ژمارەکان: one, two, three, four, five. ' +
                'جێناوەکان: I = من، you = تۆ، he = ئەو (کوڕ)، she = ئەو (کچ).',
              extraSteps: [
                fill('ژمارە ٢ بە ئینگلیزی بنووسە:', 'two', 't...', 'two = دوو'),
                mcq('«من» بە ئینگلیزی چییە؟', 'I', ['you', 'he'], 'I = من')
              ],
              extraQuiz: [
                mcq('«سێ» بە ئینگلیزی چییە؟', 'three', ['two', 'five'], 'three = سێ')
              ]
            }
          )
        ]),

        buildUnit('u2', 1, 'وشە بنەڕەتییەکان', 'ئاو، نان، خێزان، ڕەنگ و ئەم/ئەو', [
          wordLesson(
            'a0-u2-l1',
            'ئاو، نان، چا — Water, Bread, Tea',
            'وشەی خواردن و خواردنەوە',
            [
              { en: 'water', ku: 'ئاو', ex: 'I drink water.' },
              { en: 'bread', ku: 'نان', ex: 'I eat bread.' },
              { en: 'tea', ku: 'چا', ex: 'I drink tea.' }
            ],
            {
              intro: 'ئەم وشەیانە ڕۆژانە بەکاردێن. دەمەوێت = I want.',
              extraSteps: [
                fill('«ئاو» بە ئینگلیزی بنووسە:', 'water', 'w...', 'water = ئاو')
              ]
            }
          ),
          wordLesson(
            'a0-u2-l2',
            'خێزان — Family',
            'دایک، باوک، خوشک، برا',
            [
              { en: 'mother', ku: 'دایک', ex: 'My mother is kind.' },
              { en: 'father', ku: 'باوک', ex: 'My father works.' },
              { en: 'sister', ku: 'خوشک', ex: 'My sister studies.' },
              { en: 'brother', ku: 'برا', ex: 'My brother plays.' }
            ],
            {
              intro:
                'خێزان = family. my = من، your = تۆ. ' +
                'my mother = دایکی من.',
              extraSteps: [
                mcq('«خوشک» بە ئینگلیزی چییە؟', 'sister', ['brother', 'mother'], 'sister = خوشک')
              ]
            }
          ),
          wordLesson(
            'a0-u2-l3',
            'ڕەنگەکان ١ — Colors',
            'سوور، شین، سەوز، زەرد',
            [
              { en: 'red', ku: 'سوور', ex: 'A red car.' },
              { en: 'blue', ku: 'شین', ex: 'A blue sky.' },
              { en: 'green', ku: 'سەوز', ex: 'A green tree.' },
              { en: 'yellow', ku: 'زەرد', ex: 'A yellow flower.' }
            ],
            {
              intro:
                'لە ئینگلیزیدا ڕەنگ پێش ناو دێت: a red car (نەک a car red).',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['a', 'red', 'car'], 'a red car', 'a red car = ئۆتۆمبێلێکی سوور')
              ]
            }
          ),
          phraseLesson(
            'a0-u2-l4',
            'ئەم/ئەو — This / That',
            'This is... / That is...',
            [
              { en: 'This is a book.', ku: 'ئەمە کتێبێکە.', ex: '' },
              { en: 'That is a car.', ku: 'ئەوە ئۆتۆمبێلێکە.', ex: '' },
              { en: 'This is water.', ku: 'ئەمە ئاوە.', ex: '' },
              { en: 'That is bread.', ku: 'ئەوە نانە.', ex: '' }
            ],
            {
              intro: 'This = ئەمە (نزیک)، That = ئەوە (دوور).',
              extraSteps: [
                yesno('«This» بۆ شتێکی نزیک بەکاردێت؟', true, 'بەڵێ، This = ئەمە.')
              ]
            }
          )
        ])
      ])
    );

    /* ------------------------------------------------------------------------
     * STAGE 2 — A0+ Micro-phrases & Survival
     * ---------------------------------------------------------------------- */
    stages.push(
      buildStage('a0p', 1, 'A0+ — ڕستەی کورت', 'ڕستەی مانەوە و گفتوگای کورت', [
        buildUnit('u3', 2, 'ڕستەی مانەوە', 'سوپاس، ببوورە، چەندە؟', [
          phraseLesson(
            'a0p-u3-l1',
            'Thank you / Please / Sorry',
            'سوپاس، بەزەحمەت، ببوورە',
            [
              { en: 'Thank you', ku: 'سوپاس', ex: 'Thank you, Ali.' },
              { en: 'Please', ku: 'بەزەحمەت', ex: 'Water, please.' },
              { en: 'Sorry', ku: 'ببوورە', ex: 'Sorry, I am late.' }
            ],
            {
              intro:
                'Thank you = سوپاس. Please = بەزەحمەت (بۆ داواکردن). ' +
                'Sorry = ببوورە (دوای هەڵە).',
              extraSteps: [
                mcq('دوای هەڵە چی دەڵێیت؟', 'Sorry', ['Please', 'Hello'], 'Sorry = ببوورە')
              ]
            }
          ),
          phraseLesson(
            'a0p-u3-l2',
            'Excuse me / Where is...?',
            'ببوورە، ... لە کوێیە؟',
            [
              { en: 'Excuse me', ku: 'ببوورە (بۆ سەرنج)', ex: 'Excuse me, where is the bank?' },
              { en: 'Where is the bus stop?', ku: 'وێستگەی پاسەکە لە کوێیە؟', ex: '' },
              { en: 'Where is the bank?', ku: 'بانکەکە لە کوێیە؟', ex: '' },
              { en: 'Where is the school?', ku: 'قوتابخانەکە لە کوێیە؟', ex: '' }
            ],
            {
              intro:
                'Excuse me پێش پرسیار بەکاردێت. Where is...? = ... لە کوێیە؟',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['Where', 'is', 'the', 'bank'], 'Where is the bank', 'Where is the bank? = بانکەکە لە کوێیە؟')
              ]
            }
          ),
          wordLesson(
            'a0p-u3-l3',
            'How much? + ژمارە ٦–١٠',
            'ئەمە چەندە؟ — Six to Ten',
            [
              { en: 'six', ku: 'شەش', ex: 'Six books.' },
              { en: 'seven', ku: 'حەوت', ex: 'Seven days.' },
              { en: 'eight', ku: 'هەشت', ex: 'Eight hours.' },
              { en: 'nine', ku: 'نۆ', ex: 'Nine cats.' },
              { en: 'ten', ku: 'دە', ex: 'Ten apples.' }
            ],
            {
              intro:
                'How much is this? = ئەمە چەندە؟ ' +
                'ژمارە ٦–١٠: six, seven, eight, nine, ten.',
              extraSteps: [
                fill('«حەوت» بە ئینگلیزی بنووسە:', 'seven', 's...', 'seven = حەوت'),
                mcq('«How much is this?» مانای چییە؟', 'ئەمە چەندە؟', ['ئەمە چییە؟', 'ئەمە لە کوێیە؟'], 'How much = چەند')
              ],
              extraQuiz: [
                mcq('«نۆ» بە ئینگلیزی چییە؟', 'nine', ['seven', 'ten'], 'nine = نۆ')
              ]
            }
          ),
          phraseLesson(
            'a0p-u3-l4',
            'I don\'t understand / Repeat please',
            'تێناگەم، دووبارە بکەرەوە',
            [
              { en: 'I don\'t understand.', ku: 'تێناگەم.', ex: '' },
              { en: 'Repeat, please.', ku: 'دووبارە بکەرەوە، بەزەحمەت.', ex: '' },
              { en: 'Speak slowly, please.', ku: 'بە هێواشی بدوێ، بەزەحمەت.', ex: '' },
              { en: 'I understand.', ku: 'تێدەگەم.', ex: '' }
            ],
            {
              intro:
                'I don\'t understand = تێناگەم. ' +
                'Repeat, please = دووبارە بکەرەوە. Speak slowly = بە هێواشی بدوێ.',
              extraSteps: [
                yesno('«I don\'t understand» واتە تێدەگەم؟', false, 'نەخێر، واتە تێناگەم.')
              ]
            }
          )
        ]),

        buildUnit('u4', 3, 'کافێ و بازاڕ', 'داواکردن، فرۆشتن و پارەدان', [
          phraseLesson(
            'a0p-u4-l1',
            'A cup of tea, please',
            'داواکردن لە کافێ',
            [
              { en: 'A cup of tea, please.', ku: 'یە کوپ چا، بەزەحمەت.', ex: '' },
              { en: 'A glass of water, please.', ku: 'یە گلاس ئاو، بەزەحمەت.', ex: '' },
              { en: 'Here you are.', ku: 'فەرموو.', ex: '' },
              { en: 'Thank you.', ku: 'سوپاس.', ex: '' }
            ],
            {
              intro:
                'A cup of = یە کوپ لە. A glass of = یە گلاس لە. ' +
                'Here you are = فەرموو (کاتێک شتێک دەدەیت).',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['A', 'cup', 'of', 'tea', 'please'], 'A cup of tea please', 'A cup of tea, please.')
              ]
            }
          ),
          wordLesson(
            'a0p-u4-l2',
            'I want bread / rice / cheese',
            'دەمەوێت نان، برنج، پەنیر',
            [
              { en: 'bread', ku: 'نان', ex: 'I want bread.' },
              { en: 'rice', ku: 'برنج', ex: 'I want rice.' },
              { en: 'cheese', ku: 'پەنیر', ex: 'I want cheese.' }
            ],
            {
              intro: 'I want = دەمەوێت. I want bread = دەمەوێت نان.',
              extraSteps: [
                fill('«برنج» بە ئینگلیزی بنووسە:', 'rice', 'r...', 'rice = برنج')
              ]
            }
          ),
          phraseLesson(
            'a0p-u4-l3',
            'Can I have...? / How much?',
            'دەتوانم ...م هەبێت؟ / چەندە؟',
            [
              { en: 'Can I have a coffee, please?', ku: 'دەتوانم قاوەیەکم هەبێت، بەزەحمەت؟', ex: '' },
              { en: 'How much is it?', ku: 'چەندە؟', ex: '' },
              { en: 'It is five dollars.', ku: 'پێنج دۆلارە.', ex: '' },
              { en: 'Here is the money.', ku: 'ئەمەش پارەکە.', ex: '' }
            ],
            {
              intro:
                'Can I have...? = دەتوانم ...م هەبێت؟ ' +
                'How much is it? = چەندە؟',
              extraSteps: [
                mcq('«How much is it?» مانای چییە؟', 'چەندە؟', ['چییە؟', 'لە کوێیە؟'], 'How much = چەند')
              ]
            }
          ),
          phraseLesson(
            'a0p-u4-l4',
            'Unit 4 — ڕۆڵبینی کافێ و بازاڕ',
            'گفتوگۆی کورت',
            [
              { en: 'Good morning. A cup of tea, please.', ku: 'بەیانیت باش. یە کوپ چا، بەزەحمەت.', ex: '' },
              { en: 'Here you are. That is two dollars.', ku: 'فەرموو. دوو دۆلارە.', ex: '' },
              { en: 'Thank you very much.', ku: 'زۆر سوپاس.', ex: '' },
              { en: 'You are welcome.', ku: 'شایەنی نییە.', ex: '' }
            ],
            {
              intro: 'ئەم ڕستەیە کورتە و بۆ کافێ و بازاڕ بەکاردێت.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['A', 'cup', 'of', 'tea', 'please'], 'A cup of tea please', 'A cup of tea, please.')
              ]
            }
          )
        ])
      ])
    );

    /* ------------------------------------------------------------------------
     * STAGE 3 — A1 Foundations
     * ---------------------------------------------------------------------- */
    stages.push(
      buildStage('a1f', 2, 'A1 Foundations — بناغە', 'خۆناساندن و ڕۆتینی ڕۆژانە', [
        buildUnit('u5', 4, 'خۆناساندن', 'ناو، شار، تەمەن و کار', [
          phraseLesson(
            'a1f-u5-l1',
            'What is your name? / My name is...',
            'ناوت چییە؟ — ناوی من ...',
            [
              { en: 'What is your name?', ku: 'ناوت چییە؟', ex: '' },
              { en: 'My name is Ali.', ku: 'ناوی من عەلییە.', ex: '' },
              { en: 'Nice to meet you.', ku: 'خۆشحاڵم بە بینینت.', ex: '' },
              { en: 'I am from Kurdistan.', ku: 'من لە کوردستانم.', ex: '' }
            ],
            {
              intro:
                'What is your name? = ناوت چییە؟ ' +
                'My name is... = ناوی من ...',
              extraSteps: [
                fill('My ___ is Ali.', 'name', 'n...', 'My name is Ali.')
              ]
            }
          ),
          phraseLesson(
            'a1f-u5-l2',
            'Where are you from?',
            'تۆ لە کوێیت؟ — من لە ...م',
            [
              { en: 'Where are you from?', ku: 'تۆ لە کوێیت؟', ex: '' },
              { en: 'I am from Kalar.', ku: 'من لە کەلارم.', ex: '' },
              { en: 'I live in Erbil.', ku: 'من لە هەولێر دەژیم.', ex: '' },
              { en: 'I study English.', ku: 'ئینگلیزی دەخوێنم.', ex: '' }
            ],
            {
              intro:
                'Where are you from? = تۆ لە کوێیت؟ ' +
                'I am from... = من لە ...م. I live in... = من لە ... دەژیم.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['I', 'am', 'from', 'Kalar'], 'I am from Kalar', 'I am from Kalar.')
              ]
            }
          ),
          wordLesson(
            'a1f-u5-l3',
            'How old are you?',
            'چەند ساڵت هەیە؟ — ژمارە ١١–٢٠',
            [
              { en: 'eleven', ku: 'یازدە', ex: 'Eleven years old.' },
              { en: 'twelve', ku: 'دوازدە', ex: 'Twelve years old.' },
              { en: 'thirteen', ku: 'سێزدە', ex: 'Thirteen years old.' },
              { en: 'fourteen', ku: 'چواردە', ex: 'Fourteen years old.' },
              { en: 'fifteen', ku: 'پازدە', ex: 'Fifteen years old.' }
            ],
            {
              intro:
                'How old are you? = چەند ساڵت هەیە؟ ' +
                'I am ... years old = من ... ساڵم.',
              extraSteps: [
                fill('«دوازدە» بە ئینگلیزی بنووسە:', 'twelve', 't...', 'twelve = دوازدە'),
                mcq('«How old are you?» مانای چییە؟', 'چەند ساڵت هەیە؟', ['ناوت چییە؟', 'لە کوێیت؟'], 'How old = چەند ساڵ')
              ]
            }
          ),
          phraseLesson(
            'a1f-u5-l4',
            'I live / I study / I work',
            'من دەژیم / دەخوێنم / کار دەکەم',
            [
              { en: 'I live in Erbil.', ku: 'من لە هەولێر دەژیم.', ex: '' },
              { en: 'I study English.', ku: 'ئینگلیزی دەخوێنم.', ex: '' },
              { en: 'I work in a school.', ku: 'لە قوتابخانەیەک کار دەکەم.', ex: '' },
              { en: 'I am a student.', ku: 'من قوتابیم.', ex: '' }
            ],
            {
              intro:
                'I live in... = لە ... دەژیم. ' +
                'I study... = ... دەخوێنم. I work in... = لە ... کار دەکەم.',
              extraSteps: [
                mcq('«I study English» مانای چییە؟', 'ئینگلیزی دەخوێنم', ['ئینگلیزی دەنووسم', 'ئینگلیزی دەخۆم'], 'study = خوێندن')
              ]
            }
          )
        ]),

        buildUnit('u6', 5, 'ڕۆتینی ڕۆژانە', 'هەڵستان، خواردن، چوون و خەوتن', [
          phraseLesson(
            'a1f-u6-l1',
            'I wake up / brush teeth / eat breakfast',
            'ڕۆتینی بەیانی',
            [
              { en: 'I wake up at seven.', ku: 'لە حەوت هەڵدەستم.', ex: '' },
              { en: 'I brush my teeth.', ku: 'ددانم دەشۆم.', ex: '' },
              { en: 'I eat breakfast.', ku: 'نانەبەیان دەخۆم.', ex: '' },
              { en: 'I go to school.', ku: 'دەچم بۆ قوتابخانە.', ex: '' }
            ],
            {
              intro:
                'wake up = هەڵسان. brush teeth = ددان شوشتن. ' +
                'eat breakfast = نانەبەیان خواردن.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['I', 'wake', 'up', 'at', 'seven'], 'I wake up at seven', 'I wake up at seven.')
              ]
            }
          ),
          phraseLesson(
            'a1f-u6-l2',
            'I go to school / work / home',
            'دەچم بۆ قوتابخانە / کار / ماڵەوە',
            [
              { en: 'I go to school.', ku: 'دەچم بۆ قوتابخانە.', ex: '' },
              { en: 'I go to work.', ku: 'دەچم بۆ کار.', ex: '' },
              { en: 'I go home.', ku: 'دەچمەوە ماڵەوە.', ex: '' },
              { en: 'I sleep at night.', ku: 'شەوان دەخەوم.', ex: '' }
            ],
            {
              intro:
                'go to school = چوون بۆ قوتابخانە. ' +
                'go to work = چوون بۆ کار. go home = چوونەوە ماڵەوە.',
              extraSteps: [
                fill('I go ___ school.', 'to', 't...', 'go to school')
              ]
            }
          ),
          wordLesson(
            'a1f-u6-l3',
            'Present Simple — I / You / We / They',
            'کردار لەگەڵ I, you, we, they بێ -s دەمێنێتەوە',
            [
              { en: 'study', ku: 'دەخوێنم', ex: 'I study every day.' },
              { en: 'work', ku: 'کار دەکەم', ex: 'You work here.' },
              { en: 'eat', ku: 'دەخۆم', ex: 'We eat lunch.' },
              { en: 'sleep', ku: 'دەخەوم', ex: 'They sleep early.' }
            ],
            {
              intro:
                'لەگەڵ I, you, we, they کردار بێ -s دەمێنێتەوە: ' +
                'I study, you work, we eat, they sleep.',
              extraSteps: [
                mcq('I ___ English every day.', 'study', ['studies', 'studying'], 'لەگەڵ I کردار بێ -s.')
              ]
            }
          ),
          wordLesson(
            'a1f-u6-l4',
            'Present Simple — He / She / It + s',
            'کردار لەگەڵ he, she, it -s وەردەگرێت',
            [
              { en: 'studies', ku: 'دەخوێنێت', ex: 'He studies English.' },
              { en: 'works', ku: 'کار دەکات', ex: 'She works in a school.' },
              { en: 'sleeps', ku: 'دەخەوێت', ex: 'It sleeps at night.' },
              { en: 'eats', ku: 'دەخوات', ex: 'She eats bread.' }
            ],
            {
              intro:
                'لەگەڵ he, she, it کردار -s وەردەگرێت: ' +
                'He studies, she works, it sleeps.',
              extraSteps: [
                mcq('She ___ in a school.', 'works', ['work', 'working'], 'لەگەڵ she کردار -s.')
              ]
            }
          )
        ])
      ])
    );

    /* ------------------------------------------------------------------------
     * STAGE 4 — A1 Core
     * ---------------------------------------------------------------------- */
    stages.push(
      buildStage('a1c', 3, 'A1 Core — ناوەک', 'پرسیار، وەڵام و ئاراستە', [
        buildUnit('u7', 6, 'پرسیار و وەڵام', 'Yes/No، WH، Can you...?', [
          phraseLesson(
            'a1c-u7-l1',
            'Yes/No Questions',
            'Are you...? / Do you...?',
            [
              { en: 'Are you a student?', ku: 'تۆ قوتابیت؟', ex: 'Yes, I am.' },
              { en: 'Do you like tea?', ku: 'چات خۆشدەوێت؟', ex: 'Yes, I do.' },
              { en: 'Are you from Kalar?', ku: 'تۆ لە کەلاریت؟', ex: 'No, I am not.' },
              { en: 'Do you speak English?', ku: 'ئینگلیزی دەدوێیت؟', ex: 'Yes, I do.' }
            ],
            {
              intro:
                'Are you...? = تۆ ...یت؟ Do you...? = تۆ ... دەکەیت؟ ' +
                'وەڵام: Yes, I am. / No, I am not. Yes, I do. / No, I don\'t.',
              extraSteps: [
                mcq('___ you a student?', 'Are', ['Do', 'Is'], 'Are you a student?')
              ]
            }
          ),
          wordLesson(
            'a1c-u7-l2',
            'WH-Questions',
            'What / Where / Who / When',
            [
              { en: 'what', ku: 'چی', ex: 'What is this?' },
              { en: 'where', ku: 'کوێ', ex: 'Where are you?' },
              { en: 'who', ku: 'کێ', ex: 'Who is he?' },
              { en: 'when', ku: 'کەی', ex: 'When is the class?' }
            ],
            {
              intro:
                'What = چی، Where = کوێ، Who = کێ، When = کەی. ' +
                'ئەم پرسیارانە زۆر بەکاردێن.',
              extraSteps: [
                mcq('«Where» مانای چییە؟', 'کوێ', ['کێ', 'کەی'], 'Where = کوێ')
              ]
            }
          ),
          phraseLesson(
            'a1c-u7-l3',
            'Can you...? / I can / I can\'t',
            'دەتوانیت...? — دەتوانم / ناتوانم',
            [
              { en: 'Can you speak English?', ku: 'دەتوانیت ئینگلیزی بدوێیت؟', ex: '' },
              { en: 'Yes, I can.', ku: 'بەڵێ، دەتوانم.', ex: '' },
              { en: 'No, I can\'t.', ku: 'نەخێر، ناتوانم.', ex: '' },
              { en: 'I can help you.', ku: 'دەتوانم یارمەتیت بدەم.', ex: '' }
            ],
            {
              intro:
                'Can you...? = دەتوانیت ...؟ ' +
                'Yes, I can. = بەڵێ، دەتوانم. No, I can\'t. = نەخێر، ناتوانم.',
              extraSteps: [
                fill('I ___ speak English.', 'can', 'c...', 'I can speak English.')
              ]
            }
          ),
          phraseLesson(
            'a1c-u7-l4',
            'Question Review & Role-play',
            'پێداچوونەوەی پرسیارەکان',
            [
              { en: 'What is your name?', ku: 'ناوت چییە؟', ex: '' },
              { en: 'Where are you from?', ku: 'تۆ لە کوێیت؟', ex: '' },
              { en: 'How old are you?', ku: 'چەند ساڵت هەیە؟', ex: '' },
              { en: 'Can you help me?', ku: 'دەتوانیت یارمەتیم بدەیت؟', ex: '' }
            ],
            {
              intro: 'ئەم پرسیارانە لە گفتوگای ڕۆژانەدا زۆر بەکاردێن.',
              extraSteps: [
                order('پرسیارەکە ڕێک بخە:', ['Where', 'are', 'you', 'from'], 'Where are you from', 'Where are you from?')
              ]
            }
          )
        ]),

        buildUnit('u8', 7, 'شوێن و ئاراستە', 'چەپ، ڕاست، لەسەر، لەژێر', [
          phraseLesson(
            'a1c-u8-l1',
            'Turn left / Turn right / Go straight',
            'بەچەپ بپێچە، بەڕاست بپێچە، ڕاستەوخۆ بڕۆ',
            [
              { en: 'Turn left.', ku: 'بەچەپ بپێچە.', ex: '' },
              { en: 'Turn right.', ku: 'بەڕاست بپێچە.', ex: '' },
              { en: 'Go straight.', ku: 'ڕاستەوخۆ بڕۆ.', ex: '' },
              { en: 'The bus stop is near.', ku: 'وێستگەی پاسەکە لە نزیکە.', ex: '' }
            ],
            {
              intro:
                'Turn left = بەچەپ بپێچە. Turn right = بەڕاست بپێچە. ' +
                'Go straight = ڕاستەوخۆ بڕۆ.',
              extraSteps: [
                mcq('«بەچەپ بپێچە» بە ئینگلیزی چییە؟', 'Turn left', ['Turn right', 'Go straight'], 'left = چەپ')
              ]
            }
          ),
          wordLesson(
            'a1c-u8-l2',
            'Prepositions — in / on / under / near',
            'لەناو، لەسەر، لەژێر، لەنزیک',
            [
              { en: 'in', ku: 'لەناو', ex: 'The book is in the bag.' },
              { en: 'on', ku: 'لەسەر', ex: 'The book is on the table.' },
              { en: 'under', ku: 'لەژێر', ex: 'The cat is under the table.' },
              { en: 'near', ku: 'لەنزیک', ex: 'The school is near the bank.' }
            ],
            {
              intro:
                'in = لەناو، on = لەسەر، under = لەژێر، near = لەنزیک. ' +
                'The book is on the table = کتێبەکە لەسەر مێزەکەیە.',
              extraSteps: [
                fill('The book is ___ the table. (لەسەر)', 'on', 'o...', 'on = لەسەر')
              ]
            }
          ),
          phraseLesson(
            'a1c-u8-l3',
            'There is / There are',
            'هەیە / هەن',
            [
              { en: 'There is a book on the table.', ku: 'کتێبێک لەسەر مێزەکەیە.', ex: '' },
              { en: 'There are two books.', ku: 'دوو کتێب هەن.', ex: '' },
              { en: 'There is a school near my home.', ku: 'قوتابخانەیەک لە نزیک ماڵەوەی من هەیە.', ex: '' },
              { en: 'There are many cars.', ku: 'ئۆتۆمبێلی زۆر هەن.', ex: '' }
            ],
            {
              intro:
                'There is = یەک شت هەیە. There are = چەند شتێک هەن.',
              extraSteps: [
                mcq('There ___ a book on the table.', 'is', ['are', 'am'], 'بۆ یەک شت there is.')
              ]
            }
          ),
          phraseLesson(
            'a1c-u8-l4',
            'At the Market / Directions Role-play',
            'لە بازاڕ و ئاراستە',
            [
              { en: 'Excuse me, where is the market?', ku: 'ببوورە، بازاڕەکە لە کوێیە؟', ex: '' },
              { en: 'Go straight, then turn left.', ku: 'ڕاستەوخۆ بڕۆ، پاشان بەچەپ بپێچە.', ex: '' },
              { en: 'How much is this?', ku: 'ئەمە چەندە؟', ex: '' },
              { en: 'It is ten dollars.', ku: 'دە دۆلارە.', ex: '' }
            ],
            {
              intro: 'ئەم ڕستەیە بۆ دۆزینەوەی ڕێگا و بازاڕ بەکاردێت.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['Go', 'straight', 'then', 'turn', 'left'], 'Go straight then turn left', 'Go straight, then turn left.')
              ]
            }
          )
        ])
      ])
    );

    /* ------------------------------------------------------------------------
     * STAGE 5 — A1 Mastery
     * ---------------------------------------------------------------------- */
    stages.push(
      buildStage('a1m', 4, 'A1 Mastery — شارەزایی', 'گفتوگۆی کۆتایی و پێداچوونەوە', [
        buildUnit('u9', 8, 'گفتوگۆی ڕۆژانە', 'کافێ، بازاڕ، خێزان و پلان', [
          phraseLesson(
            'a1m-u9-l1',
            'At the Café — Ordering Food',
            'داواکردنی خواردن لە کافێ',
            [
              { en: 'Can I have the menu, please?', ku: 'دەتوانم مێنیوەکەم هەبێت، بەزەحمەت؟', ex: '' },
              { en: 'I would like a sandwich.', ku: 'حەز دەکەم ساندویچێک.', ex: '' },
              { en: 'The bill, please.', ku: 'حیسابەکە، بەزەحمەت.', ex: '' },
              { en: 'Here you are.', ku: 'فەرموو.', ex: '' }
            ],
            {
              intro:
                'I would like... = حەز دەکەم... ' +
                'The bill, please = حیسابەکە، بەزەحمەت.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['I', 'would', 'like', 'a', 'sandwich'], 'I would like a sandwich', 'I would like a sandwich.')
              ]
            }
          ),
          phraseLesson(
            'a1m-u9-l2',
            'At the Shop — Buying & Paying',
            'کڕین و پارەدان',
            [
              { en: 'How much does it cost?', ku: 'چەندی لێدێت؟', ex: '' },
              { en: 'I will take it.', ku: 'دەیمگرم.', ex: '' },
              { en: 'Here is your change.', ku: 'ئەمەش باقییەکەت.', ex: '' },
              { en: 'Thank you for your help.', ku: 'سوپاس بۆ یارمەتیت.', ex: '' }
            ],
            {
              intro:
                'How much does it cost? = چەندی لێدێت؟ ' +
                'I will take it = دەیمگرم.',
              extraSteps: [
                mcq('«How much does it cost?» مانای چییە؟', 'چەندی لێدێت؟', ['چییە؟', 'لە کوێیە؟'], 'cost = نرخ')
              ]
            }
          ),
          phraseLesson(
            'a1m-u9-l3',
            'Talking about Family & Friends',
            'قسەکردن دەربارەی خێزان و هاوڕێ',
            [
              { en: 'This is my friend, Ali.', ku: 'ئەمە هاوڕێی منە، عەلی.', ex: '' },
              { en: 'She is my sister.', ku: 'ئەو خوشکمە.', ex: '' },
              { en: 'We live in Erbil.', ku: 'ئێمە لە هەولێر دەژین.', ex: '' },
              { en: 'I love my family.', ku: 'خێزانم خۆشدەوێت.', ex: '' }
            ],
            {
              intro:
                'This is my friend = ئەمە هاوڕێی منە. ' +
                'She is my sister = ئەو خوشکمە.',
              extraSteps: [
                fill('This is my ___, Ali.', 'friend', 'f...', 'friend = هاوڕێ')
              ]
            }
          ),
          phraseLesson(
            'a1m-u9-l4',
            'Making Plans',
            'I want to / I would like to / Let\'s',
            [
              { en: 'I want to go home.', ku: 'دەمەوێت بچمەوە ماڵەوە.', ex: '' },
              { en: 'I would like to eat.', ku: 'حەز دەکەم بخۆم.', ex: '' },
              { en: 'Let\'s go to the café.', ku: 'وەرە بچین بۆ کافێ.', ex: '' },
              { en: 'I want to learn English.', ku: 'دەمەوێت ئینگلیزی فێرببم.', ex: '' }
            ],
            {
              intro:
                'I want to... = دەمەوێت... ' +
                'I would like to... = حەز دەکەم... Let\'s... = وەرە...',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['I', 'want', 'to', 'learn', 'English'], 'I want to learn English', 'I want to learn English.')
              ]
            }
          )
        ]),

        buildUnit('u10', 9, 'A1 Mastery Review', 'پێداچوونەوەی گشتی و تاقیکردنەوەی کۆتایی', [
          phraseLesson(
            'a1m-u10-l1',
            'Review — Greetings & Introductions',
            'پێداچوونەوەی سڵاو و خۆناساندن',
            [
              { en: 'Hello, my name is Sara.', ku: 'سڵاو، ناوی من سارایە.', ex: '' },
              { en: 'I am from Kalar.', ku: 'من لە کەلارم.', ex: '' },
              { en: 'Nice to meet you.', ku: 'خۆشحاڵم بە بینینت.', ex: '' },
              { en: 'I am a student.', ku: 'من قوتابیم.', ex: '' }
            ],
            {
              intro: 'ئەم ڕستەیە کورتەی خۆناساندنە.',
              extraSteps: [
                mcq('«Nice to meet you» مانای چییە؟', 'خۆشحاڵم بە بینینت', ['خوات لەگەڵ', 'سوپاس'], 'بۆ یەکەم بینین.')
              ]
            }
          ),
          phraseLesson(
            'a1m-u10-l2',
            'Review — Daily Routine & Time',
            'پێداچوونەوەی ڕۆتینی ڕۆژانە',
            [
              { en: 'I wake up at seven.', ku: 'لە حەوت هەڵدەستم.', ex: '' },
              { en: 'I go to school at eight.', ku: 'لە هەشت دەچم بۆ قوتابخانە.', ex: '' },
              { en: 'I study in the evening.', ku: 'ئێواران دەخوێنم.', ex: '' },
              { en: 'I sleep at night.', ku: 'شەوان دەخەوم.', ex: '' }
            ],
            {
              intro: 'ڕۆتینی ڕۆژانە بە کردارە سادەکان دەبێت.',
              extraSteps: [
                fill('I ___ up at seven.', 'wake', 'w...', 'wake up = هەڵسان')
              ]
            }
          ),
          phraseLesson(
            'a1m-u10-l3',
            'Review — Questions & Directions',
            'پێداچوونەوەی پرسیار و ئاراستە',
            [
              { en: 'Where is the bus stop?', ku: 'وێستگەی پاسەکە لە کوێیە؟', ex: '' },
              { en: 'Go straight, then turn right.', ku: 'ڕاستەوخۆ بڕۆ، پاشان بەڕاست بپێچە.', ex: '' },
              { en: 'Can you help me?', ku: 'دەتوانیت یارمەتیم بدەیت؟', ex: '' },
              { en: 'How much is this?', ku: 'ئەمە چەندە؟', ex: '' }
            ],
            {
              intro: 'پرسیار و ئاراستە لەگەڵ یەکتر بەکاردێن.',
              extraSteps: [
                mcq('«Turn right» مانای چییە؟', 'بەڕاست بپێچە', ['بەچەپ بپێچە', 'ڕاستەوخۆ بڕۆ'], 'right = ڕاست')
              ]
            }
          ),
          phraseLesson(
            'a1m-u10-l4',
            'A1 Mastery Capstone',
            'تاقیکردنەوەی کۆتایی A1',
            [
              { en: 'Hello, I am from Kalar.', ku: 'سڵاو، من لە کەلارم.', ex: '' },
              { en: 'I study English every day.', ku: 'هەموو ڕۆژێک ئینگلیزی دەخوێنم.', ex: '' },
              { en: 'It is eight o\'clock.', ku: 'هەشتە.' },
              { en: 'Thank you very much.', ku: 'زۆر سوپاس.', ex: '' }
            ],
            {
              intro:
                'ئەم وانەیە کورتەیەکی گشتییە بۆ ئاستی A1. ' +
                'تاقیکردنەوەکە تەواو بکە بۆ دڵنیابوون لە شارەزایی.',
              extraSteps: [
                order('ڕستەکە ڕێک بخە:', ['I', 'study', 'English', 'every', 'day'], 'I study English every day', 'I study English every day.')
              ],
              extraQuiz: [
                mcq('«Where are you from?» وەڵامی دروست چییە؟', 'I am from Kalar.', ['I am fine.', 'I am ten.'], 'Where = کوێ'),
                mcq('«She ___ English.» کامە دروستە؟', 'studies', ['study', 'studying'], 'she + s'),
                mcq('«بەڕاست بپێچە» بە ئینگلیزی چییە؟', 'Turn right', ['Turn left', 'Go straight'], 'right = ڕاست')
              ]
            }
          )
        ])
      ])
    );

    return stages;
  }

  /* ==========================================================================
   * 7. Attach Unit Checks (sampled from lesson quizzes)
   * ======================================================================== */
  function attachUnitChecks(stages) {
    stages.forEach(function (stage) {
      stage.units.forEach(function (unit) {
        var pool = [];
        unit.lessons.forEach(function (lesson) {
          lesson.quiz.forEach(function (q) {
            if (q.type === 'mcq' || q.type === 'yesno') {
              pool.push(q);
            }
          });
        });

        var selected = [];
        for (var i = 0; i < Math.min(5, pool.length); i++) {
          selected.push(pool[(i * 3) % pool.length]);
        }
        if (selected.length === 0) {
          selected.push(mcq('تاقیکردنەوەی یەکە', 'بەڵێ', ['نەخێر'], 'تەواو.'));
        }

        unit.unitCheck = {
          id: unit.id + '-check',
          title: 'تاقیکردنەوەی یەکە — ' + unit.title,
          quiz: selected,
          minAccuracy: MIN_ACCURACY,
          xp: XP_PER_UNIT_CHECK
        };
      });
    });
    return stages;
  }

  /* ==========================================================================
   * 8. Build Index Maps
   * ======================================================================== */
  var CURRICULUM = attachUnitChecks(buildCurriculum());

  var stageById = {};
  var unitById = {};
  var unitByOrder = {};
  var lessonById = {};
  var lessonList = [];
  var unitList = [];
  var stageList = [];

  CURRICULUM.forEach(function (stage) {
    stageList.push(stage);
    stageById[stage.id] = stage;
    stage.units.forEach(function (unit) {
      unit.stageId = stage.id;
      unitList.push(unit);
      unitById[unit.id] = unit;
      unitByOrder[unit.order] = unit;
      unit.lessons.forEach(function (lesson) {
        lesson.unitId = unit.id;
        lesson.stageId = stage.id;
        lessonList.push(lesson);
        lessonById[lesson.id] = lesson;
      });
    });
  });

  /* ==========================================================================
   * 9. Lock Engine
   * ======================================================================== */
  function isLessonComplete(lessonId) {
    var rec = state.lessons[lessonId];
    if (!rec) return false;
    return rec === true || !!rec.completed;
  }

  function isStepDone(lessonId, stepIndex) {
    var rec = state.steps[lessonId];
    if (!rec) return false;
    return !!rec[stepIndex];
  }

  function isUnitComplete(unitId) {
    var unit = unitById[unitId];
    if (!unit) return false;
    var allLessons = unit.lessons.every(function (lesson) {
      return isLessonComplete(lesson.id);
    });
    var check = state.unitChecks[unitId];
    return allLessons && !!(check && check.completed);
  }

  function isUnitUnlocked(unitId) {
    var unit = unitById[unitId];
    if (!unit) return false;
    if (unit.order === 0) return true;
    var prev = unitByOrder[unit.order - 1];
    return prev ? isUnitComplete(prev.id) : false;
  }

  function isLessonUnlocked(lessonId) {
    var lesson = lessonById[lessonId];
    if (!lesson) return false;
    if (!isUnitUnlocked(lesson.unitId)) return false;
    var unit = unitById[lesson.unitId];
    var index = unit.lessons.indexOf(lesson);
    if (index <= 0) return true;
    return isLessonComplete(unit.lessons[index - 1].id);
  }

  function isQuizUnlocked(lessonId) {
    if (!isLessonUnlocked(lessonId)) return false;
    var lesson = lessonById[lessonId];
    if (!lesson) return false;
    return lesson.steps.every(function (_, i) {
      return isStepDone(lessonId, i);
    });
  }

  function isUnitCheckUnlocked(unitId) {
    var unit = unitById[unitId];
    if (!unit) return false;
    if (!isUnitUnlocked(unitId)) return false;
    return unit.lessons.every(function (lesson) {
      return isLessonComplete(lesson.id);
    });
  }

  function getLessonStatus(lessonId) {
    if (!isLessonUnlocked(lessonId)) return 'locked';
    if (isLessonComplete(lessonId)) return 'completed';
    var lesson = lessonById[lessonId];
    if (!lesson) return 'locked';
    var done = lesson.steps.filter(function (_, i) {
      return isStepDone(lessonId, i);
    }).length;
    if (done > 0 || state.activeLessonId === lessonId) return 'in-progress';
    return 'available';
  }

  function getUnitStatus(unitId) {
    if (!isUnitUnlocked(unitId)) return 'locked';
    if (isUnitComplete(unitId)) return 'completed';
    var unit = unitById[unitId];
    var some = unit.lessons.some(function (lesson) {
      var status = getLessonStatus(lesson.id);
      return status === 'completed' || status === 'in-progress';
    });
    return some ? 'in-progress' : 'available';
  }

  function getStageProgress(stage) {
    var total = 0;
    var done = 0;
    stage.units.forEach(function (unit) {
      unit.lessons.forEach(function (lesson) {
        total++;
        if (isLessonComplete(lesson.id)) done++;
      });
    });
    return { total: total, done: done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function getOverallProgress() {
    var totalLessons = lessonList.length;
    var doneLessons = lessonList.filter(function (l) {
      return isLessonComplete(l.id);
    }).length;
    var totalUnits = unitList.length;
    var doneUnits = unitList.filter(function (u) {
      return isUnitComplete(u.id);
    }).length;
    var xp = 0;
    lessonList.forEach(function (l) {
      if (isLessonComplete(l.id)) xp += l.xp;
    });
    unitList.forEach(function (u) {
      if (isUnitComplete(u.id)) xp += u.unitCheck.xp;
    });
    return {
      totalLessons: totalLessons,
      doneLessons: doneLessons,
      totalUnits: totalUnits,
      doneUnits: doneUnits,
      xp: xp,
      pct: totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0
    };
  }

  /* ==========================================================================
   * 10. State Mutations (API + internal)
   * ======================================================================== */
  function completeStep(lessonId, stepIndex) {
    var lesson = lessonById[lessonId];
    if (!lesson) return { ok: false, reason: 'lesson-not-found' };
    if (!isLessonUnlocked(lessonId)) return { ok: false, reason: 'lesson-locked' };
    if (stepIndex < 0 || stepIndex >= lesson.steps.length) {
      return { ok: false, reason: 'invalid-step' };
    }
    if (stepIndex > 0 && !isStepDone(lessonId, stepIndex - 1)) {
      return { ok: false, reason: 'step-locked' };
    }

    if (!state.steps[lessonId]) state.steps[lessonId] = {};
    state.steps[lessonId][stepIndex] = true;

    if (!state.lessons[lessonId]) state.lessons[lessonId] = { attempts: 0 };
    state.lessons[lessonId].startedAt = state.lessons[lessonId].startedAt || Date.now();
    state.activeLessonId = lessonId;

    saveState();
    return { ok: true };
  }

  function gradeQuiz(quiz, answers) {
    var correct = 0;
    quiz.forEach(function (q, i) {
      var answer = answers[i];
      if (q.type === 'mcq') {
        if (answer === q.correct) correct++;
      } else if (q.type === 'yesno') {
        if (!!answer === !!q.correct) correct++;
      } else if (q.type === 'fill') {
        if (
          String(answer == null ? '' : answer)
            .trim()
            .toLowerCase() ===
          String(q.answer).trim().toLowerCase()
        ) {
          correct++;
        }
      }
    });
    return {
      correct: correct,
      total: quiz.length,
      accuracy: quiz.length ? correct / quiz.length : 0
    };
  }

  function submitQuiz(lessonId, answers) {
    var lesson = lessonById[lessonId];
    if (!lesson) return { ok: false, reason: 'lesson-not-found' };
    if (!isQuizUnlocked(lessonId)) return { ok: false, reason: 'quiz-locked' };

    var result = gradeQuiz(lesson.quiz, answers || []);
    var passed = result.accuracy >= lesson.minAccuracy;

    if (!state.lessons[lessonId]) state.lessons[lessonId] = { attempts: 0 };
    var rec = state.lessons[lessonId];
    rec.attempts = (rec.attempts || 0) + 1;
    rec.lastAccuracy = result.accuracy;
    rec.bestAccuracy = Math.max(rec.bestAccuracy || 0, result.accuracy);
    rec.updatedAt = Date.now();

    if (passed) {
      var wasCompleted = !!rec.completed;
      rec.completed = true;
      rec.xp = lesson.xp;
      if (!wasCompleted) rec.completedAt = Date.now();
    }

    state.activeLessonId = lessonId;
    saveState();

    return {
      ok: true,
      accuracy: result.accuracy,
      correct: result.correct,
      total: result.total,
      passed: passed,
      minAccuracy: lesson.minAccuracy
    };
  }

  function submitUnitCheck(unitId, answers) {
    var unit = unitById[unitId];
    if (!unit || !unit.unitCheck) return { ok: false, reason: 'unit-not-found' };
    if (!isUnitCheckUnlocked(unitId)) return { ok: false, reason: 'unit-check-locked' };

    var result = gradeQuiz(unit.unitCheck.quiz, answers || []);
    var passed = result.accuracy >= unit.unitCheck.minAccuracy;

    if (!state.unitChecks[unitId]) state.unitChecks[unitId] = { attempts: 0 };
    var rec = state.unitChecks[unitId];
    rec.attempts = (rec.attempts || 0) + 1;
    rec.lastAccuracy = result.accuracy;
    rec.bestAccuracy = Math.max(rec.bestAccuracy || 0, result.accuracy);
    rec.updatedAt = Date.now();

    if (passed) {
      rec.completed = true;
      rec.xp = unit.unitCheck.xp;
      rec.completedAt = Date.now();
    }

    saveState();

    return {
      ok: true,
      accuracy: result.accuracy,
      correct: result.correct,
      total: result.total,
      passed: passed,
      minAccuracy: unit.unitCheck.minAccuracy
    };
  }

  /* ==========================================================================
   * 11. DOM Helpers
   * ======================================================================== */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (k === 'class') {
          el.className = v;
        } else if (k === 'style' && typeof v === 'object') {
          Object.assign(el.style, v);
        } else if (k.slice(0, 2) === 'on' && typeof v === 'function') {
          el.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'html') {
          el.innerHTML = v;
        } else if (v === true) {
          el.setAttribute(k, '');
        } else if (v !== false && v != null) {
          el.setAttribute(k, v);
        }
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      if (Array.isArray(c)) {
        c.forEach(function (cc) {
          appendChild(el, cc);
        });
      } else {
        appendChild(el, c);
      }
    }
    return el;
  }

  function appendChild(parent, child) {
    if (child == null) return;
    if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(document.createTextNode(String(child)));
    } else {
      parent.appendChild(child);
    }
  }

  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function toast(message) {
    var host = document.getElementById('zv-a1b-toast');
    if (!host) {
      host = h('div', { id: 'zv-a1b-toast', class: 'zv-a1b-toast' });
      document.body.appendChild(host);
    }
    host.textContent = message;
    host.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      host.classList.remove('is-visible');
    }, 2600);
  }

  function speak(text) {
    try {
      if (!('speechSynthesis' in window)) {
        toast('خوێندنەوەی دەنگی لەم ئامێرەدا بەردەست نییە.');
        return;
      }
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      toast('خوێندنەوەی دەنگی سەرکەوتوو نەبوو.');
    }
  }

  /* ==========================================================================
   * 12. CSS Injection
   * ======================================================================== */
  var CSS = [
    '.zv-a1b-root{font-family:inherit;direction:rtl;text-align:right;color:#e8eefc;background:#070b14;padding:14px 12px 40px;border-radius:16px;margin:12px 0}',
    '.zv-a1b-root *{box-sizing:border-box}',
    '.zv-a1b-wrap{max-width:820px;margin:0 auto}',
    '.zv-a1b-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}',
    '.zv-a1b-head h2{margin:0;font-size:1.15rem;line-height:1.6}',
    '.zv-a1b-head p{margin:4px 0 0;color:#93a0b8;font-size:.82rem}',
    '.zv-a1b-badge{display:inline-flex;align-items:center;gap:6px;background:#141821;border:1px solid #2a3245;border-radius:999px;padding:5px 10px;font-size:.72rem;color:#93a0b8;white-space:nowrap}',
    '.zv-a1b-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 16px}',
    '.zv-a1b-stat{background:#141821;border:1px solid #232a3b;border-radius:12px;padding:9px 10px;text-align:center}',
    '.zv-a1b-stat b{display:block;font-size:1rem;color:#4f8cff;direction:ltr}',
    '.zv-a1b-stat span{font-size:.7rem;color:#93a0b8}',
    '.zv-a1b-stage{border:1px solid #232a3b;border-radius:14px;background:#0b1120;padding:12px;margin-bottom:14px}',
    '.zv-a1b-stage-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}',
    '.zv-a1b-stage-title{font-weight:800;font-size:.95rem}',
    '.zv-a1b-stage-sub{font-size:.75rem;color:#93a0b8;margin-top:3px}',
    '.zv-a1b-stage-progress{min-width:90px;text-align:left;direction:ltr;font-size:.72rem;color:#93a0b8}',
    '.zv-a1b-bar{height:6px;background:#1b2130;border-radius:999px;overflow:hidden;margin-top:6px}',
    '.zv-a1b-bar>span{display:block;height:100%;background:linear-gradient(90deg,#4f8cff,#22c55e);border-radius:999px}',
    '.zv-a1b-unit{background:#141821;border:1px solid #232a3b;border-radius:12px;margin:10px 0;overflow:hidden}',
    '.zv-a1b-unit-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 12px;background:#161c2a;border-bottom:1px solid #232a3b}',
    '.zv-a1b-unit-title{font-weight:700;font-size:.88rem}',
    '.zv-a1b-unit-sub{font-size:.7rem;color:#93a0b8;margin-top:2px}',
    '.zv-a1b-unit-lock{font-size:1rem;flex-shrink:0}',
    '.zv-a1b-lessons{padding:6px}',
    '.zv-a1b-lesson-row{display:flex;align-items:center;gap:9px;width:100%;text-align:right;background:transparent;border:0;border-radius:9px;padding:9px 8px;color:#e8eefc;cursor:pointer;font-family:inherit}',
    '.zv-a1b-lesson-row:hover{background:#1b2130}',
    '.zv-a1b-lesson-row.is-locked{opacity:.55;cursor:not-allowed}',
    '.zv-a1b-lesson-icon{width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:#1b2130;font-size:.78rem;flex-shrink:0}',
    '.zv-a1b-lesson-main{flex:1;min-width:0}',
    '.zv-a1b-lesson-title{font-size:.82rem;font-weight:600;line-height:1.55}',
    '.zv-a1b-lesson-sub{font-size:.68rem;color:#93a0b8;margin-top:2px;line-height:1.4}',
    '.zv-a1b-lesson-progress{font-size:.65rem;color:#93a0b8;white-space:nowrap;direction:ltr}',
    '.zv-a1b-lesson-row.is-completed .zv-a1b-lesson-icon{background:#0f3d24;color:#22c55e}',
    '.zv-a1b-lesson-row.is-progress .zv-a1b-lesson-icon{background:#3b2f0b;color:#f59e0b}',
    '.zv-a1b-unit-check{margin:6px 8px 8px;padding:9px 10px;border-radius:9px;background:#1b2130;border:1px dashed #2a3245;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.78rem}',
    '.zv-a1b-btn{border:0;border-radius:10px;padding:10px 14px;font-family:inherit;font-size:.8rem;font-weight:700;cursor:pointer;color:#fff;background:#2c3650}',
    '.zv-a1b-btn:active{transform:scale(.98)}',
    '.zv-a1b-btn-primary{background:linear-gradient(135deg,#4f8cff,#2b6ef2)}',
    '.zv-a1b-btn-green{background:#178a45}',
    '.zv-a1b-btn-ghost{background:#232a3b;color:#93a0b8}',
    '.zv-a1b-btn-small{padding:7px 10px;font-size:.72rem}',
    '.zv-a1b-btn-block{display:block;width:100%}',
    '.zv-a1b-lesson-player{padding:2px}',
    '.zv-a1b-player-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
    '.zv-a1b-player-head h3{margin:0;font-size:.95rem;line-height:1.5}',
    '.zv-a1b-player-progress{font-size:.7rem;color:#93a0b8;direction:ltr;white-space:nowrap}',
    '.zv-a1b-card{background:#141821;border:1px solid #232a3b;border-radius:14px;padding:14px;margin:10px 0}',
    '.zv-a1b-step-label{font-size:.68rem;color:#4f8cff;font-weight:700;margin-bottom:6px}',
    '.zv-a1b-card h3{margin:0 0 8px;font-size:1rem;line-height:1.6}',
    '.zv-a1b-card p{margin:6px 0;line-height:1.85;font-size:.84rem;color:#d7e0f2}',
    '.zv-a1b-example{background:#0b1120;border:1px solid #1e2636;border-radius:9px;padding:8px 10px;margin:6px 0;font-size:.8rem;direction:ltr;text-align:left;color:#cfe0ff;line-height:1.7}',
    '.zv-a1b-options{display:grid;gap:8px;margin-top:10px}',
    '.zv-a1b-option{width:100%;text-align:right;background:#1b2130;border:1px solid #2a3245;border-radius:10px;padding:11px 12px;color:#e8eefc;font-family:inherit;font-size:.82rem;cursor:pointer;line-height:1.6}',
    '.zv-a1b-option:hover{background:#222b3d}',
    '.zv-a1b-option.is-correct{background:#0f3d24;border-color:#22c55e;color:#d9ffe8}',
    '.zv-a1b-option.is-wrong{background:#3d1414;border-color:#ef4444;color:#ffdada}',
    '.zv-a1b-feedback{margin-top:9px;font-size:.78rem;line-height:1.7;color:#f59e0b;min-height:20px}',
    '.zv-a1b-feedback.ok{color:#22c55e}',
    '.zv-a1b-feedback.bad{color:#ef4444}',
    '.zv-a1b-match-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}',
    '.zv-a1b-match-col{display:grid;gap:7px;align-content:start}',
    '.zv-a1b-match-btn{background:#1b2130;border:1px solid #2a3245;border-radius:9px;padding:10px 9px;color:#e8eefc;font-family:inherit;font-size:.76rem;cursor:pointer;line-height:1.5;min-height:44px;direction:ltr;text-align:center}',
    '.zv-a1b-match-btn.is-selected{border-color:#4f8cff;background:#1a2a4a}',
    '.zv-a1b-match-btn.is-matched{background:#0f3d24;border-color:#22c55e;color:#b8f5d0;cursor:default}',
    '.zv-a1b-match-btn.is-wrong{border-color:#ef4444;background:#3d1414}',
    '.zv-a1b-fill-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}',
    '.zv-a1b-input{flex:1;min-width:140px;background:#0b1120;border:1px solid #2a3245;border-radius:10px;padding:10px 12px;color:#e8eefc;font-family:inherit;font-size:.82rem;direction:ltr;text-align:left}',
    '.zv-a1b-input:focus{outline:2px solid #4f8cff;border-color:transparent}',
    '.zv-a1b-order-picked{min-height:46px;background:#0b1120;border:1px dashed #2a3245;border-radius:10px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;direction:ltr;text-align:left}',
    '.zv-a1b-chip{background:#1b2130;border:1px solid #2a3245;border-radius:999px;padding:6px 11px;font-size:.76rem;color:#e8eefc;cursor:pointer;font-family:inherit;direction:ltr}',
    '.zv-a1b-chip.is-used{opacity:.35;pointer-events:none}',
    '.zv-a1b-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;direction:ltr;justify-content:flex-end}',
    '.zv-a1b-quiz-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
    '.zv-a1b-quiz-count{font-size:.7rem;color:#93a0b8;direction:ltr}',
    '.zv-a1b-result{background:#141821;border:1px solid #232a3b;border-radius:14px;padding:16px;text-align:center;margin:10px 0}',
    '.zv-a1b-result h3{margin:0 0 8px;font-size:1.05rem}',
    '.zv-a1b-result p{margin:6px 0;color:#93a0b8;font-size:.82rem;line-height:1.8}',
    '.zv-a1b-result .zv-a1b-score{font-size:1.6rem;font-weight:800;color:#4f8cff;direction:ltr}',
    '.zv-a1b-result.pass .zv-a1b-score{color:#22c55e}',
    '.zv-a1b-result.fail .zv-a1b-score{color:#ef4444}',
    '.zv-a1b-toast{position:fixed;left:50%;bottom:86px;transform:translateX(-50%) translateY(18px);background:#1b2130;border:1px solid #2a3245;color:#e8eefc;padding:10px 16px;border-radius:999px;font-size:.78rem;z-index:99999;opacity:0;pointer-events:none;transition:.25s ease;max-width:90vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45)}',
    '.zv-a1b-toast.is-visible{opacity:1;transform:translateX(-50%) translateY(0)}',
    '.zv-a1b-tools{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 4px}',
    '.zv-a1b-footer{font-size:.68rem;color:#5f6b80;text-align:center;margin-top:16px;line-height:1.8}',
    '@media(max-width:420px){.zv-a1b-stats{grid-template-columns:repeat(3,1fr)}.zv-a1b-match-grid{grid-template-columns:1fr}.zv-a1b-head h2{font-size:1rem}}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('zv-a1b-style')) return;
    var style = document.createElement('style');
    style.id = 'zv-a1b-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  /* ==========================================================================
   * 13. UI Rendering — Home / Stages / Units / Lessons
   * ======================================================================== */
  var mountRoot = null;
  var isRendering = false;

  function renderHome() {
    if (!mountRoot) return;
    isRendering = true;
    clear(mountRoot);

    var overall = getOverallProgress();
    var wrap = h('div', { class: 'zv-a1b-wrap' });

    /* Header */
    wrap.appendChild(
      h(
        'div',
        { class: 'zv-a1b-head' },
        h(
          'div',
          null,
          h('h2', null, 'Zanvo A1 — ڕێگای فێربوون'),
          h('p', null, 'A0 → A0+ → A1 Foundations → A1 Core → A1 Mastery')
        ),
        h('span', { class: 'zv-a1b-badge' }, '🔒 قوفڵی ڕیزبەندی')
      )
    );

    /* Stats */
    wrap.appendChild(
      h(
        'div',
        { class: 'zv-a1b-stats' },
        h('div', { class: 'zv-a1b-stat' }, h('b', null, overall.doneLessons + ' / ' + overall.totalLessons), h('span', null, 'وانەی تەواو')),
        h('div', { class: 'zv-a1b-stat' }, h('b', null, overall.doneUnits + ' / ' + overall.totalUnits), h('span', null, 'یەکەی تەواو')),
        h('div', { class: 'zv-a1b-stat' }, h('b', null, overall.xp), h('span', null, 'XP')
      )
    );

    /* Progress bar */
    wrap.appendChild(
      h(
        'div',
        { class: 'zv-a1b-card', style: { padding: '10px 12px' } },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '.72rem', color: '#93a0b8' } },
          h('span', null, 'پێشکەوتی گشتی'),
          h('span', { dir: 'ltr' }, overall.pct + '%')
        ),
        h('div', { class: 'zv-a1b-bar' }, h('span', { style: { width: overall.pct + '%' } }))
      )
    );

    /* Stages */
    stageList.forEach(function (stage) {
      var sp = getStageProgress(stage);
      var stageBox = h('div', { class: 'zv-a1b-stage' });

      stageBox.appendChild(
        h(
          'div',
          { class: 'zv-a1b-stage-head' },
          h(
            'div',
            null,
            h('div', { class: 'zv-a1b-stage-title' }, stage.title),
            h('div', { class: 'zv-a1b-stage-sub' }, stage.subtitle)
          ),
          h(
            'div',
            { class: 'zv-a1b-stage-progress' },
            h('span', null, sp.done + ' / ' + sp.total),
            h('div', { class: 'zv-a1b-bar' }, h('span', { style: { width: sp.pct + '%' } }))
          )
        )
      );

      stage.units.forEach(function (unit) {
        var unitStatus = getUnitStatus(unit.id);
        var unitBox = h('div', { class: 'zv-a1b-unit' });

        var lockIcon = unitStatus === 'locked' ? '🔒' : unitStatus === 'completed' ? '✅' : unitStatus === 'in-progress' ? '⏳' : '📘';
        unitBox.appendChild(
          h(
            'div',
            { class: 'zv-a1b-unit-head' },
            h(
              'div',
              null,
              h('div', { class: 'zv-a1b-unit-title' }, unit.title),
              h('div', { class: 'zv-a1b-unit-sub' }, unit.subtitle)
            ),
            h('span', { class: 'zv-a1b-unit-lock' }, lockIcon)
          )
        );

        var lessonsWrap = h('div', { class: 'zv-a1b-lessons' });
        unit.lessons.forEach(function (lesson) {
          var status = getLessonStatus(lesson.id);
          var doneSteps = lesson.steps.filter(function (_, i) {
            return isStepDone(lesson.id, i);
          }).length;

          var icon = status === 'locked' ? '🔒' : status === 'completed' ? '✓' : status === 'in-progress' ? '⏳' : '▶';
          var rowClass = 'zv-a1b-lesson-row' +
            (status === 'locked' ? ' is-locked' : '') +
            (status === 'completed' ? ' is-completed' : '') +
            (status === 'in-progress' ? ' is-progress' : '');

          var row = h(
            'button',
            {
              type: 'button',
              class: rowClass,
              'aria-label': lesson.title,
              onClick: function () {
                openLesson(lesson.id);
              }
            },
            h('span', { class: 'zv-a1b-lesson-icon' }, icon),
            h(
              'span',
              { class: 'zv-a1b-lesson-main' },
              h('span', { class: 'zv-a1b-lesson-title' }, lesson.title),
              h('span', { class: 'zv-a1b-lesson-sub' }, lesson.subtitle)
            ),
            h('span', { class: 'zv-a1b-lesson-progress' }, doneSteps + '/' + lesson.steps.length)
          );

          lessonsWrap.appendChild(row);
        });
        unitBox.appendChild(lessonsWrap);

        /* Unit check row */
        var check = unit.unitCheck;
        var checkUnlocked = isUnitCheckUnlocked(unit.id);
        var checkDone = !!(state.unitChecks[unit.id] && state.unitChecks[unit.id].completed);

        var checkRow = h(
          'button',
          {
            type: 'button',
            class: 'zv-a1b-unit-check',
            onClick: function () {
              openUnitCheck(unit.id);
            },
            style: checkUnlocked ? { cursor: 'pointer' } : { opacity: '.55', cursor: 'not-allowed' }
          },
          h('span', null, (checkDone ? '✅ ' : checkUnlocked ? '📝 ' : '🔒 ') + check.title),
          h('span', { style: { fontSize: '.68rem', color: '#93a0b8' } }, checkUnlocked ? 'دەستپێبکە' : 'قوفڵە')
        );
        unitBox.appendChild(checkRow);

        stageBox.appendChild(unitBox);
      });

      wrap.appendChild(stageBox);
    });

    /* Tools */
    wrap.appendChild(
      h(
        'div',
        { class: 'zv-a1b-tools' },
        h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-ghost zv-a1b-btn-small', onClick: function () { downloadExport(); } }, '⬇ هەناردەکردن'),
        h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-ghost zv-a1b-btn-small', onClick: function () { triggerImport(); } }, '⬆ هاوردەکردن'),
        h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-ghost zv-a1b-btn-small', onClick: function () { resetProgressWithConfirm(); } }, '♻ سڕینەوەی پێشکەوتن')
      )
    );

    wrap.appendChild(
      h('div', { class: 'zv-a1b-footer' }, 'Zanvo A1 Bundle v' + VERSION + ' — قوفڵی ڕیزبەندی چالاکە. هەموو پێشکەوتن لەسەر ئەم ئامێرە پارێزراوە.')
    );

    mountRoot.appendChild(wrap);
    isRendering = false;
  }

  function downloadExport() {
    var data = exportState();
    try {
      var blob = new Blob([data], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'zanvo-a1-progress.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('داتا هەناردە کرا.');
    } catch (e) {
      toast('هەناردەکردن سەرکەوتوو نەبوو.');
    }
  }

  function triggerImport() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = importState(String(reader.result || ''));
        if (!res.ok) toast(res.error || 'هاوردەکردن سەرکەوتوو نەبوو.');
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function resetProgressWithConfirm() {
    if (window.confirm('دڵنیایت لە سڕینەوەی هەموو پێشکەوتن؟ ئەم کارە گەڕانەوەی نییە.')) {
      resetProgress(false);
    }
  }

  /* ==========================================================================
   * 14. Lesson Player
   * ======================================================================== */
  function openLesson(lessonId) {
    if (!isLessonUnlocked(lessonId)) {
      var lesson = lessonById[lessonId];
      var unit = lesson ? unitById[lesson.unitId] : null;
      if (unit && !isUnitUnlocked(unit.id)) {
        toast('ئەم یەکە قوفڵە — سەرەتا یەکەی پێشوو تەواو بکە.');
      } else {
        toast('ئەم وانە قوفڵە — سەرەتا وانەی پێشوو تەواو بکە.');
      }
      return;
    }

    state.activeLessonId = lessonId;
    saveState();

    var lesson = lessonById[lessonId];
    var firstUndone = 0;
    for (var i = 0; i < lesson.steps.length; i++) {
      if (!isStepDone(lessonId, i)) {
        firstUndone = i;
        break;
      }
    }
    if (firstUndone >= lesson.steps.length) firstUndone = lesson.steps.length;

    session = makeIdleSession();
    session.type = 'lesson';
    session.lessonId = lessonId;
    session.stepIndex = firstUndone;

    renderLesson();
  }

  function renderLesson() {
    if (!mountRoot) return;
    var lesson = lessonById[session.lessonId];
    if (!lesson) {
      renderHome();
      return;
    }

    isRendering = true;
    clear(mountRoot);

    var wrap = h('div', { class: 'zv-a1b-wrap zv-a1b-lesson-player' });

    /* Header */
    wrap.appendChild(
      h(
        'div',
        { class: 'zv-a1b-player-head' },
        h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-ghost zv-a1b-btn-small', onClick: function () { session = makeIdleSession(); renderHome(); } }, '← گەڕانەوە'),
        h('h3', null, lesson.title),
        h('span', { class: 'zv-a1b-player-progress' }, session.stepIndex + '/' + lesson.steps.length)
      )
    );

    /* If completed, show completion banner */
    if (isLessonComplete(lesson.id)) {
      wrap.appendChild(
        h(
          'div',
          { class: 'zv-a1b-result pass' },
          h('h3', null, '✅ ئەم وانەیە تەواو کراوە'),
          h('p', null, 'دەتوانیت بگەڕێیتەوە بۆ وانەکان یان وانەی دواتر تاقی بکەرەوە.'),
          h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-primary', onClick: function () { session = makeIdleSession(); renderHome(); } }, 'گەڕانەوە بۆ وانەکان')
        )
      );
      mountRoot.appendChild(wrap);
      isRendering = false;
      return;
    }

    /* If all steps done -> quiz */
    if (session.stepIndex >= lesson.steps.length) {
      if (session.quiz.finished) {
        renderQuizResult(lesson);
      } else {
        renderQuiz(lesson);
      }
      mountRoot.appendChild(wrap);
      isRendering = false;
      return;
    }

    /* Render current step */
    var stepIndex = session.stepIndex;
    var currentStep = lesson.steps[stepIndex];
    wrap.appendChild(renderStep(lesson, currentStep, stepIndex));

    mountRoot.appendChild(wrap);
    isRendering = false;
  }

  function advanceStep(lesson, stepIndex) {
    var res = completeStep(lesson.id, stepIndex);
    if (!res.ok) {
      toast('هەنگاوەکە تەواو نەبوو. دووبارە هەوڵبدە.');
      return;
    }
    session.stepIndex = stepIndex + 1;
    session.match = { selected: null, matched: [], wrong: false };
    session.mcqChoice = null;
    session.fillValue = '';
    session.order = { picked: [] };
    renderLesson();
  }

  function renderStep(lesson, step, index) {
    var card = h('div', { class: 'zv-a1b-card' });
    card.appendChild(h('div', { class: 'zv-a1b-step-label' }, 'هەنگاوی ' + (index + 1) + ' — ' + stepLabel(step.type)));

    if (step.type === 'teach') {
      card.appendChild(h('h3', null, step.title));
      card.appendChild(h('p', null, step.body));
      (step.examples || []).forEach(function (ex) {
        card.appendChild(h('div', { class: 'zv-a1b-example' }, ex));
      });
      card.appendChild(
        h('button', {
          type: 'button',
          class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
          style: { marginTop: '12px' },
          onClick: function () { advanceStep(lesson, index); }
        }, 'تێگەیشتم — بەردەوامبە')
      );
      return card;
    }

    if (step.type === 'listen') {
      card.appendChild(h('h3', null, 'گوێگرتن'));
      card.appendChild(h('div', { class: 'zv-a1b-example', style: { fontSize: '1.05rem', textAlign: 'center' } }, step.word));
      card.appendChild(h('p', { style: { textAlign: 'center' } }, step.translation));
      card.appendChild(
        h('button', {
          type: 'button',
          class: 'zv-a1b-btn zv-a1b-btn-block',
          onClick: function () { speak(step.word); }
        }, '🔊 گوێبگرە')
      );
      card.appendChild(
        h('button', {
          type: 'button',
          class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
          style: { marginTop: '8px' },
          onClick: function () { advanceStep(lesson, index); }
        }, 'گوێم لێبوو — بەردەوامبە')
      );
      return card;
    }

    if (step.type === 'match') {
      card.appendChild(h('h3', null, 'جووتەکان بگونجێنە'));
      card.appendChild(h('p', null, step.prompt));

      var leftCol = h('div', { class: 'zv-a1b-match-col' });
      var rightOrder = step.pairs.map(function (_, i) { return i; });
      rightOrder.sort(function (a, b) {
        return (step.pairs[a].right || '').length - (step.pairs[b].right || '').length;
      });
      var rightCol = h('div', { class: 'zv-a1b-match-col' });

      step.pairs.forEach(function (pair, i) {
        var matched = session.match.matched.indexOf(i) !== -1;
        var selected = session.match.selected === i;
        var cls = 'zv-a1b-match-btn' + (matched ? ' is-matched' : '') + (selected ? ' is-selected' : '');
        leftCol.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (matched) return;
              session.match.selected = i;
              session.match.wrong = false;
              renderLesson();
            }
          }, pair.left)
        );
      });

      rightOrder.forEach(function (rightIndex) {
        var pair = step.pairs[rightIndex];
        var matched = session.match.matched.indexOf(rightIndex) !== -1;
        var wrong = session.match.wrong && session.match.selected === rightIndex;
        var cls = 'zv-a1b-match-btn' + (matched ? ' is-matched' : '') + (wrong ? ' is-wrong' : '');
        rightCol.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (matched || session.match.selected == null) return;
              var selectedIndex = session.match.selected;
              if (step.pairs[selectedIndex].right === pair.right) {
                session.match.matched.push(selectedIndex);
                session.match.selected = null;
                session.match.wrong = false;
                if (session.match.matched.length === step.pairs.length) {
                  advanceStep(lesson, index);
                } else {
                  renderLesson();
                }
              } else {
                session.match.wrong = true;
                session.match.selected = null;
                renderLesson();
              }
            }
          }, pair.right)
        );
      });

      card.appendChild(h('div', { class: 'zv-a1b-match-grid' }, leftCol, rightCol));
      return card;
    }

    if (step.type === 'mcq') {
      card.appendChild(h('h3', null, 'هەڵبژاردنی دروست'));
      card.appendChild(h('p', null, step.prompt));

      var optionsWrap = h('div', { class: 'zv-a1b-options' });
      step.options.forEach(function (opt, i) {
        var cls = 'zv-a1b-option';
        if (session.mcqChoice != null) {
          if (i === step.correct) cls += ' is-correct';
          else if (i === session.mcqChoice) cls += ' is-wrong';
        }
        optionsWrap.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (session.mcqChoice != null) return;
              session.mcqChoice = i;
              renderLesson();
            }
          }, opt)
        );
      });
      card.appendChild(optionsWrap);

      if (session.mcqChoice != null) {
        var isCorrect = session.mcqChoice === step.correct;
        card.appendChild(h('div', { class: 'zv-a1b-feedback ' + (isCorrect ? 'ok' : 'bad') }, isCorrect ? '✓ ' + (step.note || 'ڕاستە!') : '✗ هەڵە. دووبارە هەوڵبدە.'));
        if (isCorrect) {
          card.appendChild(
            h('button', {
              type: 'button',
              class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
              style: { marginTop: '10px' },
              onClick: function () { advanceStep(lesson, index); }
            }, 'بەردەوامبە')
          );
        } else {
          card.appendChild(
            h('button', {
              type: 'button',
              class: 'zv-a1b-btn zv-a1b-btn-block',
              style: { marginTop: '10px' },
              onClick: function () { session.mcqChoice = null; renderLesson(); }
            }, 'دووبارە هەوڵبدە')
          );
        }
      }
      return card;
    }

    if (step.type === 'yesno') {
      card.appendChild(h('h3', null, 'بەڵێ یان نەخێر'));
      card.appendChild(h('p', null, step.prompt));

      var yesNoWrap = h('div', { class: 'zv-a1b-options' });
      [true, false].forEach(function (val) {
        var label = val ? 'بەڵێ — Yes' : 'نەخێر — No';
        var cls = 'zv-a1b-option';
        if (session.mcqChoice != null) {
          if (val === step.correct) cls += ' is-correct';
          else if (val === session.mcqChoice) cls += ' is-wrong';
        }
        yesNoWrap.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (session.mcqChoice != null) return;
              session.mcqChoice = val;
              renderLesson();
            }
          }, label)
        );
      });
      card.appendChild(yesNoWrap);

      if (session.mcqChoice != null) {
        var yesCorrect = session.mcqChoice === step.correct;
        card.appendChild(h('div', { class: 'zv-a1b-feedback ' + (yesCorrect ? 'ok' : 'bad') }, yesCorrect ? '✓ ' + (step.note || 'ڕاستە!') : '✗ هەڵە.'));
        if (yesCorrect) {
          card.appendChild(
            h('button', {
              type: 'button',
              class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
              style: { marginTop: '10px' },
              onClick: function () { advanceStep(lesson, index); }
            }, 'بەردەوامبە')
          );
        } else {
          card.appendChild(
            h('button', {
              type: 'button',
              class: 'zv-a1b-btn zv-a1b-btn-block',
              style: { marginTop: '10px' },
              onClick: function () { session.mcqChoice = null; renderLesson(); }
            }, 'دووبارە هەوڵبدە')
          );
        }
      }
      return card;
    }

    if (step.type === 'fill') {
      card.appendChild(h('h3', null, 'پڕکردنەوە'));
      card.appendChild(h('p', null, step.prompt));
      card.appendChild(
        h('div', { class: 'zv-a1b-fill-row' },
          h('input', {
            type: 'text',
            class: 'zv-a1b-input',
            placeholder: 'بە ئینگلیزی بنووسە...',
            value: session.fillValue || '',
            onInput: function (e) { session.fillValue = e.target.value; }
          }),
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-primary',
            onClick: function () {
              var val = (session.fillValue || '').trim().toLowerCase();
              if (val === String(step.answer).trim().toLowerCase()) {
                advanceStep(lesson, index);
              } else {
                toast('هەڵە — ' + (step.hint || 'دووبارە هەوڵبدە.'));
              }
            }
          }, 'پشکنین')
        )
      );
      if (step.hint) {
        card.appendChild(h('div', { class: 'zv-a1b-feedback' }, 'ئاماژە: ' + step.hint));
      }
      return card;
    }

    if (step.type === 'order') {
      card.appendChild(h('h3', null, 'ڕێکخستنی ڕستە'));
      card.appendChild(h('p', null, step.prompt));
      card.appendChild(h('div', { class: 'zv-a1b-order-picked' }, session.order.picked.join(' ') || '...'));

      var chipsWrap = h('div', { class: 'zv-a1b-chips' });
      step.words.forEach(function (word, wi) {
        var used = session.order.picked.indexOf(word) !== -1;
        chipsWrap.appendChild(
          h('button', {
            type: 'button',
            class: 'zv-a1b-chip' + (used ? ' is-used' : ''),
            onClick: function () {
              if (used) return;
              session.order.picked.push(word);
              renderLesson();
            }
          }, word)
        );
      });
      card.appendChild(chipsWrap);

      card.appendChild(
        h('div', { class: 'zv-a1b-tools' },
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-primary',
            onClick: function () {
              var joined = session.order.picked.join(' ').trim().toLowerCase();
              if (joined === String(step.answer).trim().toLowerCase()) {
                advanceStep(lesson, index);
              } else {
                toast('ڕستەکە دروست نییە. دووبارە هەوڵبدە.');
                session.order.picked = [];
                renderLesson();
              }
            }
          }, 'پشکنین'),
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-ghost',
            onClick: function () {
              session.order.picked = [];
              renderLesson();
            }
          }, 'سڕینەوە')
        )
      );
      return card;
    }

    /* fallback */
    card.appendChild(h('p', null, 'جۆری هەنگاو نەناسراوە.'));
    card.appendChild(
      h('button', {
        type: 'button',
        class: 'zv-a1b-btn zv-a1b-btn-primary',
        onClick: function () { advanceStep(lesson, index); }
      }, 'بەردەوامبە')
    );
    return card;
  }

  function stepLabel(type) {
    switch (type) {
      case 'teach': return 'فێرکاری';
      case 'match': return 'گونجان';
      case 'mcq': return 'هەڵبژاردن';
      case 'fill': return 'پڕکردنەوە';
      case 'listen': return 'گوێگرتن';
      case 'order': return 'ڕێکخستن';
      case 'yesno': return 'بەڵێ/نەخێر';
      default: return 'هەنگاو';
    }
  }

  /* ==========================================================================
   * 15. Quiz Rendering
   * ======================================================================== */
  function renderQuiz(lesson) {
    if (session.quiz.finished) {
      renderQuizResult(lesson);
      return;
    }

    var quiz = lesson.quiz;
    var idx = session.quiz.index;
    if (idx >= quiz.length) {
      finishLessonQuiz(lesson);
      return;
    }

    var q = quiz[idx];
    var card = h('div', { class: 'zv-a1b-card' });

    card.appendChild(
      h('div', { class: 'zv-a1b-quiz-head' },
        h('span', { class: 'zv-a1b-step-label' }, 'تاقیکردنەوەی وانە'),
        h('span', { class: 'zv-a1b-quiz-count' }, (idx + 1) + ' / ' + quiz.length)
      )
    );
    card.appendChild(h('h3', null, q.prompt));

    if (q.type === 'mcq' || q.type === 'yesno') {
      var optsWrap = h('div', { class: 'zv-a1b-options' });
      var options = q.type === 'yesno' ? [true, false] : q.options;
      options.forEach(function (opt, oi) {
        var label = q.type === 'yesno' ? (opt ? 'بەڵێ — Yes' : 'نەخێر — No') : opt;
        var cls = 'zv-a1b-option';
        if (session.quiz.selected != null) {
          var isCorrectOption = q.type === 'yesno' ? (opt === q.correct) : (oi === q.correct);
          if (isCorrectOption) cls += ' is-correct';
          else if (session.quiz.selected === (q.type === 'yesno' ? opt : oi)) cls += ' is-wrong';
        }
        optsWrap.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (session.quiz.selected != null) return;
              session.quiz.selected = q.type === 'yesno' ? opt : oi;
              renderLesson();
            }
          }, label)
        );
      });
      card.appendChild(optsWrap);

      if (session.quiz.selected != null) {
        var correct = q.type === 'yesno'
          ? session.quiz.selected === q.correct
          : session.quiz.selected === q.correct;
        card.appendChild(
          h('div', { class: 'zv-a1b-feedback ' + (correct ? 'ok' : 'bad') },
            correct ? '✓ ' + (q.note || 'ڕاستە!') : '✗ وەڵامی دروست: ' + (q.type === 'yesno' ? (q.correct ? 'بەڵێ' : 'نەخێر') : q.options[q.correct])
          )
        );
        card.appendChild(
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
            style: { marginTop: '10px' },
            onClick: function () {
              session.quiz.answers.push(session.quiz.selected);
              session.quiz.selected = null;
              session.quiz.index++;
              if (session.quiz.index >= quiz.length) {
                finishLessonQuiz(lesson);
              } else {
                renderLesson();
              }
            }
          }, idx === quiz.length - 1 ? 'تەواوکردن' : 'دواتر')
        );
      }
      return card;
    }

    if (q.type === 'fill') {
      card.appendChild(
        h('div', { class: 'zv-a1b-fill-row' },
          h('input', {
            type: 'text',
            class: 'zv-a1b-input',
            placeholder: 'بە ئینگلیزی بنووسە...',
            value: session.quiz.selected || '',
            onInput: function (e) { session.quiz.selected = e.target.value; }
          }),
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-primary',
            onClick: function () {
              session.quiz.answers.push(session.quiz.selected || '');
              session.quiz.selected = null;
              session.quiz.index++;
              if (session.quiz.index >= quiz.length) {
                finishLessonQuiz(lesson);
              } else {
                renderLesson();
              }
            }
          }, idx === quiz.length - 1 ? 'تەواوکردن' : 'دواتر')
        )
      );
      return card;
    }

    /* fallback */
    card.appendChild(
      h('button', {
        type: 'button',
        class: 'zv-a1b-btn zv-a1b-btn-primary',
        onClick: function () {
          session.quiz.answers.push('');
          session.quiz.index++;
          if (session.quiz.index >= quiz.length) finishLessonQuiz(lesson);
          else renderLesson();
        }
      }, 'دواتر')
    );
    return card;
  }

  function finishLessonQuiz(lesson) {
    var result = submitQuiz(lesson.id, session.quiz.answers);
    if (!result.ok) {
      toast('تاقیکردنەوەکە نەتوانرا پشکنین بکرێت.');
      return;
    }
    session.quiz.finished = true;
    session.quiz.accuracy = result.accuracy;
    session.quiz.passed = result.passed;
    renderLesson();
  }

  function renderQuizResult(lesson) {
    var accuracyPct = Math.round(session.quiz.accuracy * 100);
    var passed = session.quiz.passed;
    var box = h('div', { class: 'zv-a1b-result ' + (passed ? 'pass' : 'fail') });

    box.appendChild(h('h3', null, passed ? '🎉 سەرکەوتوو!' : '📚 هێشتا ئامادە نییە'));
    box.appendChild(h('div', { class: 'zv-a1b-score' }, accuracyPct + '%'));
    box.appendChild(
      h('p', null,
        passed
          ? 'تاقیکردنەوەکەت بە سەرکەوتوویی تێپەڕاند. +' + lesson.xp + ' XP'
          : 'پێویستە لانیکەم ' + Math.round(lesson.minAccuracy * 100) + '% بەدەست بهێنیت. دووبارە هەوڵبدە.'
      )
    );

    box.appendChild(
      h('div', { class: 'zv-a1b-tools', style: { justifyContent: 'center' } },
        passed
          ? h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-primary', onClick: function () { session = makeIdleSession(); renderHome(); } }, 'گەڕانەوە بۆ وانەکان')
          : h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-primary', onClick: function () { session.quiz = makeIdleSession().quiz; renderLesson(); } }, 'دووبارە تاقیکردنەوە')
      )
    );

    if (!passed) {
      box.appendChild(
        h('button', {
          type: 'button',
          class: 'zv-a1b-btn zv-a1b-btn-ghost',
          style: { marginTop: '8px' },
          onClick: function () { session = makeIdleSession(); renderHome(); }
        }, 'گەڕانەوە بۆ وانەکان')
      );
    }

    var wrap = h('div', { class: 'zv-a1b-wrap zv-a1b-lesson-player' }, box);
    clear(mountRoot);
    mountRoot.appendChild(wrap);
  }

  /* ==========================================================================
   * 16. Unit Check
   * ======================================================================== */
  function openUnitCheck(unitId) {
    var unit = unitById[unitId];
    if (!unit) return;
    if (!isUnitCheckUnlocked(unitId)) {
      if (!isUnitUnlocked(unitId)) {
        toast('ئەم یەکە قوفڵە — سەرەتا یەکەی پێشوو تەواو بکە.');
      } else {
        toast('تاقیکردنەوەی یەکە قوفڵە — سەرەتا هەموو وانەکانی ئەم یەکەیە تەواو بکە.');
      }
      return;
    }

    session = makeIdleSession();
    session.type = 'unitCheck';
    session.unitId = unitId;
    session.quiz = {
      index: 0,
      answers: [],
      selected: null,
      finished: false,
      accuracy: 0,
      passed: false
    };

    renderUnitCheck();
  }

  function renderUnitCheck() {
    if (!mountRoot) return;
    var unit = unitById[session.unitId];
    if (!unit) {
      renderHome();
      return;
    }

    clear(mountRoot);
    var wrap = h('div', { class: 'zv-a1b-wrap zv-a1b-lesson-player' });

    wrap.appendChild(
      h('div', { class: 'zv-a1b-player-head' },
        h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-ghost zv-a1b-btn-small', onClick: function () { session = makeIdleSession(); renderHome(); } }, '← گەڕانەوە'),
        h('h3', null, unit.unitCheck.title),
        h('span', { class: 'zv-a1b-player-progress' }, (session.quiz.index + 1) + '/' + unit.unitCheck.quiz.length)
      )
    );

    if (session.quiz.finished) {
      renderUnitCheckResult(unit, wrap);
      mountRoot.appendChild(wrap);
      return;
    }

    var q = unit.unitCheck.quiz[session.quiz.index];
    var card = h('div', { class: 'zv-a1b-card' });
    card.appendChild(h('div', { class: 'zv-a1b-step-label' }, 'تاقیکردنەوەی یەکە'));
    card.appendChild(h('h3', null, q.prompt));

    if (q.type === 'mcq' || q.type === 'yesno') {
      var optsWrap = h('div', { class: 'zv-a1b-options' });
      var options = q.type === 'yesno' ? [true, false] : q.options;
      options.forEach(function (opt, oi) {
        var label = q.type === 'yesno' ? (opt ? 'بەڵێ — Yes' : 'نەخێر — No') : opt;
        var cls = 'zv-a1b-option';
        if (session.quiz.selected != null) {
          var isCorrectOption = q.type === 'yesno' ? (opt === q.correct) : (oi === q.correct);
          if (isCorrectOption) cls += ' is-correct';
          else if (session.quiz.selected === (q.type === 'yesno' ? opt : oi)) cls += ' is-wrong';
        }
        optsWrap.appendChild(
          h('button', {
            type: 'button',
            class: cls,
            onClick: function () {
              if (session.quiz.selected != null) return;
              session.quiz.selected = q.type === 'yesno' ? opt : oi;
              renderUnitCheck();
            }
          }, label)
        );
      });
      card.appendChild(optsWrap);

      if (session.quiz.selected != null) {
        var correct = session.quiz.selected === q.correct;
        card.appendChild(
          h('div', { class: 'zv-a1b-feedback ' + (correct ? 'ok' : 'bad') },
            correct ? '✓ ' + (q.note || 'ڕاستە!') : '✗ وەڵامی دروست: ' + (q.type === 'yesno' ? (q.correct ? 'بەڵێ' : 'نەخێر') : q.options[q.correct])
          )
        );
        card.appendChild(
          h('button', {
            type: 'button',
            class: 'zv-a1b-btn zv-a1b-btn-primary zv-a1b-btn-block',
            style: { marginTop: '10px' },
            onClick: function () {
              session.quiz.answers.push(session.quiz.selected);
              session.quiz.selected = null;
              session.quiz.index++;
              if (session.quiz.index >= unit.unitCheck.quiz.length) {
                finishUnitCheck(unit);
              } else {
                renderUnitCheck();
              }
            }
          }, session.quiz.index === unit.unitCheck.quiz.length - 1 ? 'تەواوکردن' : 'دواتر')
        );
      }
    } else {
      card.appendChild(
        h('button', {
          type: 'button',
          class: 'zv-a1b-btn zv-a1b-btn-primary',
          onClick: function () {
            session.quiz.answers.push('');
            session.quiz.index++;
            if (session.quiz.index >= unit.unitCheck.quiz.length) finishUnitCheck(unit);
            else renderUnitCheck();
          }
        }, 'دواتر')
      );
    }

    wrap.appendChild(card);
    mountRoot.appendChild(wrap);
  }

  function finishUnitCheck(unit) {
    var result = submitUnitCheck(unit.id, session.quiz.answers);
    if (!result.ok) {
      toast('تاقیکردنەوەکە نەتوانرا پشکنین بکرێت.');
      return;
    }
    session.quiz.finished = true;
    session.quiz.accuracy = result.accuracy;
    session.quiz.passed = result.passed;
    renderUnitCheck();
  }

  function renderUnitCheckResult(unit, wrap) {
    var accuracyPct = Math.round(session.quiz.accuracy * 100);
    var passed = session.quiz.passed;
    var box = h('div', { class: 'zv-a1b-result ' + (passed ? 'pass' : 'fail') });

    box.appendChild(h('h3', null, passed ? '🎉 یەکەکە تەواو بوو!' : '📚 هێشتا تەواو نەبووە'));
    box.appendChild(h('div', { class: 'zv-a1b-score' }, accuracyPct + '%'));
    box.appendChild(
      h('p', null,
        passed
          ? 'یەکەی دواتر ئێستا کراوەتەوە. +' + unit.unitCheck.xp + ' XP'
          : 'پێویستە لانیکەم ' + Math.round(unit.unitCheck.minAccuracy * 100) + '% بەدەست بهێنیت. دووبارە هەوڵبدە.'
      )
    );

    box.appendChild(
      h('div', { class: 'zv-a1b-tools', style: { justifyContent: 'center' } },
        passed
          ? h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-primary', onClick: function () { session = makeIdleSession(); renderHome(); } }, 'گەڕانەوە بۆ وانەکان')
          : h('button', { type: 'button', class: 'zv-a1b-btn zv-a1b-btn-primary', onClick: function () { openUnitCheck(unit.id); } }, 'دووبارە تاقیکردنەوە')
      )
    );

    wrap.appendChild(box);
  }

  /* ==========================================================================
   * 17. Mount & Auto-Detection
   * ======================================================================== */
  function findMountTarget() {
    var direct = document.getElementById('a1-root') || document.querySelector('[data-a1-root]');
    if (direct) return direct;

    var roadmap = document.getElementById('view-roadmap');
    if (roadmap) {
      var host = document.getElementById('zanvo-a1-bundle-root');
      if (!host) {
        host = document.createElement('div');
        host.id = 'zanvo-a1-bundle-root';
        roadmap.appendChild(host);
      }
      return host;
    }

    var main = document.getElementById('zanvo-main') || document.body;
    var fallback = document.getElementById('zanvo-a1-bundle-root');
    if (!fallback) {
      fallback = document.createElement('div');
      fallback.id = 'zanvo-a1-bundle-root';
      main.appendChild(fallback);
    }
    return fallback;
  }

  function mount(target) {
    injectCSS();
    var root = target;
    if (typeof root === 'string') {
      root = document.querySelector(root);
    }
    if (!root) root = findMountTarget();
    if (!root) return;

    mountRoot = root;
    mountRoot.classList.add('zv-a1b-root');

    /* If currently in a lesson/quiz, re-render that; otherwise home */
    if (session.type === 'lesson' && session.lessonId && lessonById[session.lessonId]) {
      renderLesson();
    } else if (session.type === 'unitCheck' && session.unitId && unitById[session.unitId]) {
      renderUnitCheck();
    } else {
      renderHome();
    }
  }

  function autoMount() {
    if (mountRoot && document.body.contains(mountRoot)) {
      return;
    }
    var target = findMountTarget();
    if (target) {
      mount(target);
    }
  }

  /* ==========================================================================
   * 18. Public API
   * ======================================================================== */
  window.ZanvoBundle = {
    version: VERSION,
    getState: function () {
      return JSON.parse(JSON.stringify(state));
    },
    getCurriculum: function () {
      return CURRICULUM;
    },
    getOverallProgress: getOverallProgress,
    isLessonUnlocked: isLessonUnlocked,
    isUnitUnlocked: isUnitUnlocked,
    isLessonComplete: isLessonComplete,
    isUnitComplete: isUnitComplete,
    completeStep: completeStep,
    submitQuiz: submitQuiz,
    submitUnitCheck: submitUnitCheck,
    resetProgress: resetProgress,
    exportState: exportState,
    importState: importState,
    mount: mount,
    selfCheck: selfCheck
  };

  /* Compatibility with existing Zanvo code that expects window.ZV.A1 */
  window.ZV = window.ZV || {};
  window.ZV.A1 = window.ZV.A1 || {};
  window.ZV.A1.mount = mount;
  window.ZV.A1.curriculum = CURRICULUM;

  /* ==========================================================================
   * 19. Console Self-Check
   * ======================================================================== */
  function selfCheck() {
    var issues = [];

    var ids = {};
    CURRICULUM.forEach(function (stage) {
      stage.units.forEach(function (unit) {
        if (ids[unit.id]) issues.push('Duplicate unit id: ' + unit.id);
        ids[unit.id] = true;
        if (unit.unitCheck && ids[unit.unitCheck.id]) {
          issues.push('Duplicate unitCheck id: ' + unit.unitCheck.id);
        }
        if (unit.unitCheck) ids[unit.unitCheck.id] = true;

        unit.lessons.forEach(function (lesson) {
          if (ids[lesson.id]) issues.push('Duplicate lesson id: ' + lesson.id);
          ids[lesson.id] = true;
          if (!lesson.steps || !lesson.steps.length) {
            issues.push('Lesson has no steps: ' + lesson.id);
          }
          if (!lesson.quiz || !lesson.quiz.length) {
            issues.push('Lesson has no quiz: ' + lesson.id);
          }
        });
      });
    });

    var summary = {
      stages: stageList.length,
      units: unitList.length,
      lessons: lessonList.length,
      steps: lessonList.reduce(function (acc, l) { return acc + l.steps.length; }, 0),
      quizQuestions: lessonList.reduce(function (acc, l) { return acc + l.quiz.length; }, 0),
      storageAvailable: storage.available,
      stateVersion: state.version,
      completedLessons: lessonList.filter(function (l) { return isLessonComplete(l.id); }).length,
      completedUnits: unitList.filter(function (u) { return isUnitComplete(u.id); }).length,
      issues: issues
    };

    if (window.console && console.group) {
      console.group('%c[Zanvo A1 Bundle] Self-check', 'color:#4f8cff;font-weight:bold');
      console.log('Version:', VERSION);
      console.log('Summary:', summary);
      if (issues.length) {
        console.warn('Curriculum issues:', issues);
      } else {
        console.log('✓ Curriculum integrity: OK');
      }
      console.log('State:', state);
      console.groupEnd();
    }

    return summary;
  }

  /* ==========================================================================
   * 20. Boot
   * ======================================================================== */
  function boot() {
    injectCSS();

    var tries = 0;
    function tryMount() {
      tries++;
      autoMount();
      if (!mountRoot && tries < MOUNT_RETRIES) {
        setTimeout(tryMount, MOUNT_RETRY_DELAY);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', tryMount);
    } else {
      tryMount();
    }

    /* Late retry in case the host app re-renders its views */
    setTimeout(autoMount, 2500);
    setTimeout(autoMount, 5000);

    /* Self-check after everything is ready */
    setTimeout(function () {
      try {
        selfCheck();
      } catch (e) {}
    }, 800);
  }

  boot();
})();
