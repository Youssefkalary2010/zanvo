/* ==========================================================================
   Zanvo Pro — Part 18: A1 Direct Studio Engine & System Stabilizer
   File: a1-studio-engine.js
   Fixes: "0 وانە" on A1 • Stuck "تەواوکراوەکان" filter • Direct A1 Studio UI
   ========================================================================== */

(function (global) {
  'use strict';

  var ENGINE_KEY = 'zanvo_a1_engine_v78';

  function readEngineState() {
    try {
      var raw = global.localStorage.getItem(ENGINE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return Object.assign({
        completed: {},
        quizPassed: {},
        puzzleDone: {},
        activeIndex: 0,
        searchQuery: '',
        filterMode: 'all' // 'all' | 'unlocked' | 'completed'
      }, parsed || {});
    } catch (e) {
      return {
        completed: {},
        quizPassed: {},
        puzzleDone: {},
        activeIndex: 0,
        searchQuery: '',
        filterMode: 'all'
      };
    }
  }

  function writeEngineState(st) {
    try {
      global.localStorage.setItem(ENGINE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speak(text, rate) {
    if (!text || !('speechSynthesis' in global)) return;
    try {
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate || 0.72;
      global.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function getActiveLevel() {
    var activeTab = document.querySelector('#level-selector-grid .level-card[aria-selected="true"], #level-selector-grid .level-card.active');
    if (activeTab && activeTab.getAttribute('data-level')) {
      return activeTab.getAttribute('data-level');
    }
    var core = global.ZanvoCore;
    if (core && core.state && core.state.unified && core.state.unified.activeLevel) {
      return core.state.unified.activeLevel;
    }
    return 'A1';
  }

  function injectEngineCss() {
    if (document.getElementById('zv-a1-engine-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-a1-engine-css';
    s.textContent = [
      '.zv-a1-shell{display:flex;flex-direction:column;gap:10px;}',
      '.zv-a1-stepper{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;}',
      '.zv-a1-step-btn{flex:0 0 auto;padding:7px 11px;border-radius:10px;border:1px solid var(--border-subtle,rgba(148,163,184,0.22));background:var(--bg-input,#080e1a);color:var(--text-muted,#94a3b8);font-family:inherit;font-size:0.78rem;font-weight:700;cursor:pointer;}',
      '.zv-a1-step-btn.active{background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));color:#06101d;border-color:transparent;}',
      '.zv-a1-step-btn.locked{opacity:0.5;}',
      '.zv-a1-step-btn.done{border-color:#34d399;color:#34d399;}',
      '.zv-a1-card{padding:14px;border-radius:16px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-subtle,rgba(148,163,184,0.22));display:flex;flex-direction:column;gap:10px;}',
      '.zv-a1-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:4px;border-radius:12px;background:var(--bg-input,#080e1a);}',
      '.zv-a1-tab{padding:7px 4px;border-radius:9px;border:0;background:transparent;color:var(--text-muted,#94a3b8);font-family:inherit;font-size:0.74rem;font-weight:700;cursor:pointer;}',
      '.zv-a1-tab.active{background:var(--accent-sky,#38bdf8);color:#06101d;}',
      '.zv-a1-topic{padding:11px;border-radius:12px;background:var(--bg-input,#080e1a);border:1px solid var(--border-subtle,rgba(148,163,184,0.16));display:flex;flex-direction:column;gap:6px;}',
      '.zv-a1-ex-list{margin:0;padding-inline-start:18px;font-size:0.84rem;color:var(--text-secondary,#cbd5e1);}',
      '.zv-a1-story{padding:12px;border-radius:12px;background:rgba(56,189,248,0.08);border:1px solid var(--border-strong,rgba(56,189,248,0.4));line-height:1.7;}',
      '.zv-a1-dlg-row{padding:9px 11px;border-radius:10px;background:var(--bg-input,#080e1a);border:1px solid var(--border-subtle,rgba(148,163,184,0.16));}',
      '.zv-a1-nav-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--border-subtle,rgba(148,163,184,0.16));}',
      '@media (max-width:560px){.zv-a1-tabs{grid-template-columns:repeat(3,minmax(0,1fr));}}'
    ].join('');
    document.head.appendChild(s);
  }

  function resetStuckFilterIfNeeded() {
    var filterSel = document.getElementById('filter-lessons-select');
    if (filterSel && filterSel.value === 'completed') {
      var batches = global.ZANVO_A1_BATCHES || [];
      var st = readEngineState();
      var anyDone = batches.some(function (b) { return !!(st.completed && st.completed[b.id]); });
      if (!anyDone) {
        filterSel.value = 'all';
        filterSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  }

  function updateCountBadge(count) {
    var badge = document.getElementById('lessons-count-badge');
    if (badge) badge.textContent = count + ' وانە';
  }

  function isLessonUnlocked(batches, index, st) {
    if (index === 0) return true;
    var prev = batches[index - 1];
    return !!(prev && st.completed && st.completed[prev.id]);
  }

  function renderA1Engine() {
    var level = getActiveLevel();
    var list = document.getElementById('a1-lessons-list');
    if (!list || level !== 'A1') return;

    var batches = (global.ZANVO_A1_BATCHES || []).slice().sort(function (a, b) {
      return (a.order || 999) - (b.order || 999);
    });

    if (!batches.length) return;

    var st = readEngineState();
    var searchInp = document.getElementById('search-lessons-input');
    var filterSel = document.getElementById('filter-lessons-select');
    var q = (searchInp && searchInp.value ? searchInp.value : '').trim().toLowerCase();
    var mode = filterSel && filterSel.value ? filterSel.value : 'all';

    var filtered = batches.map(function (b, idx) {
      return { lesson: b, index: idx, unlocked: isLessonUnlocked(batches, idx, st) };
    }).filter(function (entry) {
      var b = entry.lesson;
      var matchesQ = !q ||
        String(b.title || '').toLowerCase().indexOf(q) !== -1 ||
        String(b.subtitle || '').toLowerCase().indexOf(q) !== -1;
      if (!matchesQ) return false;
      if (mode === 'completed') return !!(st.completed && st.completed[b.id]);
      if (mode === 'unlocked') return entry.unlocked;
      return true;
    });

    updateCountBadge(filtered.length);

    if (!filtered.length) {
      list.innerHTML =
        '<div class="zv-a1-card" style="text-align:center;">' +
          '<strong>هیچ وانەیەکی A1 لەگەڵ ئەم فلتەرە نەگونجا.</strong>' +
          '<button type="button" class="btn-primary-sm" id="zv-a1-reset-filter" style="align-self:center;">نیشاندانی هەموو وانەکانی A1</button>' +
        '</div>';
      var rBtn = document.getElementById('zv-a1-reset-filter');
      if (rBtn) {
        rBtn.onclick = function () {
          if (searchInp) searchInp.value = '';
          if (filterSel) filterSel.value = 'all';
          renderA1Engine();
        };
      }
      return;
    }

    var activeIdx = Math.max(0, Math.min(st.activeIndex || 0, batches.length - 1));
    var currentEntry = filtered.find(function (e) { return e.index === activeIdx; }) || filtered[0];
    var lesson = currentEntry.lesson;
    var unlocked = currentEntry.unlocked;
    var isDone = !!(st.completed && st.completed[lesson.id]);

    var stepperHtml = batches.map(function (b, i) {
      var ok = isLessonUnlocked(batches, i, st);
      var done = !!(st.completed && st.completed[b.id]);
      var cls = 'zv-a1-step-btn' +
        (i === currentEntry.index ? ' active' : '') +
        (!ok ? ' locked' : '') +
        (done ? ' done' : '');
      return '<button type="button" class="' + cls + '" data-step-idx="' + i + '">یەکەی ' + (i + 1) + (done ? ' ✓' : (!ok ? ' 🔒' : '')) + '</button>';
    }).join('');

    var topicsHtml = (lesson.topics || []).map(function (tp) {
      var exItems = (tp.examples || []).map(function (e) {
        return '<li dir="ltr">' + esc(e) + '</li>';
      }).join('');
      return (
        '<div class="zv-a1-topic">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong>' + esc(tp.t) + '</strong>' +
            '<span class="ipa-tag" dir="ltr">' + esc(tp.ipa) + '</span>' +
          '</div>' +
          '<div dir="ltr" style="font-weight:700;color:var(--accent-sky,#38bdf8);">' + esc(tp.en) + '</div>' +
          '<div style="color:#34d399;font-size:0.86rem;font-weight:700;">' + esc(tp.ku) + '</div>' +
          '<div dir="ltr" style="font-size:0.84rem;">Ex: ' + esc(tp.ex) + '</div>' +
          '<div style="font-size:0.82rem;"><strong>یاسا:</strong> ' + esc(tp.rule) + '</div>' +
          (exItems ? '<ul class="zv-a1-ex-list">' + exItems + '</ul>' : '') +
          '<div class="lesson-mistake"><strong>هەڵەی باو:</strong> ' + esc(tp.mistake) + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="btn-ghost-sm zv-a1-speak" data-text="' + esc(tp.en + '. ' + tp.ex) + '" data-rate="0.68">🐢 هێواش</button>' +
            '<button type="button" class="btn-secondary-sm zv-a1-speak" data-text="' + esc(tp.ex) + '" data-rate="0.96">🔊 ئاسایی</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var storyHtml = lesson.story
      ? '<div class="zv-a1-story">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">' +
            '<strong>📖 چیرۆک: ' + esc(lesson.story.title) + '</strong>' +
            '<button type="button" class="btn-primary-sm zv-a1-speak" data-text="' + esc(lesson.story.en) + '" data-rate="0.76">🔊 خوێندنەوەی چیرۆک</button>' +
          '</div>' +
          '<p dir="ltr" style="margin:0 0 8px;">' + esc(lesson.story.en) + '</p>' +
          '<p style="margin:0;color:#34d399;font-size:0.88rem;">' + esc(lesson.story.ku) + '</p>' +
        '</div>'
      : '<div class="zv-a1-topic">چیرۆکی ئەم یەکەیە لە بەشی ڕێزمان و دیالۆگدا جێگیر کراوە.</div>';

    var dialogueHtml = (lesson.dialogue && lesson.dialogue.length)
      ? lesson.dialogue.map(function (d) {
          return (
            '<div class="zv-a1-dlg-row">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;">' +
                '<strong dir="ltr">' + esc(d.s) + ': ' + esc(d.en) + '</strong>' +
                '<button type="button" class="btn-ghost-sm zv-a1-speak" data-text="' + esc(d.en) + '" data-rate="0.75">🔊</button>' +
              '</div>' +
              '<div style="font-size:0.84rem;color:var(--text-muted,#94a3b8);margin-top:4px;">' + esc(d.ku) + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="zv-a1-topic">دیالۆگی ئەم یەکەیە لە ناو نموونەکانی ڕێزماندایە.</div>';

    var drillsHtml = (lesson.drills || []).map(function (dr) {
      return (
        '<div class="zv-a1-topic" style="flex-direction:row;align-items:center;justify-content:space-between;">' +
          '<div><strong dir="ltr">' + esc(dr.spell) + '</strong> <span style="color:#34d399;margin-inline-start:8px;">' + esc(dr.meaning) + '</span></div>' +
          '<button type="button" class="btn-ghost-sm zv-a1-speak" data-text="' + esc(dr.slow) + '" data-rate="0.62">🐢 هجێ</button>' +
        '</div>'
      );
    }).join('');

    var puzzlesHtml = (lesson.puzzles || []).map(function (pz, pi) {
      var pid = lesson.id + ':pz:' + pi;
      var donePz = !!(st.puzzleDone && st.puzzleDone[pid]);
      if (pz.type === 'audio-match') {
        var opts = (pz.options || []).map(function (o) {
          return '<button type="button" class="btn-secondary-sm zv-a1-pz-opt" data-pid="' + esc(pid) + '" data-ans="' + esc(pz.answer) + '" data-val="' + esc(o) + '">' + esc(o) + '</button>';
        }).join('');
        return (
          '<div class="zv-a1-topic">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<strong>' + esc(pz.prompt) + '</strong>' +
              '<button type="button" class="btn-primary-sm zv-a1-speak" data-text="' + esc(pz.speak || pz.answer) + '" data-rate="0.65">🔊 گوێ بگرە</button>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">' + opts + '</div>' +
            '<div class="zv-a1-pz-fb" style="font-size:0.84rem;color:#34d399;">' + (donePz ? '✓ شیکار کراوە' : '') + '</div>' +
          '</div>'
        );
      }
      var tiles = Array.isArray(pz.tiles) ? '<div dir="ltr" style="font-size:0.82rem;color:#38bdf8;">پیتەکان: ' + esc(pz.tiles.join(' • ')) + '</div>' : '';
      return (
        '<div class="zv-a1-topic">' +
          '<strong>' + esc(pz.prompt) + '</strong>' +
          tiles +
          (pz.hint ? '<div style="font-size:0.8rem;color:var(--text-muted);">یارمەتی: ' + esc(pz.hint) + '</div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input type="text" dir="ltr" class="search-input zv-a1-pz-inp" placeholder="وەڵام بنووسە..." style="flex:1;min-width:140px;">' +
            '<button type="button" class="btn-accent-sm zv-a1-pz-chk" data-pid="' + esc(pid) + '" data-ans="' + esc(pz.answer) + '">پشکنین</button>' +
          '</div>' +
          '<div class="zv-a1-pz-fb" style="font-size:0.84rem;color:#34d399;">' + (donePz ? '✓ شیکار کراوە' : '') + '</div>' +
        '</div>'
      );
    }).join('');

    var q = lesson.quiz;
    var quizHtml = q
      ? '<div class="zv-a1-topic">' +
          '<strong>' + esc(q.q) + '</strong>' +
          '<div style="display:grid;gap:6px;margin-top:6px;">' +
          (q.opts || []).map(function (opt, oi) {
            return '<button type="button" class="btn-secondary-sm zv-a1-q-opt" data-lid="' + esc(lesson.id) + '" data-oi="' + oi + '" data-ans="' + q.ans + '" style="justify-content:flex-start;">' + esc(opt) + '</button>';
          }).join('') +
          '</div>' +
          '<div id="zv-a1-q-fb" style="margin-top:6px;font-size:0.86rem;font-weight:700;color:#34d399;">' +
            (st.quizPassed && st.quizPassed[lesson.id] ? '✓ تاقیکردنەوەی ئەم یەکەیە سەرکەوتوو بوو.' : '') +
          '</div>' +
        '</div>'
      : '';

    list.innerHTML =
      '<div class="zv-a1-shell">' +
        '<div class="zv-a1-stepper">' + stepperHtml + '</div>' +
        '<div class="zv-a1-card">' +
          '<div>' +
            '<h3 style="margin:0 0 3px;">' + esc(lesson.title) + '</h3>' +
            '<div style="font-size:0.82rem;color:var(--text-muted,#94a3b8);">' + esc(lesson.subtitle) + ' • ' + (lesson.minutes || 15) + ' خولەک</div>' +
          '</div>' +
          (!unlocked
            ? '<div class="lesson-mistake">🔒 ئەم یەکەیە قوفڵە — سەرەتا یەکەی پێشوو تەواو بکە.</div>'
            : '') +
          '<div class="zv-a1-tabs">' +
            '<button type="button" class="zv-a1-tab active" data-p="grammar">ڕێزمان</button>' +
            '<button type="button" class="zv-a1-tab" data-p="story">چیرۆک</button>' +
            '<button type="button" class="zv-a1-tab" data-p="dialogue">دیالۆگ</button>' +
            '<button type="button" class="zv-a1-tab" data-p="puzzles">پەزڵ و هجێ</button>' +
            '<button type="button" class="zv-a1-tab" data-p="quiz">تاقیکردنەوە</button>' +
          '</div>' +
          '<div class="zv-a1-pane" data-p="grammar" style="display:grid;gap:8px;">' + topicsHtml + '</div>' +
          '<div class="zv-a1-pane" data-p="story" hidden>' + storyHtml + '</div>' +
          '<div class="zv-a1-pane" data-p="dialogue" hidden style="display:none;gap:6px;flex-direction:column;">' + dialogueHtml + '</div>' +
          '<div class="zv-a1-pane" data-p="puzzles" hidden style="display:none;gap:8px;flex-direction:column;">' + drillsHtml + puzzlesHtml + '</div>' +
          '<div class="zv-a1-pane" data-p="quiz" hidden>' + quizHtml + '</div>' +
          '<div class="zv-a1-nav-foot">' +
            '<button type="button" class="btn-secondary-sm" id="zv-a1-prev"' + (currentEntry.index <= 0 ? ' disabled' : '') + '>◀ یەکەی پێشوو</button>' +
            '<button type="button" class="btn-primary-sm" id="zv-a1-complete"' + (!unlocked ? ' disabled' : '') + '>' + (isDone ? '✓ تەواوکراو (دواتر ▶)' : 'تەواوکردنی یەکە (+30 XP)') + '</button>' +
            '<button type="button" class="btn-secondary-sm" id="zv-a1-next"' + (currentEntry.index >= batches.length - 1 ? ' disabled' : '') + '>یەکەی دواتر ▶</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Stepper clicks
    list.querySelectorAll('.zv-a1-step-btn').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-step-idx'));
        if (!isLessonUnlocked(batches, idx, st)) {
          if (global.ZanvoCore && global.ZanvoCore.showToast) {
            global.ZanvoCore.showToast('سەرەتا یەکەی پێشوو تەواو بکە تا ئەم یەکەیە بکرێتەوە.');
          }
          return;
        }
        st.activeIndex = idx;
        writeEngineState(st);
        renderA1Engine();
      };
    });

    // Sub-tabs
    list.querySelectorAll('.zv-a1-tab').forEach(function (tab) {
      tab.onclick = function () {
        var pName = tab.getAttribute('data-p');
        list.querySelectorAll('.zv-a1-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
        list.querySelectorAll('.zv-a1-pane').forEach(function (pane) {
          var match = pane.getAttribute('data-p') === pName;
          pane.hidden = !match;
          pane.style.display = match ? (pName === 'dialogue' || pName === 'puzzles' ? 'flex' : 'grid') : 'none';
        });
      };
    });

    // Audio
    list.querySelectorAll('.zv-a1-speak').forEach(function (btn) {
      btn.onclick = function () {
        speak(btn.getAttribute('data-text') || '', Number(btn.getAttribute('data-rate') || 0.72));
      };
    });

    // Puzzles
    function rewardPuzzle(pid, fbEl) {
      if (!st.puzzleDone[pid]) {
        st.puzzleDone[pid] = Date.now();
        writeEngineState(st);
        if (global.ZanvoCore && global.ZanvoCore.addXp) global.ZanvoCore.addXp(15, 'a1-pz:' + pid);
      }
      if (fbEl) fbEl.textContent = '✓ زۆر باشە! وەڵامەکەت دروستە (+15 XP).';
    }

    list.querySelectorAll('.zv-a1-pz-opt').forEach(function (opt) {
      opt.onclick = function () {
        var pid = opt.getAttribute('data-pid');
        var ans = opt.getAttribute('data-ans');
        var val = opt.getAttribute('data-val');
        var fb = opt.parentNode.parentNode.querySelector('.zv-a1-pz-fb');
        if (val === ans) rewardPuzzle(pid, fb);
        else if (fb) fb.textContent = 'هەڵە بوو — دووبارە گوێ بگرە.';
      };
    });

    list.querySelectorAll('.zv-a1-pz-chk').forEach(function (chk) {
      chk.onclick = function () {
        var pid = chk.getAttribute('data-pid');
        var ans = (chk.getAttribute('data-ans') || '').trim().toLowerCase();
        var box = chk.parentNode.parentNode;
        var inp = box.querySelector('.zv-a1-pz-inp');
        var fb = box.querySelector('.zv-a1-pz-fb');
        var val = (inp ? inp.value : '').trim().toLowerCase();
        if (val && val === ans) rewardPuzzle(pid, fb);
        else if (fb) fb.textContent = 'هێشتا دروست نییە — یارمەتییەکە بپشکنە.';
      };
    });

    // Quiz
    list.querySelectorAll('.zv-a1-q-opt').forEach(function (opt) {
      opt.onclick = function () {
        var oi = Number(opt.getAttribute('data-oi'));
        var ans = Number(opt.getAttribute('data-ans'));
        var fb = document.getElementById('zv-a1-q-fb');
        if (oi === ans) {
          st.quizPassed[lesson.id] = true;
          writeEngineState(st);
          if (fb) fb.textContent = '✓ نایابە! وەڵامی تاقیکردنەوەکە دروست بوو.';
          if (global.ZanvoCore && global.ZanvoCore.addXp) global.ZanvoCore.addXp(20, 'a1-quiz:' + lesson.id);
        } else if (fb) {
          fb.textContent = 'وەڵامەکە هەڵە بوو — هەوڵ بدەرەوە.';
        }
      };
    });

    // Navigation & Complete
    var prevBtn = document.getElementById('zv-a1-prev');
    var nextBtn = document.getElementById('zv-a1-next');
    var compBtn = document.getElementById('zv-a1-complete');

    if (prevBtn) prevBtn.onclick = function () {
      st.activeIndex = Math.max(0, currentEntry.index - 1);
      writeEngineState(st);
      renderA1Engine();
    };

    if (nextBtn) nextBtn.onclick = function () {
      var target = Math.min(batches.length - 1, currentEntry.index + 1);
      if (!isLessonUnlocked(batches, target, st)) return;
      st.activeIndex = target;
      writeEngineState(st);
      renderA1Engine();
    };

    if (compBtn) compBtn.onclick = function () {
      if (!unlocked) return;
      if (!st.completed[lesson.id]) {
        st.completed[lesson.id] = Date.now();
        if (global.ZanvoCore && global.ZanvoCore.addXp) global.ZanvoCore.addXp(30, 'a1-done:' + lesson.id);
      }
      if (currentEntry.index < batches.length - 1) {
        st.activeIndex = currentEntry.index + 1;
      }
      writeEngineState(st);
      renderA1Engine();
    };
  }

  function bindGlobalTriggers() {
    var grid = document.getElementById('level-selector-grid');
    if (grid) {
      grid.addEventListener('click', function () {
        setTimeout(function () {
          resetStuckFilterIfNeeded();
          renderA1Engine();
        }, 120);
      });
    }
    var searchInp = document.getElementById('search-lessons-input');
    var filterSel = document.getElementById('filter-lessons-select');
    if (searchInp) searchInp.addEventListener('input', renderA1Engine);
    if (filterSel) filterSel.addEventListener('change', renderA1Engine);
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectEngineCss();
    bindGlobalTriggers();
    setTimeout(function () {
      resetStuckFilterIfNeeded();
      renderA1Engine();
    }, 450);
  });
})(window);
