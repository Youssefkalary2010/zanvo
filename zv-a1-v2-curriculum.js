(function () {
  'use strict';
  if (window.ZV_A1_V2) return;
  window.ZV_A1_V2 = true;

  const ZV = (window.ZV = window.ZV || {});

  ZV.store = ZV.store || {
    _ok: false,
    init() {
      try {
        const k = '__zv_t__';
        localStorage.setItem(k, '1');
        localStorage.removeItem(k);
        this._ok = true;
      } catch (e) {
        this._ok = false;
      }
    },
    get(k, fb) {
      if (!this._ok) return fb;
      try {
        const v = localStorage.getItem(k);
        return v === null ? fb : JSON.parse(v);
      } catch (e) {
        return fb;
      }
    },
    set(k, v) {
      if (!this._ok) return false;
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    }
  };
  ZV.store.init();

  ZV.dom = ZV.dom || {
    on(el, ev, fn, opts) {
      if (!el || typeof el.addEventListener !== 'function') return function () {};
      el.addEventListener(ev, fn, opts);
      return function () {
        try { el.removeEventListener(ev, fn, opts); } catch (e) {}
      };
    },
    qs(sel, root) {
      try { return (root || document).querySelector(sel); } catch (e) { return null; }
    },
    qsa(sel, root) {
      try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
      catch (e) { return []; }
    }
  };

  const U1 = {
    id: 'a1-u1',
    title: 'سڵاو و ناساندن',
    titleEn: 'Greetings & Introductions',
    description: 'First contact: hello, name, origin, politeness.',
    lessons: [
      {
        id: 'a1-u1-l1',
        title: 'سڵاو و خوایە',
        titleEn: 'Hello & Goodbye',
        goal: 'Greet someone appropriately at different times of day.',
        tags: ['greetings', 'register'],
        exercises: [
          {
            type: 'contrast',
            prompt: 'Which greeting is used in the morning?',
            note: 'بەیانی باش بۆ بەیانی بەکاردێت؛ ڕۆژ باش بۆ نیوەڕۆ و دوانیوەڕۆ.',
            register: 'both',
            payload: {
              options: [
                { text: 'Beyanî baş', correct: true, ipa: 'be-yah-NEE bahsh' },
                { text: 'Êware baş', correct: false, ipa: 'ay-WAH-reh bahsh' },
                { text: 'Şew baş', correct: false, ipa: 'shew bahsh' }
              ],
              explanation: 'Beyanî = morning, Êware = evening, Şew = night.'
            }
          }
        ]
      }
    ]
  };

  ZV.A1 = ZV.A1 || {};
  ZV.A1.curriculum = [U1];
  ZV.A1.version = '2.0.0';

  ZV.A1.makeLesson = function (opts) {
    return {
      id: opts.id || ('a1-' + Math.random().toString(36).slice(2, 8)),
      title: opts.title || '',
      titleEn: opts.titleEn || '',
      goal: opts.goal || '',
      tags: opts.tags || [],
      exercises: opts.exercises || []
    };
  };

  ZV.A1.makeExercise = function (type, prompt, payload, extra) {
    return Object.assign({ type: type, prompt: prompt, payload: payload || {} }, extra || {});
  };
})();
