(function () {
  'use strict';
  if (window.ZV_A1_BUNDLE_LOADED) return;
  window.ZV_A1_BUNDLE_LOADED = true;

  const ZV = (window.ZV = window.ZV || {});
  ZV.A1 = ZV.A1 || {};

  // 1) Safe storage (no crash in mobile WebView)
  const store = {
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    },
    get(k, fb) {
      try {
        const raw = localStorage.getItem(k);
        return raw == null ? fb : JSON.parse(raw);
      } catch (e) { return fb; }
    }
  };

  // 2) Curriculum (add new units/lessons right here in this ONE file)
  ZV.A1.curriculum = [
    {
      id: 'u1',
      title: '1. Greetings & Introductions — سڵاو و ناساندن',
      lessons: [
        {
          id: 'u1-l1',
          title: 'Hello & Goodbye',
          exercises: [
            {
              prompt: 'Which greeting is best for early morning in Sorani?',
              note: 'بەیانی باش سروشتیترینە بۆ بەیانیان.',
              options: [
                { text: 'Beyanî baş (بەیانی باش)', correct: true },
                { text: 'Şew baş (شەو باش)', correct: false }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'u2',
      title: '2. Daily Routine — ڕۆتینی ڕۆژانە',
      lessons: [
        {
          id: 'u2-l1',
          title: 'Morning & Work',
          exercises: [
            {
              prompt: 'How do you say "I work" in standard Sorani?',
              note: 'کار دەکەم / ئیش دەکەم.',
              options: [
                { text: 'Kar dekem', correct: true },
                { text: 'Kar kirdim', correct: false }
              ]
            }
          ]
        }
      ]
    }
  ];

  // 3) Engine (renders into #a1-root)
  function mount(container) {
    if (!container) return;
    const progress = store.get('zv_a1_done', {});
    container.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.style.cssText = 'padding:14px;font-family:inherit;direction:rtl;text-align:right;';

    const heading = document.createElement('h3');
    heading.textContent = 'Zanvo A1 — فایلی یەکپارچە';
    heading.style.margin = '0 0 10px';
    wrap.appendChild(heading);

    ZV.A1.curriculum.forEach((unit) => {
      const box = document.createElement('div');
      box.style.cssText = 'border:1px solid #333;border-radius:10px;padding:10px;margin-bottom:10px;background:#141821;color:#fff;';

      const uTitle = document.createElement('div');
      uTitle.textContent = unit.title;
      uTitle.style.fontWeight = '700';
      box.appendChild(uTitle);

      (unit.lessons || []).forEach((lesson) => {
        const btn = document.createElement('button');
        const done = !!progress[lesson.id];
        btn.textContent = (done ? '✓ ' : '• ') + lesson.title;
        btn.style.cssText = 'display:block;width:100%;text-align:right;margin-top:8px;padding:8px 10px;border-radius:8px;border:0;background:#232a3b;color:#fff;';
        btn.onclick = () => openLesson(wrap, lesson, progress);
        box.appendChild(btn);
      });

      wrap.appendChild(box);
    });

    container.appendChild(wrap);
  }

  function openLesson(wrap, lesson, progress) {
    const ex = (lesson.exercises && lesson.exercises[0]) || null;
    wrap.innerHTML = '';

    const title = document.createElement('h3');
    title.textContent = lesson.title;
    wrap.appendChild(title);

    if (!ex) return;

    const p = document.createElement('p');
    p.textContent = ex.prompt;
    wrap.appendChild(p);

    const fb = document.createElement('p');
    fb.style.minHeight = '22px';

    (ex.options || []).forEach((opt) => {
      const b = document.createElement('button');
      b.textContent = opt.text;
      b.style.cssText = 'display:block;width:100%;margin:6px 0;padding:10px;border-radius:8px;border:0;background:#2c3650;color:#fff;';
      b.onclick = () => {
        if (opt.correct) {
          progress[lesson.id] = true;
          store.set('zv_a1_done', progress);
          fb.textContent = '✓ ڕاستە! ' + (ex.note || '');
        } else {
          fb.textContent = '✗ هەوڵ بدەرەوە.';
        }
      };
      wrap.appendChild(b);
    });

    wrap.appendChild(fb);

    const back = document.createElement('button');
    back.textContent = '← گەڕانەوە بۆ یەکەکان';
    back.style.cssText = 'margin-top:10px;padding:8px 12px;border-radius:8px;border:0;background:#444;color:#fff;';
    back.onclick = () => mount(wrap.parentElement);
    wrap.appendChild(back);
  }

  function autoMount() {
    const target = document.getElementById('a1-root') || document.querySelector('[data-a1-root]');
    if (target) mount(target);
  }

  ZV.A1.mount = mount;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
})();
