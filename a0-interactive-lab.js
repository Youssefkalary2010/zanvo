/* ==========================================================================
   Zanvo Pro — A0 Interactive Lab: Puzzles, Drills & Slow Audio (Part 9)
   Renders puzzles/drills from ZANVO_A0_BATCHES + XP/SRS integration
   ========================================================================== */

(function (global) {
  'use strict';

  var LAB_STORAGE_KEY = 'zanvo_a0_lab_v70';

  function readLabState() {
    try {
      var raw = global.localStorage.getItem(LAB_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : { solved: {} };
    } catch (e) {
      return { solved: {} };
    }
  }

  function writeLabState(st) {
    try {
      global.localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speakSlow(text, rate) {
    var core = global.ZanvoCore;
    if (!text) return;
    if (core && core.state && core.state.unified && core.state.unified.settings && !core.state.unified.settings.ttsEnabled) {
      if (core.showToast) core.showToast('دەنگ لە ڕێکخستنەکاندا کوژاوەتەوە');
      return;
    }
    if (!('speechSynthesis' in global)) return;
    try {
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate || 0.65;
      global.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function findBatchById(lessonId) {
    var batches = global.ZANVO_A0_BATCHES || [];
    for (var i = 0; i < batches.length; i++) {
      if (batches[i] && batches[i].id === lessonId) return batches[i];
    }
    return null;
  }

  function buildDrillsHtml(lessonId, drills, rate) {
    if (!Array.isArray(drills) || !drills.length) return '';
    var items = drills.map(function (d, idx) {
      var key = lessonId + ':drill:' + idx;
      return (
        '<div class="zv-drill-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.16);">' +
          '<div>' +
            '<strong dir="ltr">' + esc(d.spell) + '</strong>' +
            '<span style="margin-inline-start:8px;color:#34d399;font-size:0.86rem;">' + esc(d.meaning) + '</span>' +
          '</div>' +
          '<button type="button" class="btn-ghost-sm zv-slow-drill-btn" data-key="' + esc(key) + '" data-word="' + esc(d.slow || '') + '" data-rate="' + esc(rate) + '">🐢 هێواش</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="zv-drills-box" style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.18);">' +
        '<div style="font-weight:700;margin-bottom:8px;">مەشقی هجێکردن و دەنگی هێواش</div>' +
        '<div style="display:grid;gap:6px;">' + items + '</div>' +
      '</div>'
    );
  }

  function buildPuzzlesHtml(lessonId, puzzles, labState, rate) {
    if (!Array.isArray(puzzles) || !puzzles.length) return '';
    var blocks = puzzles.map(function (p, idx) {
      var pid = lessonId + ':puz:' + idx;
      var solved = !!(labState.solved && labState.solved[pid]);

      if (p.type === 'audio-match') {
        var opts = (p.options || []).map(function (opt) {
          return (
            '<button type="button" class="btn-secondary-sm zv-puz-audio-opt" ' +
              'data-pid="' + esc(pid) + '" ' +
              'data-picked="' + esc(opt) + '" ' +
              'data-ans="' + esc(p.answer || '') + '">' +
              esc(opt) +
            '</button>'
          );
        }).join('');
        return (
          '<div class="zv-puz-item" data-pid="' + esc(pid) + '" style="padding:10px;border-radius:12px;background:rgba(9,15,29,0.7);border:1px solid rgba(56,189,248,0.22);">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<strong>' + esc(p.prompt) + '</strong>' +
              '<button type="button" class="btn-primary-sm zv-puz-play" data-speak="' + esc(p.speak || '') + '" data-rate="' + esc(rate) + '">🔊 گوێ بگرە</button>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">' + opts + '</div>' +
            '<div class="zv-puz-fb" style="margin-top:6px;font-size:0.85rem;color:#34d399;">' + (solved ? '✓ شیکار کراوە' : '') + '</div>' +
          '</div>'
        );
      }

      var tilesHint = Array.isArray(p.tiles) && p.tiles.length
        ? '<div dir="ltr" style="margin-top:6px;font-size:0.84rem;color:#38bdf8;">پیتەکان: ' + esc(p.tiles.join(' • ')) + '</div>'
        : '';

      return (
        '<div class="zv-puz-item" data-pid="' + esc(pid) + '" style="padding:10px;border-radius:12px;background:rgba(9,15,29,0.7);border:1px solid rgba(129,140,248,0.26);">' +
          '<strong>' + esc(p.prompt) + '</strong>' +
          tilesHint +
          (p.hint ? '<div style="font-size:0.8rem;color:#94a3b8;margin-top:4px;">یارمەتی: ' + esc(p.hint) + '</div>' : '') +
          '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">' +
            '<input type="text" class="search-input zv-puz-input" dir="ltr" placeholder="وەڵام بنووسە..." style="flex:1;min-width:150px;">' +
            '<button type="button" class="btn-accent-sm zv-puz-check" data-pid="' + esc(pid) + '" data-ans="' + esc(p.answer || '') + '">پشکنین</button>' +
          '</div>' +
          '<div class="zv-puz-fb" style="margin-top:6px;font-size:0.85rem;color:#34d399;">' + (solved ? '✓ شیکار کراوە' : '') + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="zv-puzzles-box" style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.18);">' +
        '<div style="font-weight:700;margin-bottom:8px;">پەزڵ و یارییەکانی وانە</div>' +
        '<div style="display:grid;gap:8px;">' + blocks + '</div>' +
      '</div>'
    );
  }

  function injectInteractiveLab() {
    var core = global.ZanvoCore;
    var list = document.getElementById('a1-lessons-list');
    if (!core || !list || core.state.unified.activeLevel !== 'A0') return;

    var labState = readLabState();
    var cards = list.querySelectorAll('.lesson-card');

    cards.forEach(function (card) {
      if (card.getAttribute('data-lab-mounted') === '1') return;
      var lid = card.getAttribute('data-lesson-id');
      var batch = findBatchById(lid);
      if (!batch) return;

      var rate = (batch.audioProfile && batch.audioProfile.slowRate) || batch.audioRate || 0.65;
      var drillsHtml = buildDrillsHtml(lid, batch.drills, rate);
      var puzzlesHtml = buildPuzzlesHtml(lid, batch.puzzles, labState, rate);

      if (drillsHtml || puzzlesHtml) {
        var host = document.createElement('div');
        host.className = 'zv-a0-lab-host';
        host.innerHTML = drillsHtml + puzzlesHtml;
        card.appendChild(host);
      }
      card.setAttribute('data-lab-mounted', '1');
    });
  }

  function awardPuzzleOnce(pid, label) {
    var core = global.ZanvoCore;
    var st = readLabState();
    if (!st.solved[pid]) {
      st.solved[pid] = Date.now();
      writeLabState(st);
      if (core) {
        core.addXp(15, 'a0-puzzle:' + pid);
        core.showToast((label || 'پەزڵەکە شیکار کرا') + ' (+15 XP)');
      }
    } else if (core && core.showToast) {
      core.showToast('دروستە! پێشتر ئەم پەزڵەت تۆمار کردبوو.');
    }
  }

  function bindLabEvents() {
    var list = document.getElementById('a1-lessons-list');
    if (!list) return;

    list.addEventListener('click', function (ev) {
      var slowBtn = ev.target.closest('.zv-slow-drill-btn');
      if (slowBtn) {
        speakSlow(slowBtn.getAttribute('data-word') || '', Number(slowBtn.getAttribute('data-rate') || 0.65));
        return;
      }

      var playBtn = ev.target.closest('.zv-puz-play');
      if (playBtn) {
        speakSlow(playBtn.getAttribute('data-speak') || '', Number(playBtn.getAttribute('data-rate') || 0.65));
        return;
      }

      var audioOpt = ev.target.closest('.zv-puz-audio-opt');
      if (audioOpt) {
        var picked = (audioOpt.getAttribute('data-picked') || '').trim().toLowerCase();
        var ans = (audioOpt.getAttribute('data-ans') || '').trim().toLowerCase();
        var pid = audioOpt.getAttribute('data-pid');
        var item = audioOpt.closest('.zv-puz-item');
        var fb = item ? item.querySelector('.zv-puz-fb') : null;
        if (picked === ans) {
          if (fb) fb.textContent = '✓ نایابە! گوێگرتنەکەت دروست بوو (+15 XP).';
          awardPuzzleOnce(pid, 'یاریی دەنگ دروستە');
        } else if (fb) {
          fb.textContent = 'هەڵە بوو — دووبارە گوێ بگرە.';
        }
        return;
      }

      var checkBtn = ev.target.closest('.zv-puz-check');
      if (checkBtn) {
        var itemBox = checkBtn.closest('.zv-puz-item');
        var input = itemBox ? itemBox.querySelector('.zv-puz-input') : null;
        var fbBox = itemBox ? itemBox.querySelector('.zv-puz-fb') : null;
        var expected = (checkBtn.getAttribute('data-ans') || '').trim().toLowerCase();
        var actual = (input ? input.value : '').trim().toLowerCase();
        var puzId = checkBtn.getAttribute('data-pid');
        if (actual && actual === expected) {
          if (fbBox) fbBox.textContent = '✓ زۆر باشە! وەڵامەکەت دروستە (+15 XP).';
          awardPuzzleOnce(puzId, 'پەزڵەکە دروست شیکار کرا');
        } else if (fbBox) {
          fbBox.textContent = 'هێشتا دروست نییە — پیتەکان یان یارمەتییەکە بپشکنە.';
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindLabEvents();
    setTimeout(injectInteractiveLab, 180);
    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () {
        setTimeout(injectInteractiveLab, 90);
      });
    }
  });
})(window);
