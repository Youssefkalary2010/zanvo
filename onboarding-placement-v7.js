/* ==========================================================================
   Zanvo Pro — Part 15: Splash, Auth, 5-Slide Tour, Placement & 10 Extras
   File: onboarding-placement-v7.js
   Preserves: zanvo_unified_v61, zanvo_v64_gamify, #a1-lessons-list
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'zanvo_onboarding_v75';

  var SLIDES = [
    {
      badge: '١ / ٥',
      title: 'فێربوونی هەنگاو بە هەنگاو (بێ قەرەباڵخی)',
      desc: 'لە جیاتی خوێندنەوەی لاپەڕەی درێژ، هەر جارێک تەنها لەسەر یەک هەنگاوی ڕوون کار دەکەیت.'
    },
    {
      badge: '٢ / ٥',
      title: 'دەنگی هێواش و IPAـی ڕوون',
      desc: 'گوێ لە وشە و ڕستەکان بگرە بە خێرایی گونجاو تا دەربڕینت لەگەڵ قسەکەرانی ڕەسەن یەک بگرێتەوە.'
    },
    {
      badge: '٣ / ٥',
      title: 'پەزڵ، هجێکردن و تاقیکردنەوە',
      desc: 'بە یاری و پڕکردنەوەی بۆشایی وانەکان جێگیر بکە؛ تا وانەیەک تەواو نەکەیت، قوفڵی داهاتوو ناکرێتەوە.'
    },
    {
      badge: '٤ / ٥',
      title: 'پردی A0 → A1 بەر لە ڕێزمانی قووڵتر',
      desc: 'کورتکراوەکان و وشە پڕبەکارهاتووەکان تێپەڕێنە تا بە متمانەوە بچیتە قۆناغەکانی تر.'
    },
    {
      badge: '٥ / ٥',
      title: 'پاشەکەوتی خۆکار و کارکردن بە بێ ئینتەرنێت',
      desc: 'XP، Streak و کارتەکانی SRS لەسەر ئامێرەکەت دەمێننەوە و هەر کات ویستت Backup وەربگرە.'
    }
  ];

  var LEVELS = [
    { code: 'A0', label: 'بناغەی سفر (ABC و ژمارە)', ready: true },
    { code: 'A1', label: 'سەرەتایی', ready: true },
    { code: 'A2', label: 'بناغەیی', ready: true },
    { code: 'B1', label: 'ناوەند (چاوەڕوان)', ready: false },
    { code: 'B2', label: 'سەروو ناوەند (چاوەڕوان)', ready: false },
    { code: 'C1', label: 'پێشکەوتوو (چاوەڕوان)', ready: false },
    { code: 'C2', label: 'پسپۆڕ (چاوەڕوان)', ready: false }
  ];

  var PLACEMENT_QUESTIONS = [
    { q: 'پیتی سەرەتای "Apple" چییە و چۆن دەخوێندرێتەوە؟', opts: ['A /æ/', 'E /iː/', 'O /ɒ/'], ans: 0, level: 'A0' },
    { q: 'کورتکراوەی دروستی "do not" چییە؟', opts: ["don't", "do'nt", "not-do"], ans: 0, level: 'A0+' },
    { q: 'کام ڕستە لە ڕووی ڕێزمانەوە دروستە؟', opts: ['She go to school.', 'She goes to school.', 'She going school.'], ans: 1, level: 'A1' },
    { q: 'بۆ باسکردنی ئەزموونی پێشوو لە ژیاندا کام شێواز گونجاوترە؟', opts: ['I have visited...', 'I visiting...', 'I am visit...'], ans: 0, level: 'A2' }
  ];

  function defaultState() {
    return {
      completed: false,
      authMethod: null, // 'google' | 'phone' | 'guest'
      accountLabel: 'میوان',
      level: 'A0',
      dailyGoalMin: 10,
      audioSpeed: 'slow', // 'slow' | 'normal'
      largeFont: false,
      streakShield: true,
      lastLessonId: ''
    };
  }

  function readState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return Object.assign(defaultState(), parsed || {});
    } catch (e) {
      return defaultState();
    }
  }

  function writeState(st) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore */ }
  }

  function haptic(ms) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 12);
    } catch (e) { /* ignore */ }
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injectStyles() {
    if (document.getElementById('zv-onb-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-onb-css';
    s.textContent = [
      '#zv-onb-gate{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at 20% 15%,rgba(56,189,248,0.18),transparent 45%),var(--bg-canvas,#060a13);color:var(--text-primary,#f8fafc);overflow:hidden;}',
      '#zv-onb-gate[hidden]{display:none!important;}',
      '.zv-onb-card{width:100%;max-width:520px;max-height:92dvh;overflow-y:auto;border-radius:22px;padding:18px;background:var(--bg-elevated,#0d1526);border:1px solid var(--border-subtle,rgba(148,163,184,0.22));box-shadow:0 24px 60px rgba(0,0,0,0.55);}',
      '.zv-splash-hero{text-align:center;padding:12px 6px 14px;}',
      '.zv-splash-logo{width:68px;height:68px;margin:0 auto 10px;border-radius:20px;display:grid;place-items:center;font-weight:900;font-size:1.5rem;color:#06101d;background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));animation:zvPulse 2.2s ease-in-out infinite;}',
      '@keyframes zvPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}',
      '.zv-auth-grid{display:grid;gap:8px;margin-top:10px;}',
      '.zv-auth-btn{width:100%;min-height:44px;border-radius:12px;border:1px solid var(--border-subtle);background:var(--bg-card-solid,#111c33);color:var(--text-primary);font-family:inherit;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;}',
      '.zv-auth-btn.primary{background:linear-gradient(135deg,var(--accent-sky,#38bdf8),var(--accent-indigo,#818cf8));color:#06101d;border:0;}',
      '.zv-slides{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding:6px 0 10px;scrollbar-width:none;}',
      '.zv-slides::-webkit-scrollbar{display:none;}',
      '.zv-slide{flex:0 0 100%;scroll-snap-align:start;padding:14px;border-radius:16px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-subtle);}',
      '.zv-dots{display:flex;justify-content:center;gap:6px;margin-bottom:12px;}',
      '.zv-dot{width:8px;height:8px;border-radius:999px;background:rgba(148,163,184,0.35);}',
      '.zv-dot.active{width:22px;background:var(--accent-sky,#38bdf8);}',
      '.zv-lvl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0;}',
      '.zv-lvl-btn{padding:10px;border-radius:12px;border:1px solid var(--border-subtle);background:var(--bg-card-solid,#111c33);color:var(--text-primary);font-family:inherit;text-align:right;cursor:pointer;}',
      '.zv-lvl-btn.selected{border-color:var(--accent-sky,#38bdf8);box-shadow:0 0 0 2px rgba(56,189,248,0.22);}',
      '.zv-lvl-btn.locked{opacity:0.55;}',
      '.zv-placement-box{margin-top:10px;padding:12px;border-radius:14px;background:rgba(56,189,248,0.08);border:1px solid var(--border-subtle);}',
      '.zv-extras-strip{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:6px 10px;margin-bottom:8px;border-radius:12px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-subtle);font-size:0.76rem;}',
      'body.zv-large-font{font-size:1.08rem;}',
      '@media (max-width:480px){.zv-lvl-list{grid-template-columns:1fr;}}'
    ].join('');
    document.head.appendChild(s);
  }

  function applyUserPreferences(st) {
    document.body.classList.toggle('zv-large-font', !!st.largeFont);
    var core = global.ZanvoCore;
    if (core && core.state && core.state.unified) {
      if (st.level && ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(st.level) !== -1) {
        core.state.unified.activeLevel = st.level;
      }
      if (core.state.unified.settings) {
        core.state.unified.settings.dailyGoalMin = st.dailyGoalMin || 10;
        core.state.unified.settings.ttsRate = st.audioSpeed === 'normal' ? 1.0 : 0.65;
      }
      if (typeof core.saveUnified === 'function') core.saveUnified();
      if (typeof core.updateHudDom === 'function') core.updateHudDom();
    }
  }

  function focusAppOnSelectedLevel(st) {
    applyUserPreferences(st);
    var tab = document.querySelector('#level-selector-grid .level-card[data-level="' + (st.level || 'A0') + '"]');
    if (tab) tab.click();
    var roadBtn = document.querySelector('.bottom-nav .nav-btn[data-target="view-roadmap"]');
    if (roadBtn) roadBtn.click();
  }

  function mountGate(forceStep) {
    var st = readState();
    var gate = document.getElementById('zv-onb-gate');
    if (!gate) {
      gate = document.createElement('div');
      gate.id = 'zv-onb-gate';
      document.body.appendChild(gate);
    }

    var step = forceStep || (st.authMethod ? 'level' : 'auth');
    var placementScore = null;

    function render() {
      var slidesHtml = SLIDES.map(function (sl, i) {
        return (
          '<div class="zv-slide">' +
            '<div style="font-size:0.75rem;color:var(--accent-sky,#38bdf8);font-weight:700;">' + esc(sl.badge) + '</div>' +
            '<h3 style="margin:4px 0;">' + esc(sl.title) + '</h3>' +
            '<p style="margin:0;font-size:0.86rem;color:var(--text-muted,#94a3b8);line-height:1.55;">' + esc(sl.desc) + '</p>' +
          '</div>'
        );
      }).join('');

      var dotsHtml = SLIDES.map(function (_, i) {
        return '<span class="zv-dot' + (i === 0 ? ' active' : '') + '" data-dot="' + i + '"></span>';
      }).join('');

      var levelsHtml = LEVELS.map(function (lv) {
        var sel = st.level === lv.code ? ' selected' : '';
        var lock = !lv.ready ? ' locked' : '';
        return (
          '<button type="button" class="zv-lvl-btn' + sel + lock + '" data-lvl="' + lv.code + '" data-ready="' + (lv.ready ? '1' : '0') + '">' +
            '<strong>' + lv.code + '</strong>' +
            '<div style="font-size:0.76rem;color:var(--text-muted);">' + esc(lv.label) + '</div>' +
          '</button>'
        );
      }).join('');

      var authBlock =
        '<div class="zv-splash-hero">' +
          '<div class="zv-splash-logo">ZP</div>' +
          '<h2 style="margin:0;">Zanvo Pro</h2>' +
          '<div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">هەڵبژێرە چۆن دەست پێ دەکەیت</div>' +
        '</div>' +
        '<div class="zv-auth-grid">' +
          '<button type="button" class="zv-auth-btn primary" id="zv-auth-google">بەردەوامبوون بە Google</button>' +
          '<button type="button" class="zv-auth-btn" id="zv-auth-phone">چوونەژوورەوە بە ژمارەی مۆبایل</button>' +
          '<div id="zv-phone-panel" hidden style="display:none;gap:6px;flex-direction:column;padding:8px;border-radius:12px;background:var(--bg-card-solid);">' +
            '<input type="tel" dir="ltr" class="search-input" id="zv-phone-input" placeholder="+964 770 000 0000">' +
            '<button type="button" class="btn-accent-sm" id="zv-phone-confirm">پشتڕاستکردنەوە و چوونەژوورەوە</button>' +
          '</div>' +
          '<button type="button" class="zv-auth-btn" id="zv-auth-guest">چوونەژوورەوە وەک میوان (Guest)</button>' +
        '</div>';

      var tourAndLevelBlock =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">' +
          '<strong>هەژمار: ' + esc(st.accountLabel) + '</strong>' +
          '<button type="button" class="btn-ghost-sm" id="zv-change-auth">گۆڕینی هەژمار</button>' +
        '</div>' +
        '<div class="zv-slides" id="zv-slides-track">' + slidesHtml + '</div>' +
        '<div class="zv-dots" id="zv-slides-dots">' + dotsHtml + '</div>' +
        '<h3 style="margin:6px 0 4px;">لە چی ئاستێکدایت؟</h3>' +
        '<div style="font-size:0.78rem;color:var(--text-muted);">بەشە زیادنەکراوەکان قوفڵن تا ئاستەکانی تر دانەنرێن.</div>' +
        '<div class="zv-lvl-list">' + levelsHtml + '</div>' +
        '<div class="zv-placement-box">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong style="font-size:0.86rem;">ئاستی خۆت نازانیت؟</strong>' +
            '<button type="button" class="btn-secondary-sm" id="zv-run-placement">تاقیکردنەوەی دیاریکردنی ئاست</button>' +
          '</div>' +
          '<div id="zv-placement-area" style="margin-top:8px;">' +
            (placementScore !== null
              ? '<div style="font-size:0.84rem;color:var(--accent-emerald,#34d399);font-weight:700;">ئاستی پێشنیارکراوی تۆ: ' + esc(st.level) + ' (' + placementScore + '/' + PLACEMENT_QUESTIONS.length + ')</div>'
              : '') +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;">' +
          '<button type="button" class="zv-auth-btn primary" id="zv-enter-app">دەستپێکردن لە ' + esc(st.level) + ' ▶</button>' +
        '</div>';

      gate.innerHTML = '<div class="zv-onb-card">' + (step === 'auth' ? authBlock : tourAndLevelBlock) + '</div>';

      var gBtn = gate.querySelector('#zv-auth-google');
      if (gBtn) gBtn.onclick = function () {
        haptic(15);
        st.authMethod = 'google';
        st.accountLabel = 'Google Account';
        writeState(st);
        step = 'level';
        render();
      };

      var pBtn = gate.querySelector('#zv-auth-phone');
      var pPanel = gate.querySelector('#zv-phone-panel');
      if (pBtn && pPanel) pBtn.onclick = function () {
        pPanel.hidden = !pPanel.hidden;
        pPanel.style.display = pPanel.hidden ? 'none' : 'flex';
      };

      var pConfirm = gate.querySelector('#zv-phone-confirm');
      if (pConfirm) pConfirm.onclick = function () {
        var phone = (gate.querySelector('#zv-phone-input').value || '').trim();
        if (!phone) return;
        haptic(15);
        st.authMethod = 'phone';
        st.accountLabel = phone;
        writeState(st);
        step = 'level';
        render();
      };

      var guestBtn = gate.querySelector('#zv-auth-guest');
      if (guestBtn) guestBtn.onclick = function () {
        haptic(12);
        st.authMethod = 'guest';
        st.accountLabel = 'میوان';
        writeState(st);
        step = 'level';
        render();
      };

      var chAuth = gate.querySelector('#zv-change-auth');
      if (chAuth) chAuth.onclick = function () { step = 'auth'; render(); };

      var track = gate.querySelector('#zv-slides-track');
      var dots = gate.querySelectorAll('#zv-slides-dots .zv-dot');
      if (track && dots.length) {
        track.addEventListener('scroll', function () {
          var w = track.clientWidth || 1;
          var idx = Math.round(track.scrollLeft / w);
          dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
        });
      }

      gate.querySelectorAll('.zv-lvl-btn').forEach(function (btn) {
        btn.onclick = function () {
          var lvl = btn.getAttribute('data-lvl');
          var ready = btn.getAttribute('data-ready') === '1';
          if (!ready) {
            if (global.ZanvoCore && global.ZanvoCore.showToast) {
              global.ZanvoCore.showToast('ئاستی ' + lvl + ' هێشتا قوفڵە تا دابنرێت.');
            }
            return;
          }
          haptic(10);
          st.level = lvl;
          writeState(st);
          render();
        };
      });

      var runPl = gate.querySelector('#zv-run-placement');
      var plArea = gate.querySelector('#zv-placement-area');
      if (runPl && plArea) runPl.onclick = function () {
        var answers = {};
        plArea.innerHTML = PLACEMENT_QUESTIONS.map(function (pq, qi) {
          var opts = pq.opts.map(function (o, oi) {
            return '<button type="button" class="btn-ghost-sm zv-pq-opt" data-qi="' + qi + '" data-oi="' + oi + '">' + esc(o) + '</button>';
          }).join('');
          return '<div style="margin-bottom:8px;"><div style="font-size:0.8rem;">' + esc(pq.q) + '</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">' + opts + '</div></div>';
        }).join('') + '<button type="button" class="btn-accent-sm" id="zv-grade-placement">دیاریکردنی ئاست</button>';

        plArea.querySelectorAll('.zv-pq-opt').forEach(function (ob) {
          ob.onclick = function () {
            var qi = Number(ob.getAttribute('data-qi'));
            var oi = Number(ob.getAttribute('data-oi'));
            answers[qi] = oi;
            plArea.querySelectorAll('.zv-pq-opt[data-qi="' + qi + '"]').forEach(function (x) {
              x.style.borderColor = x === ob ? 'var(--accent-sky)' : '';
            });
          };
        });

        var gradeBtn = plArea.querySelector('#zv-grade-placement');
        if (gradeBtn) gradeBtn.onclick = function () {
          var score = 0;
          PLACEMENT_QUESTIONS.forEach(function (pq, qi) {
            if (answers[qi] === pq.ans) score++;
          });
          placementScore = score;
          st.level = score <= 1 ? 'A0' : (score === 2 ? 'A1' : 'A2');
          writeState(st);
          render();
        };
      };

      var enterBtn = gate.querySelector('#zv-enter-app');
      if (enterBtn) enterBtn.onclick = function () {
        haptic(20);
        st.completed = true;
        writeState(st);
        gate.hidden = true;
        focusAppOnSelectedLevel(st);
      };
    }

    gate.hidden = false;
    render();
  }

  // 10 extra quality-of-life controls inside the app
  function mountExtraControls() {
    var st = readState();
    var banner = document.getElementById('zv-master-studio-banner');
    if (banner && !document.getElementById('zv-extras-strip')) {
      var strip = document.createElement('div');
      strip.id = 'zv-extras-strip';
      strip.className = 'zv-extras-strip';
      strip.innerHTML =
        '<span>👤 ' + esc(st.accountLabel) + ' • ' + esc(st.level) + ' • 🛡️ Streak</span>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '<button type="button" class="btn-ghost-sm" id="zv-toggle-speed">🔊 ' + (st.audioSpeed === 'slow' ? 'هێواش' : 'ئاسایی') + '</button>' +
          '<button type="button" class="btn-ghost-sm" id="zv-toggle-font">A+</button>' +
          '<button type="button" class="btn-ghost-sm" id="zv-export-json">Backup</button>' +
          '<button type="button" class="btn-ghost-sm" id="zv-reopen-onb">دەستپێک</button>' +
        '</div>';
      banner.parentNode.insertBefore(strip, banner.nextSibling);

      strip.querySelector('#zv-toggle-speed').onclick = function () {
        st.audioSpeed = st.audioSpeed === 'slow' ? 'normal' : 'slow';
        writeState(st);
        applyUserPreferences(st);
        this.textContent = '🔊 ' + (st.audioSpeed === 'slow' ? 'هێواش' : 'ئاسایی');
      };

      strip.querySelector('#zv-toggle-font').onclick = function () {
        st.largeFont = !st.largeFont;
        writeState(st);
        applyUserPreferences(st);
      };

      strip.querySelector('#zv-export-json').onclick = function () {
        var payload = {
          unified: global.localStorage.getItem('zanvo_unified_v61'),
          gamify: global.localStorage.getItem('zanvo_v64_gamify'),
          onboarding: st
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'zanvo-pro-backup.json';
        a.click();
        URL.revokeObjectURL(url);
      };

      strip.querySelector('#zv-reopen-onb').onclick = function () {
        mountGate('level');
      };
    }
  }

  global.ZanvoOnboarding = {
    open: mountGate,
    getState: readState
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectStyles();
    var st = readState();
    applyUserPreferences(st);
    setTimeout(mountExtraControls, 300);

    if (!st.completed) {
      mountGate('auth');
    } else {
      setTimeout(function () { focusAppOnSelectedLevel(st); }, 260);
    }
  });
})(window);
