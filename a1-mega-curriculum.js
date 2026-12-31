/* ==========================================================================
   Zanvo Pro — Part 17: A1 Mega Curriculum (a1-mega-curriculum.js)
   Grammar • Vocabulary • Dialogues • Short Stories • Drills • Puzzles • Quizzes
   Compatible with: window.ZANVO_A1_BATCHES, Studio UI, Single-Screen Lock
   ========================================================================== */

(function (global) {
  'use strict';

  function topic(t, en, ipa, ku, ex, rule, examples, mistake) {
    return {
      t: t,
      en: en,
      ipa: ipa,
      ku: ku,
      ex: ex,
      rule: rule,
      examples: examples,
      mistake: mistake
    };
  }

  function makeA1Lesson(cfg) {
    return {
      id: cfg.id,
      level: 'A1',
      order: cfg.order,
      unlockAfter: cfg.unlockAfter || null,
      minutes: cfg.minutes || 15,
      title: cfg.title,
      subtitle: cfg.subtitle,
      audioProfile: { slowRate: 0.68, normalRate: 0.95, voiceLang: 'en-US' },
      topics: cfg.topics || [],
      story: cfg.story || null,
      dialogue: cfg.dialogue || [],
      drills: cfg.drills || [],
      puzzles: cfg.puzzles || [],
      quiz: cfg.quiz
    };
  }

  var A1_MEGA_LESSONS = [
    /* ================= UNIT 1: Verb To Be & Identity ================= */
    makeA1Lesson({
      id: 'a1-u01-to-be',
      order: 1,
      minutes: 18,
      title: 'A1 • یەکەی ١: کرداری (am / is / are) و ناساندنی تەواو',
      subtitle: 'ئەرێنی، نەرێنی، پرسیار، کورتکراوەکان و جیاوازیی بکەرەکان',
      topics: [
        topic(
          'Affirmative To Be',
          'I am, You are, He/She/It is, We/They are',
          '/aɪ æm, juː ɑːr, hiː ɪz/',
          'بۆ باسکردنی ناو، پیشە، تەمەن، هەست و شوێن بەکاردێت.',
          'I am a student from Kurdistan, and she is my teacher.',
          'لەگەڵ I -> am؛ لەگەڵ he/she/it -> is؛ لەگەڵ you/we/they -> are.',
          [
            'I am ready for English class.',
            'My brother is an engineer.',
            'They are at home right now.'
          ],
          'بەکارهێنانی have بۆ تەمەن (I have 20 years هەڵەیە؛ I am 20 years old دروستە).'
        ),
        topic(
          'Negative & Questions',
          "I'm not, isn't, aren't | Are you...? Is he...?",
          '/ˈɪz.ənt, ˈɑːr.ənt/',
          'بۆ نەرێنی not زیاد دەکرێت؛ بۆ پرسیار am/is/are دەبرێتە سەرەتا.',
          "Is he tired today? No, he isn't tired.",
          'لە وەڵامی کورتی ئەرێنیدا کورتکراوە نابێت: Yes, I am (نەک Yes, I\'m).',
          [
            'She is not busy this morning.',
            'Are you from Kalar?',
            'Where are my keys?'
          ],
          'بەکارهێنانی do لەگەڵ am/is/are (Do you are happy? هەڵەیە).'
        ),
        topic(
          'Core A1 Feelings & States',
          'happy, sad, tired, hungry, thirsty, busy, ready, late',
          '/ˈhæp.i, ˈtaɪərd, ˈhʌŋ.ɡri, ˈθɜːr.sti/',
          'هەست و دۆخە ڕۆژانەکان کە زۆرترین بەکارهێنانیان هەیە.',
          'We are hungry and thirsty after work.',
          'پێش ئاوەڵناوی هەستەکان هەمیشە کرداری to be دێت.',
          [
            'Are you hungry?',
            'I am sorry I am late.',
            'The students are ready.'
          ],
          'گوتنی I hungry بەبێ am.'
        )
      ],
      story: {
        title: 'First Day at the Center',
        en: 'Hello! My name is Aram. I am twenty-two years old. Today is my first day at the English center. The teacher is very kind, and the students are friendly. I am nervous at first, but I am happy to learn.',
        ku: 'سڵاو! ناوم ئارامە. تەمەنم بیست و دوو ساڵە. ئەمڕۆ یەکەم ڕۆژمە لە سەنتەری ئینگلیزی. مامۆستاکە زۆر میهرەبانە و قوتابییەکان دۆستانەن. سەرەتا شڵەژاوم، بەڵام دڵخۆشم بە فێربوون.'
      },
      dialogue: [
        { s: 'A', en: 'Hi! Are you new here?', ku: 'سڵاو! تۆ لێرە نوێیت؟' },
        { s: 'B', en: 'Yes, I am. My name is Sara.', ku: 'بەڵێ. ناوم سارایە.' },
        { s: 'A', en: 'Nice to meet you, Sara! Where are you from?', ku: 'خۆشحاڵ بووم بە ناسینت سارا! خەڵکی کوێیت؟' },
        { s: 'B', en: 'I am from Kalar. What about you?', ku: 'من خەڵکی کەلارم. ئەی تۆ؟' }
      ],
      drills: [
        { spell: 'H-U-N-G-R-Y', meaning: 'برسی', slow: 'hungry' },
        { spell: 'T-H-I-R-S-T-Y', meaning: 'تینو', slow: 'thirsty' },
        { spell: 'R-E-A-D-Y', meaning: 'ئامادە', slow: 'ready' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'بۆشایی پڕ بکەرەوە: "She ___ a doctor."', answer: 'is', hint: 'he/she/it' },
        { type: 'scramble', prompt: 'پیتەکان ڕێک بخەرەوە بۆ "ئامادە":', tiles: ['Y', 'D', 'A', 'E', 'R'], answer: 'READY' },
        { type: 'audio-match', prompt: 'گوێ بگرە و کام وشە دەبیستیت؟', speak: 'Hungry', options: ['Hungry', 'Busy', 'Late'], answer: 'Hungry' }
      ],
      quiz: {
        q: 'کام ڕستە بۆ گوتنی «تەمەنم ٢٠ ساڵە» دروستە؟',
        opts: ['I have 20 years.', 'I am 20 years old.', 'I be 20 years.'],
        ans: 1
      }
    }),

    /* ================= UNIT 2: Present Simple Daily Life ================= */
    makeA1Lesson({
      id: 'a1-u02-present-simple',
      order: 2,
      unlockAfter: 'a1-u01-to-be',
      minutes: 20,
      title: 'A1 • یەکەی ٢: کاتی ئێستای سادە (Present Simple)',
      subtitle: 'ڕۆتین، عادەت، یاسای -s/-es، do/does و ئامرازەکانی دووبارەبوونەوە',
      topics: [
        topic(
          'Routine & Third-Person -S',
          'I work / She works | I watch / He watches | I study / She studies',
          '/wɜːrks, ˈwɒtʃ.ɪz, ˈstʌd.iz/',
          'بۆ کارە دووبارەبووەکان و ڕاستییە گشتییەکان.',
          'He studies English every evening and watches news.',
          'لەگەڵ he/she/it کردارەکە -s یان -es یان -ies وەردەگرێت.',
          [
            'I wake up at 6:30 AM.',
            'My sister works in a bank.',
            'Water boils at 100 degrees.'
          ],
          'لەبیرکردنی -s لەگەڵ he/she/it (She work here هەڵەیە).'
        ),
        topic(
          'Do / Does Questions & Negatives',
          "don't / doesn't | Do you live...? Does he like...?",
          '/doʊnt, ˈdʌz.ənt/',
          'دوای don\'t و doesn\'t کردارەکە دەگەڕێتەوە شێوەی سەرەکی (بێ -s).',
          "She doesn't drink coffee at night.",
          'هەرگیز does و -s لە هەمان کرداردا کۆ مەکەرەوە.',
          [
            'Do you like spicy food?',
            'Does your father drive to work?',
            "We don't watch TV in the morning."
          ],
          'نووسینی She doesn\'t likes tea.'
        ),
        topic(
          'Frequency Adverbs',
          'always, usually, often, sometimes, rarely, never',
          '/ˈɔːl.weɪz, ˈjuː.ʒu.ə.li, ˈnɛv.ər/',
          'هەمیشە، بەزۆری، زۆر جار، هەندێک جار، دەگمەن، هەرگیز.',
          'I usually read for twenty minutes before sleep.',
          'پێش کرداری سەرەکی دێن، بەڵام دوای am/is/are.',
          [
            'She is always on time.',
            'They sometimes walk to school.',
            'He never forgets his keys.'
          ],
          'دانانی always لە دوای کرداری سەرەکی (I go always there هەڵەیە).'
        )
      ],
      story: {
        title: "Nadia's Morning Routine",
        en: 'Nadia wakes up at six o’clock every day. First, she washes her face and drinks a glass of water. Then she eats breakfast with her family. She usually takes the bus to work at seven thirty. In the evening, she relaxes and studies English for one hour.',
        ku: 'نادیە هەموو ڕۆژێک کاتژمێر شەش بەخەبەر دێت. سەرەتا دەموچاوی دەشوات و پەرداخێک ئاو دەخواتەوە. پاشان لەگەڵ خێزانەکەی نانی بەیانی دەخوات. بەزۆری کاتژمێر حەوت و نیو بە پاس دەچێتە سەر کار. ئێواران پشوو دەدات و کاتژمێرێک ئینگلیزی دەخوێنێت.'
      },
      dialogue: [
        { s: 'A', en: 'What time do you usually wake up?', ku: 'بەزۆری کاتژمێر چەند بەخەبەر دێیت؟' },
        { s: 'B', en: 'I wake up at seven on weekdays.', ku: 'ڕۆژانی کار کاتژمێر حەوت بەخەبەر دێم.' },
        { s: 'A', en: 'Do you drink tea or coffee?', ku: 'چا دەخۆیتەوە یان قاوە؟' },
        { s: 'B', en: 'I always drink black tea.', ku: 'هەمیشە چای ڕەش دەخۆمەوە.' }
      ],
      drills: [
        { spell: 'U-S-U-A-L-L-Y', meaning: 'بەزۆری', slow: 'usually' },
        { spell: 'S-O-M-E-T-I-M-E-S', meaning: 'هەندێک جار', slow: 'sometimes' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'بۆشایی پڕ بکەرەوە: "He ___ like cold tea."', answer: "doesn't", hint: 'نەرێنی بۆ he' },
        { type: 'scramble', prompt: 'پیتەکان ڕێک بخەرەوە بۆ "هەرگیز":', tiles: ['R', 'V', 'E', 'E', 'N'], answer: 'NEVER' }
      ],
      quiz: {
        q: 'کام ڕستە بە تەواوی دروستە؟',
        opts: ["She doesn't likes milk.", "She doesn't like milk.", "She don't like milk."],
        ans: 1
      }
    }),

    /* ================= UNIT 3: There is / There are & Home ================= */
    makeA1Lesson({
      id: 'a1-u03-there-is-are',
      order: 3,
      unlockAfter: 'a1-u02-present-simple',
      minutes: 16,
      title: 'A1 • یەکەی ٣: (There is / There are) و ماڵ و شوێن',
      subtitle: 'باسکردنی ناو ماڵ، شەقام، ژماردنی شتەکان و پرسیارکردن',
      topics: [
        topic(
          'Existence in a Place',
          'There is a kitchen. / There are two bedrooms.',
          '/ðɛər ɪz, ðɛər ɑːr/',
          'بۆ گوتنی «شتێک هەیە» لە شوێنێکدا.',
          'There is a big window, and there are three chairs.',
          'تاک -> There is؛ کۆ -> There are.',
          [
            'There is a park near my house.',
            'There are many books on the shelf.',
            'Is there a pharmacy on this street?'
          ],
          'بەکارهێنانی have لە جیاتی there is (In my room have a bed هەڵەیە).'
        ),
        topic(
          'Prepositions of Place',
          'in, on, under, next to, between, behind, in front of',
          '/ɪn, ɒn, ˈʌn.dər, bɪˈtwiːn/',
          'ناو، لەسەر، لەژێر، لە تەنیشت، لە نێوان، لە پشت، لە پێش.',
          'The keys are on the table next to the lamp.',
          'between بۆ دوو شت؛ next to بۆ تەنیشتی ڕاستەوخۆ.',
          [
            'The cat is under the chair.',
            'The bank is between the café and the school.',
            'My bag is behind the door.'
          ],
          'تێکەڵکردنی in (لە ناو) و on (لەسەر).'
        )
      ],
      story: {
        title: 'My Quiet Apartment',
        en: 'My apartment is small but clean. There is one living room, one kitchen, and two bedrooms. In the living room, there is a soft sofa and a wooden table. There are two pictures on the wall. Next to the window, there is a desk where I study every night.',
        ku: 'شوقەکەم بچووکە بەڵام پاکە. ژوورێکی دانیشتن، چێشتخانەیەک، و دوو ژووری نووستنی تێدایە. لە ژووری دانیشتنەکەدا قەنەفەیەکی نەرم و مێزێکی تەختە هەیە. دوو وێنە لەسەر دیوارەکەن. لە تەنیشت پەنجەرەکەدا مێزێک هەیە کە هەموو شەوێک لێی دەخوێنم.'
      },
      drills: [
        { spell: 'K-I-T-C-H-E-N', meaning: 'چێشتخانە', slow: 'kitchen' },
        { spell: 'B-E-T-W-E-E-N', meaning: 'لە نێوان', slow: 'between' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'بۆشایی پڕ بکەرەوە: "There ___ three chairs in the room."', answer: 'are', hint: 'کۆ' }
      ],
      quiz: {
        q: 'بۆ گوتنی «لە تەنیشت دەرگاکە» کام دەستەواژە دروستە؟',
        opts: ['next to the door', 'under the door', 'between the door'],
        ans: 0
      }
    }),

    /* ================= UNIT 4: Countable/Uncountable & Food ================= */
    makeA1Lesson({
      id: 'a1-u04-food-some-any',
      order: 4,
      unlockAfter: 'a1-u03-there-is-are',
      minutes: 17,
      title: 'A1 • یەکەی ٤: خواردن، بازاڕکردن، (some / any / much / many)',
      subtitle: 'جیاوازیی ناوی ژماردراو و نەژماردراو لە کڕین و خواردندا',
      topics: [
        topic(
          'Some vs Any',
          'I have some apples. / Do you have any milk?',
          '/sʌm, ˈɛn.i/',
          'some لە ڕستەی ئەرێنی و داواکاریدا؛ any لە پرسیار و نەرێنیدا.',
          "We have some bread, but we don't have any cheese.",
          'کاتێک شتێک پێشکەش دەکەیت (Would you like some tea?) هەمیشە some دێت.',
          [
            'Would you like some water?',
            'Are there any eggs left?',
            'She bought some fresh fruit.'
          ],
          'کۆکردنەوەی ناوی نەژماردراو وەک breads یان waters.'
        ),
        topic(
          'How much vs How many',
          'How many books? / How much rice?',
          '/haʊ mʌtʃ, haʊ ˈmɛn.i/',
          'How many بۆ ژماردراو؛ How much بۆ نەژماردراو و نرخ.',
          'How much is this jacket? How many pockets does it have?',
          'ئەگەر بە ژمارە بژمێردرێت -> many؛ ئەگەر بڕ یان پارە بێت -> much.',
          [
            'How many students are in class?',
            'How much sugar do you take?',
            'How much does this cost?'
          ],
          'گوتنی How many money.'
        )
      ],
      dialogue: [
        { s: 'A', en: 'Can I help you?', ku: 'دەتوانم یارمەتیت بدەم؟' },
        { s: 'B', en: 'Yes, I need some apples and a bottle of water.', ku: 'بەڵێ، هەندێک سێو و بوتڵێک ئاوم دەوێت.' },
        { s: 'A', en: 'How many apples would you like?', ku: 'چەند سێوت دەوێت؟' },
        { s: 'B', en: 'Six, please. How much is everything?', ku: 'شەش دانە تکایە. هەمووی چەندە؟' }
      ],
      drills: [
        { spell: 'B-R-E-A-D', meaning: 'نان', slow: 'bread' },
        { spell: 'S-U-G-A-R', meaning: 'شەکر', slow: 'sugar' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'بۆ پرسیاری پارە: "How ___ is this book?"', answer: 'much', hint: 'money / price' }
      ],
      quiz: {
        q: 'کام پرسیار لە ڕووی ڕێزمانەوە دروستە؟',
        opts: ['How much eggs?', 'How many water?', 'How many apples?'],
        ans: 2
      }
    }),

    /* ================= UNIT 5: Past Simple Starter ================= */
    makeA1Lesson({
      id: 'a1-u05-past-simple',
      order: 5,
      unlockAfter: 'a1-u04-food-some-any',
      minutes: 19,
      title: 'A1 • یەکەی ٥: ڕابردووی سادە (was/were & -ed)',
      subtitle: 'باسکردنی دوێنێ، کۆتاییی هەفتە و کردارە نائاساییە سەرەتاییەکان',
      topics: [
        topic(
          'Was / Were & Regular -ED',
          'I was at home. / They worked. / She visited.',
          '/wɒz, wɜːr, wɜːrkt/',
          'بۆ کارێک کە لە ڕابردوودا تەواو بووە.',
          'Yesterday was busy, so we stayed home and watched a movie.',
          'لە پرسیار و نەرێنیدا did / didn\'t دێت و کردارەکە دەگەڕێتەوە بناغە.',
          [
            'Did you finish your homework?',
            "I didn't go out last night.",
            'They played football on Friday.'
          ],
          'گوتنی I didn\'t went (دروستەکە: I didn\'t go).'
        ),
        topic(
          'Top 10 Irregular Verbs (A1)',
          'go->went, eat->ate, drink->drank, see->saw, buy->bought, come->came, make->made, take->took, have->had, say->said',
          '/wɛnt, eɪt, dræŋk, sɔː, bɔːt/',
          'دە کرداری زۆر گرنگی ڕابردوو کە -ed وەرناگرن.',
          'We went to the market and bought fresh vegetables.',
          'لەم کردارانەدا شێوەی ڕابردوو دەبێت وەک وشەی نوێ لەبەر بکرێت.',
          [
            'I saw my friend yesterday.',
            'She made delicious tea.',
            'We ate lunch at two.'
          ],
          'زیادکردنی -ed بۆ کرداری نائاسایی وەک goed یان eated.'
        )
      ],
      story: {
        title: 'A Rainy Friday',
        en: 'Last Friday, the weather was cold and rainy. I stayed at home in the morning. I drank hot tea and read twenty pages of my English book. In the afternoon, my cousin came to visit. We cooked rice and talked for two hours.',
        ku: 'هەینی ڕابردوو، کەشوهەوا سارد و باراناوی بوو. بەیانی لە ماڵەوە مامەوە. چای گەرمم خواردەوە و بیست لاپەڕە لە کتێبە ئینگلیزییەکەم خوێندەوە. ئێوارە ئامۆزاکەم هات بۆ سەردان. برنجمان لێنا و دوو کاتژمێر قسەمان کرد.'
      },
      drills: [
        { spell: 'Y-E-S-T-E-R-D-A-Y', meaning: 'دوێنێ', slow: 'yesterday' },
        { spell: 'B-O-U-G-H-T', meaning: 'کڕی', slow: 'bought' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'ڕابردووی "go" بنووسە: "Yesterday I ___ to school."', answer: 'went', hint: 'نائاسایی' }
      ],
      quiz: {
        q: 'کام ڕستە لە کاتی ڕابردوودا دروستە؟',
        opts: ["I didn't went.", "I didn't go.", "I don't went."],
        ans: 1
      }
    }),

    /* ================= UNIT 6: Can / Can't & Abilities ================= */
    makeA1Lesson({
      id: 'a1-u06-can-abilities',
      order: 6,
      unlockAfter: 'a1-u05-past-simple',
      minutes: 15,
      title: 'A1 • یەکەی ٦: توانست و داواکاری بە (can / can’t)',
      subtitle: 'باسکردنی ئەوەی دەتوانیت بیکەیت + داواکردنی یارمەتی بە ڕێزەوە',
      topics: [
        topic(
          'Ability & Polite Requests',
          'I can swim. / Can you help me? / She can’t drive yet.',
          '/kæn, kɑːnt/',
          'دوای can و can\'t هەمیشە کردار بە شێوەی سەرەکی (بێ to و بێ -s) دێت.',
          'Can you speak a little more slowly, please?',
          'هەموو بکەرەکان (I, he, she, they) هەمان can بەکاردێنن.',
          [
            'He can cook very well.',
            'Can I open the window?',
            "Sorry, I can't come tomorrow."
          ],
          'گوتنی She cans swim یان I can to go.'
        )
      ],
      drills: [
        { spell: 'C-O-O-K', meaning: 'چێشتلێنان', slow: 'cook' },
        { spell: 'D-R-I-V-E', meaning: 'لێخوڕین', slow: 'drive' }
      ],
      puzzles: [
        { type: 'fill-blank', prompt: 'دوای can چی دێت؟ "She can ___ English."', answer: 'speak', hint: 'بێ -s و بێ to' }
      ],
      quiz: {
        q: 'کام ڕستە دروستە؟',
        opts: ['He cans drive.', 'He can to drive.', 'He can drive.'],
        ans: 2
      }
    })
  ];

  // Merge safely into global.ZANVO_A1_BATCHES without duplicates
  var existing = global.ZANVO_A1_BATCHES || [];
  var seen = {};
  existing.forEach(function (item) {
    if (item && item.id) seen[item.id] = true;
  });

  A1_MEGA_LESSONS.forEach(function (lesson) {
    if (!seen[lesson.id]) {
      existing.push(lesson);
      seen[lesson.id] = true;
    }
  });

  existing.sort(function (a, b) {
    return (a.order || 999) - (b.order || 999);
  });

  global.ZANVO_A1_BATCHES = existing;
})(window);
