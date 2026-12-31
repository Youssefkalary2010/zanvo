/* ==========================================================================
   Zanvo Pro — Lesson Renderer, SRS Stage & Card Enhancer (Part 4)
   Targets: #a1-lessons-list, #level-selector-grid, #view-srs, #settings-modal
   ========================================================================== */

(function (global) {
  'use strict';

  var currentSearch = '';
  var currentFilter = 'all';
  var activeSrsQueue = [];
  var activeSrsIndex = 0;
  var srsRevealed = false;
  var deferredInstallPrompt = null;

  function core() {
    return global.ZanvoCore || null;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveLevel() {
    var c = core();
    return (c && c.state && c.state.unified && c.state.unified.activeLevel) || 'A0';
  }

  function setActiveLevel(level) {
    var c = core();
    if (!c || c.LEVEL_ORDER.indexOf(level) < 0) return;
    c.state.unified.activeLevel = level;
    c.saveAll();
    renderLevelTabs();
    renderLessons();
  }

  function renderLevelTabs() {
    var c = core();
    var active = getActiveLevel();
    var cards = document.querySelectorAll('#level-selector-grid .level-card');

    cards.forEach(function (card) {
      var lvl = card.getAttribute('data-level');
      var isActive = lvl === active;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-selected', isActive ? 'true' : 'false');

      var bar = card.querySelector('.level-bar > span');
      if (bar && c) {
        var batches = c.getBatchesForLevel(lvl);
        var total = batches.length || 0;
        var done = 0;
        batches.forEach(function (b) {
          if (c.state.unified.completedLessons[b.id]) done += 1;
        });
        var pct = total > 0 ? Math.round((done / total) * 100) : 0;
        bar.style.width = pct + '%';
      }
    });

    var heading = document.getElementById('active-level-heading');
    if (heading) {
      heading.textContent = 'وانەکانی ئاستی ' + active;
    }
  }

  function buildTopicHtml(topic, lessonId, topicIndex, showIpa) {
    var t = topic || {};
    var cardId = lessonId + '__t' + topicIndex;
    var examplesList = Array.isArray(t.examples) ? t.examples : [];

    var exHtml = '';
    if (examplesList.length) {
      exHtml = '<ul class="lesson-examples-list" dir="ltr">';
      examplesList.forEach(function (exLine) {
        exHtml += '<li>' + escapeHtml(exLine) + '</li>';
      });
      exHtml += '</ul>';
    }

    var ipaHtml = (showIpa && t.ipa)
      ? '<span class="ipa-tag">' + escapeHtml(t.ipa) + '</span>'
      : '';

    return (
      '<div class="lesson-topic-block" data-card-id="' + escapeHtml(cardId) + '">' +
        '<div class="topic-head" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<strong>' + escapeHtml(t.t || 'بابەت') + '</strong>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            ipaHtml +
            '<button type="button" class="btn-ghost-sm zv-speak-btn" data-speak="' + escapeHtml(t.en || '') + '">🔊 گوێگرتن</button>' +
            '<button type="button" class="btn-accent-sm zv-srs-add-btn" data-card-id="' + escapeHtml(cardId) + '" data-en="' + escapeHtml(t.en || '') + '" data-ipa="' + escapeHtml(t.ipa || '') + '" data-ku="' + escapeHtml(t.ku || '') + '">+ SRS</button>' +
          '</div>' +
        '</div>' +
        (t.en ? '<div class="en-phrase" style="margin-top:6px;font-weight:700;color:#e2e8f0;">' + escapeHtml(t.en) + '</div>' : '') +
        (t.ku ? '<div class="ku-meaning" style="margin-top:4px;color:#cbd5e1;">' + escapeHtml(t.ku) + '</div>' : '') +
        (t.ex ? '<div class="ex-line" dir="ltr" style="margin-top:6px;font-size:0.88rem;color:#93c5fd;">Ex: ' + escapeHtml(t.ex) + '</div>' : '') +
        (t.rule ? '<div class="lesson-rule"><strong>یاسا:</strong> ' + escapeHtml(t.rule) + '</div>' : '') +
        exHtml +
        (t.mistake ? '<div class="lesson-mistake"><strong>هەڵەی باو:</strong> ' + escapeHtml(t.mistake) + '</div>' : '') +
      '</div>'
    );
  }

  function buildQuizHtml(lesson) {
    var quiz = lesson && lesson.quiz;
    if (!quiz || !Array.isArray(quiz.opts) || !quiz.opts.length) return '';

    var optsHtml = '';
    quiz.opts.forEach(function (opt, idx) {
      optsHtml += (
        '<button type="button" class="btn-secondary-sm zv-quiz-opt" ' +
          'data-lesson-id="' + escapeHtml(lesson.id) + '" ' +
          'data-opt-index="' + idx + '" ' +
          'data-ans-index="' + Number(quiz.ans || 0) + '">' +
          escapeHtml(opt) +
        '</button>'
      );
    });

    return (
      '<div class="lesson-quiz-box" style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.18);">' +
        '<div style="font-weight:700;margin-bottom:8px;">تاقیکردنەوە: ' + escapeHtml(quiz.q || '') + '</div>' +
        '<div style="display:grid;gap:6px;">' + optsHtml + '</div>' +
        '<div class="zv-quiz-result" style="margin-top:8px;font-size:0.88rem;"></div>' +
      '</div>'
    );
  }

  function enhanceCards(container) {
    if (!container) return;
    var cards = container.querySelectorAll('.lesson-card');
    cards.forEach(function (card) {
      if (card.dataset.enhanced === '1') return;
      card.dataset.enhanced = '1';

      // Auto-seed lesson topics into SRS if not present once
      var c = core();
      var lessonId = card.getAttribute('data-lesson-id');
      var level = getActiveLevel();
      if (!c || !lessonId) return;

      var blocks = card.querySelectorAll('.lesson-topic-block');
      blocks.forEach(function (blk) {
        var cid = blk.getAttribute('data-card-id');
        var addBtn = blk.querySelector('.zv-srs-add-btn');
        if (cid && addBtn && !c.state.unified.srs[cid]) {
          c.upsertSrsCard(cid, {
            en: addBtn.getAttribute('data-en') || '',
            ipa: addBtn.getAttribute('data-ipa') || '',
            ku: addBtn.getAttribute('data-ku') || '',
            level: level,
            dueAt: Date.now()
          });
        }
      });
    });
  }

  function renderLessons() {
    var c = core();
    var listEl = document.getElementById('a1-lessons-list');
    var badgeEl = document.getElementById('lessons-count-badge');
    if (!listEl || !c) return;

    var level = getActiveLevel();
    var batches = c.getBatchesForLevel(level);
    var completedMap = c.state.unified.completedLessons || {};
    var showIpa = !!(c.state.unified.settings && c.state.unified.settings.ipaVisible);

    var q = currentSearch.trim().toLowerCase();
    var filtered = batches.filter(function (lesson) {
      var isDone = !!completedMap[lesson.id];
      if (currentFilter === 'completed' && !isDone) return false;
      if (currentFilter === 'uncompleted' && isDone) return false;

      if (!q) return true;
      var hay = (lesson.title || '') + ' ' + JSON.stringify(lesson.topics || []);
      return hay.toLowerCase().indexOf(q) >= 0;
    });

    if (badgeEl) {
      badgeEl.textContent = filtered.length + ' وانە';
    }

    if (!filtered.length) {
      listEl.innerHTML = (
        '<div class="empty-state-card">' +
          '<h3>هیچ وانەیەک نەدۆزرایەوە</h3>' +
          '<p>لە ئاستی ' + escapeHtml(level) + ' هێشتا وانەی گونجاو بۆ ئەم فلتەرە نییە، یان باتچەکانی دواتر لە قۆناغەکانی داهاتوودا زیاد دەکرێن.</p>' +
        '</div>'
      );
      return;
    }

    var html = '';
    filtered.forEach(function (lesson) {
      var isDone = !!completedMap[lesson.id];
      var topics = Array.isArray(lesson.topics) ? lesson.topics : [];
      var topicsHtml = '';
      topics.forEach(function (tp, idx) {
        topicsHtml += buildTopicHtml(tp, lesson.id, idx, showIpa);
      });

      html += (
        '<article class="lesson-card" data-lesson-id="' + escapeHtml(lesson.id) + '">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<h4 style="margin:0;font-size:1rem;">' + escapeHtml(lesson.title || lesson.id) + '</h4>' +
            '<button type="button" class="' + (isDone ? 'btn-accent-sm' : 'btn-primary-sm') + ' zv-complete-btn" data-lesson-id="' + escapeHtml(lesson.id) + '">' +
              (isDone ? '✓ تەواوکراوە' : 'تەواوکردن (+25 XP)') +
            '</button>' +
          '</div>' +
          topicsHtml +
          buildQuizHtml(lesson) +
        '</article>'
      );
    });

    listEl.innerHTML = html;
    enhanceCards(listEl);
  }

  function renderSrsStage() {
    var c = core();
    var stage = document.getElementById('srs-stage');
    if (!stage || !c) return;

    activeSrsQueue = c.getDueSrsCards();
    if (activeSrsIndex >= activeSrsQueue.length) activeSrsIndex = 0;
    srsRevealed = false;

    if (!activeSrsQueue.length) {
      stage.innerHTML = (
        '<div class="empty-state-card">' +
          '<h3>هەموو کارتەکانی ئەمڕۆ پێداچوونەوەیان بۆ کرا!</h3>' +
          '<p>دەتوانیت بچیتەوە ناو وانەکان و بابەتی نوێ فێر ببیت.</p>' +
          '<button type="button" id="btn-srs-go-lessons-dynamic" class="btn-primary-sm">چوون بۆ وانەکان</button>' +
        '</div>'
      );
      var goBtn = document.getElementById('btn-srs-go-lessons-dynamic');
      if (goBtn) goBtn.addEventListener('click', function () { switchView('view-roadmap'); });
      return;
    }

    var card = activeSrsQueue[activeSrsIndex];
    stage.innerHTML = (
      '<div class="lesson-card" style="text-align:center;padding:20px;">' +
        '<div style="font-size:0.8rem;color:#94a3b8;margin-bottom:8px;">کارت ' + (activeSrsIndex + 1) + ' لە ' + activeSrsQueue.length + ' • ' + escapeHtml(card.level || '') + '</div>' +
        '<div class="en-phrase" style="font-size:1.45rem;font-weight:800;">' + escapeHtml(card.en || 'Card') + '</div>' +
        (card.ipa ? '<div style="margin-top:6px;"><span class="ipa-tag">' + escapeHtml(card.ipa) + '</span></div>' : '') +
        '<div id="srs-answer-box" style="margin-top:14px;display:none;color:#34d399;font-weight:700;">' + escapeHtml(card.ku || '') + '</div>' +
        '<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" id="btn-srs-reveal" class="btn-primary-sm">پیشاندانی واتا</button>' +
          '<button type="button" id="btn-srs-speak" class="btn-ghost-sm">🔊 گوێگرتن</button>' +
        '</div>' +
        '<div id="srs-grade-row" style="margin-top:12px;display:none;gap:6px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" class="btn-danger-sm zv-srs-grade" data-q="1">دووبارە</button>' +
          '<button type="button" class="btn-secondary-sm zv-srs-grade" data-q="3">سەخت</button>' +
          '<button type="button" class="btn-accent-sm zv-srs-grade" data-q="4">باش</button>' +
          '<button type="button" class="btn-primary-sm zv-srs-grade" data-q="5">ئاسان</button>' +
        '</div>' +
      '</div>'
    );

    var revealBtn = document.getElementById('btn-srs-reveal');
    var speakBtn = document.getElementById('btn-srs-speak');
    if (revealBtn) {
      revealBtn.addEventListener('click', function () {
        srsRevealed = true;
        var ansBox = document.getElementById('srs-answer-box');
        var gradeRow = document.getElementById('srs-grade-row');
        if (ansBox) ansBox.style.display = 'block';
        if (gradeRow) gradeRow.style.display = 'flex';
        revealBtn.style.display = 'none';
      });
    }
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        c.speakEnglish(card.en || '');
      });
    }
    stage.querySelectorAll('.zv-srs-grade').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = Number(btn.getAttribute('data-q') || 4);
        c.reviewSrsCard(card.id, q);
        c.showToast('کارتەکە تۆمار کرا (+XP)');
        activeSrsIndex += 1;
        renderSrsStage();
      });
    });
  }

  function switchView(targetId) {
    document.querySelectorAll('.app-view').forEach(function (sec) {
      var isTarget = sec.id === targetId;
      sec.classList.toggle('active', isTarget);
      if (isTarget) sec.removeAttribute('hidden');
      else sec.setAttribute('hidden', '');
    });

    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-target') === targetId);
    });

    if (targetId === 'view-srs') {
      renderSrsStage();
    } else if (targetId === 'view-roadmap') {
      renderLevelTabs();
      renderLessons();
    }
  }

  function bindEvents() {
    var c = core();

    // Level tabs
    document.querySelectorAll('#level-selector-grid .level-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var lvl = card.getAttribute('data-level');
        setActiveLevel(lvl);
      });
    });

    // Search & Filter
    var searchInput = document.getElementById('lesson-search-input');
    var filterSelect = document.getElementById('lesson-filter-select');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        currentSearch = searchInput.value || '';
        renderLessons();
      });
    }
    if (filterSelect) {
      filterSelect.addEventListener('change', function () {
        currentFilter = filterSelect.value || 'all';
        renderLessons();
      });
    }

    // Delegated actions inside lessons list
    var listEl = document.getElementById('a1-lessons-list');
    if (listEl && c) {
      listEl.addEventListener('click', function (ev) {
        var speakBtn = ev.target.closest('.zv-speak-btn');
        if (speakBtn) {
          c.speakEnglish(speakBtn.getAttribute('data-speak') || '');
          return;
        }

        var srsBtn = ev.target.closest('.zv-srs-add-btn');
        if (srsBtn) {
          var cid = srsBtn.getAttribute('data-card-id');
          c.upsertSrsCard(cid, {
            en: srsBtn.getAttribute('data-en') || '',
            ipa: srsBtn.getAttribute('data-ipa') || '',
            ku: srsBtn.getAttribute('data-ku') || '',
            level: getActiveLevel(),
            dueAt: Date.now()
          });
          c.showToast('زیاد کرا بۆ پێداچوونەوەی SRS');
          return;
        }

        var compBtn = ev.target.closest('.zv-complete-btn');
        if (compBtn) {
          var lid = compBtn.getAttribute('data-lesson-id');
          c.markLessonCompleted(lid, 25);
          c.showToast('وانەکە تەواو کرا (+25 XP)');
          renderLevelTabs();
          renderLessons();
          return;
        }

        var optBtn = ev.target.closest('.zv-quiz-opt');
        if (optBtn) {
          var picked = Number(optBtn.getAttribute('data-opt-index'));
          var ans = Number(optBtn.getAttribute('data-ans-index'));
          var box = optBtn.closest('.lesson-quiz-box');
          var res = box ? box.querySelector('.zv-quiz-result') : null;
          if (picked === ans) {
            c.addXp(10, 'lesson-quiz');
            c.showToast('وەڵامی دروست (+10 XP)');
            if (res) res.textContent = 'نایابە! وەڵامەکەت دروست بوو (+10 XP).';
          } else if (res) {
            res.textContent = 'هەڵە بوو — دووبارە هەوڵ بدەرەوە.';
          }
        }
      });
    }

    // Bottom navigation
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchView(btn.getAttribute('data-target'));
      });
    });

    var quickReviewBtn = document.getElementById('btn-quick-review');
    if (quickReviewBtn) {
      quickReviewBtn.addEventListener('click', function () { switchView('view-srs'); });
    }
    var goLessonsBtn = document.getElementById('btn-srs-go-lessons');
    if (goLessonsBtn) {
      goLessonsBtn.addEventListener('click', function () { switchView('view-roadmap'); });
    }

    // Settings modal
    var modal = document.getElementById('settings-modal');
    var openBtn = document.getElementById('btn-open-settings');
    var closeBtn = document.getElementById('btn-close-settings');
    var ttsToggle = document.getElementById('toggle-tts-enabled');
    var ipaToggle = document.getElementById('toggle-ipa-visible');
    var resetBtn = document.getElementById('btn-reset-progress');

    if (c && ttsToggle) ttsToggle.checked = !!c.state.unified.settings.ttsEnabled;
    if (c && ipaToggle) ipaToggle.checked = !!c.state.unified.settings.ipaVisible;

    if (openBtn && modal) {
      openBtn.addEventListener('click', function () { modal.removeAttribute('hidden'); });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', function () { modal.setAttribute('hidden', ''); });
    }
    if (ttsToggle && c) {
      ttsToggle.addEventListener('change', function () {
        c.state.unified.settings.ttsEnabled = ttsToggle.checked;
        c.saveAll();
      });
    }
    if (ipaToggle && c) {
      ipaToggle.addEventListener('change', function () {
        c.state.unified.settings.ipaVisible = ipaToggle.checked;
        c.saveAll();
        renderLessons();
      });
    }
    if (resetBtn && c) {
      resetBtn.addEventListener('click', function () {
        c.resetAllProgress();
        c.showToast('هەموو داتاکان سڕانەوە');
        renderLevelTabs();
        renderLessons();
        renderSrsStage();
      });
    }

    // Export / Import backup
    var exportBtn = document.getElementById('btn-export-data');
    var importInput = document.getElementById('input-import-data');
    if (exportBtn && c) {
      exportBtn.addEventListener('click', function () {
        var blob = new Blob([c.exportBackupJson()], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'zanvo-pro-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        c.showToast('فایلی Backup داگیرا');
      });
    }
    if (importInput && c) {
      importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          if (c.importBackupJson(String(reader.result || ''))) {
            c.showToast('داتاکان بە سەرکەوتوویی گەڕێنرانەوە');
            renderLevelTabs();
            renderLessons();
          } else {
            c.showToast('فایلەکە گونجاو نەبوو');
          }
        };
        reader.readAsText(file);
      });
    }

    // PWA install prompt
    var installBtn = document.getElementById('btn-install-pwa');
    global.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) {
      installBtn.addEventListener('click', function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.finally(function () {
          deferredInstallPrompt = null;
          installBtn.hidden = true;
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    renderLevelTabs();
    renderLessons();
  });
})(window);
