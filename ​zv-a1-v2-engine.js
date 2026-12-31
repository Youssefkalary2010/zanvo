(function () {
  'use strict';
  if (window.ZV_A1_ENGINE_V2) return;
  window.ZV_A1_ENGINE_V2 = true;

  const ZV = (window.ZV = window.ZV || {});
  ZV.A1 = ZV.A1 || {};
  ZV.A1.engine = ZV.A1.engine || {};

  const cfg = {
    container: null,
    currentUnit: null,
    currentLesson: null,
    exerciseIndex: 0,
    onComplete: null,
    coach: false
  };

  ZV.audio = ZV.audio || {
    speak(text, lang) {
      try {
        if (!('speechSynthesis' in window)) return false;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang || 'ckb';
        u.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) {
        return false;
      }
    }
  };

  function srsHook(lesson, exercise, correct) {
    try {
      if (ZV.srs && typeof ZV.srs.enqueue === 'function') {
        ZV.srs.enqueue({
          lessonId: lesson.id,
          exerciseType: exercise.type,
          correct: !!correct,
          ts: Date.now()
        });
      }
    } catch (e) {}
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
          (ZV.dom ? ZV.dom.on(node, k.slice(2).toLowerCase(), attrs[k]) : node.addEventListener(k.slice(2).toLowerCase(), attrs[k]));
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (typeof c === 'string') node.appendChild(document.createTextNode(c));
      else if (c) node.appendChild(c);
    });
    return node;
  }

  function renderUnits() {
    const root = cfg.container;
    if (!root) return;
    root.innerHTML = '';
    (ZV.A1.curriculum || []).forEach(function (unit) {
      const body = el('div', { class: 'zv-a1-unit-body', style: 'display:none' });
      const header = el('button', {
        class: 'zv-a1-unit-header',
        text: unit.title + ' — ' + unit.titleEn,
        onclick: function () {
          const open = body.style.display === 'block';
          body.style.display = open ? 'none' : 'block';
          if (!open) renderLessonList(unit, body);
        }
      });
      root.appendChild(el('div', { class: 'zv-a1-unit' }, [header, body]));
    });
  }

  function renderLessonList(unit, container) {
    container.innerHTML = '';
    (unit.lessons || []).forEach(function (lesson) {
      container.appendChild(el('button', {
        class: 'zv-a1-lesson-btn',
        text: lesson.titleEn + ' — ' + lesson.title,
        onclick: function () {
          cfg.currentUnit = unit;
          cfg.currentLesson = lesson;
          cfg.exerciseIndex = 0;
          renderExercise();
        }
      }));
    });
  }

  function renderExercise() {
    const lesson = cfg.currentLesson;
    if (!lesson) return;
    const exercises = lesson.exercises || [];
    if (cfg.exerciseIndex >= exercises.length) {
      cfg.container.innerHTML = '<p class="zv-a1-done">Lesson complete</p>';
      cfg.container.appendChild(el('button', { text: 'Back to units', onclick: renderUnits }));
      return;
    }
    const ex = exercises[cfg.exerciseIndex];
    const root = cfg.container;
    root.innerHTML = '';
    root.appendChild(el('h3', { text: lesson.titleEn }));
    root.appendChild(el('p', { text: ex.prompt }));
    if (ex.note) root.appendChild(el('p', { text: ex.note }));

    const opts = (ex.payload && ex.payload.options) || [];
    opts.forEach(function (opt) {
      root.appendChild(el('button', {
        text: opt.text,
        onclick: function () {
          srsHook(lesson, ex, !!opt.correct);
          if (opt.correct) {
            cfg.exerciseIndex += 1;
            renderExercise();
          }
        }
      }));
    });
  }

  ZV.A1.engine.mount = function (container, options) {
    cfg.container = container;
    cfg.onComplete = (options && options.onComplete) || null;
    cfg.coach = !!(options && options.coach);
    renderUnits();
    return ZV.A1.engine;
  };

  ZV.A1.engine.unmount = function () {
    if (cfg.container) cfg.container.innerHTML = '';
    cfg.container = null;
    cfg.currentUnit = null;
    cfg.currentLesson = null;
    cfg.exerciseIndex = 0;
  };

  ZV.A1.engine.config = cfg;
})();
