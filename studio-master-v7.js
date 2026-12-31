/* ==========================================================================
   Zanvo Pro — Part 13: Master Studio Shell, Views & Theme Engine
   File: studio-master-v7.js
   Restores: view-roadmap, view-srs, view-stats, settings-modal, top-quiz
   Preserves: zanvo_unified_v61, zanvo_v64_gamify, #a1-lessons-list, #zanvo-a2-top-quiz
   ========================================================================== */

(function (global) {
  'use strict';

  var THEME_KEY = 'zanvo_theme_v70';
  var ACTIVE_VIEW_KEY = 'zanvo_active_view_v70';

  var MASTER_THEMES = [
    {
      id: 'aurora-night',
      name: 'ئۆرۆرای شەو',
      mode: 'dark',
      vars: {
        '--bg-canvas': '#060a13',
        '--bg-elevated': '#0d1526',
        '--bg-card': 'rgba(15, 23, 42, 0.86)',
        '--bg-card-solid': '#111c33',
        '--bg-input': '#080e1a',
        '--text-primary': '#f8fafc',
        '--text-secondary': '#cbd5e1',
        '--text-muted': '#94a3b8',
        '--accent-sky': '#38bdf8',
        '--accent-indigo': '#818cf8',
        '--accent-emerald': '#34d399',
        '--border-subtle': 'rgba(148, 163, 184, 0.18)',
        '--border-strong': 'rgba(56, 189, 248, 0.55)'
      }
    },
    {
      id: 'obsidian-gold',
      name: 'ڕەشی زێڕین',
      mode: 'dark',
      vars: {
        '--bg-canvas': '#070708',
        '--bg-elevated': '#121215',
        '--bg-card': 'rgba(24, 24, 28, 0.9)',
        '--bg-card-solid': '#18181d',
        '--bg-input': '#0b0b0d',
        '--text-primary': '#fafafa',
        '--text-secondary': '#e4e4e7',
        '--text-muted': '#a1a1aa',
        '--accent-sky': '#fbbf24',
        '--accent-indigo': '#f59e0b',
        '--accent-emerald': '#4ade80',
        '--border-subtle': 'rgba(251, 191, 36, 0.18)',
        '--border-strong': 'rgba(251, 191, 36, 0.65)'
      }
    },
    {
      id: 'alabaster-ink',
      name: 'سپیی مەرەکەب',
      mode: 'light',
      vars: {
        '--bg-canvas': '#f1f5f9',
        '--bg-elevated': '#ffffff',
        '--bg-card': 'rgba(255, 255, 255, 0.95)',
        '--bg-card-solid': '#ffffff',
        '--bg-input': '#e2e8f0',
        '--text-primary': '#09090b',
        '--text-secondary': '#1e293b',
        '--text-muted': '#475569',
        '--accent-sky': '#0f172a',
        '--accent-indigo': '#334155',
        '--accent-emerald': '#047857',
        '--border-subtle': 'rgba(15, 23, 42, 0.16)',
        '--border-strong': 'rgba(15, 23, 42, 0.55)'
      }
    },
    {
      id: 'emerald-mint',
      name: 'زمردی سەوز',
      mode: 'dark',
      vars: {
        '--bg-canvas': '#03120d',
        '--bg-elevated': '#092219',
        '--bg-card': 'rgba(11, 38, 30, 0.88)',
        '--bg-card-solid': '#0e3126',
        '--bg-input': '#051912',
        '--text-primary': '#ecfdf5',
        '--text-secondary': '#a7f3d0',
        '--text-muted': '#6ee7b7',
        '--accent-sky': '#34d399',
        '--accent-indigo': '#2dd4bf',
        '--accent-emerald': '#a3e635',
        '--border-subtle': 'rgba(52, 211, 153, 0.2)',
        '--border-strong': 'rgba(52, 211, 153, 0.6)'
      }
    },
    {
      id: 'sunset-coral',
      name: 'مەرجانیی خۆرئاوا',
      mode: 'dark',
      vars: {
        '--bg-canvas': '#14070e',
        '--bg-elevated': '#240e1a',
        '--bg-card': 'rgba(40, 17, 30, 0.9)',
        '--bg-card-solid': '#2f1423',
        '--bg-input': '#190a12',
        '--text-primary': '#fff1f2',
        '--text-secondary': '#fecdd3',
        '--text-muted': '#fda4af',
        '--accent-sky': '#fb7185',
        '--accent-indigo': '#fb923c',
        '--accent-emerald': '#34d399',
        '--border-subtle': 'rgba(251, 113, 133, 0.22)',
        '--border-strong': 'rgba(251, 113, 133, 0.62)'
      }
    },
    {
      id: 'cyber-violet',
      name: 'مۆری سایبەر',
      mode: 'dark',
      vars: {
        '--bg-canvas': '#0a0518',
        '--bg-elevated': '#150c2e',
        '--bg-card': 'rgba(26, 16, 54, 0.9)',
        '--bg-card-solid': '#201442',
        '--bg-input': '#0f0822',
        '--text-primary': '#f5f3ff',
        '--text-secondary': '#ddd6fe',
        '--text-muted': '#c4b5fd',
        '--accent-sky': '#a78bfa',
        '--accent-indigo': '#38bdf8',
        '--accent-emerald': '#2dd4bf',
        '--border-subtle': 'rgba(167, 139, 250, 0.22)',
        '--border-strong': 'rgba(167, 139, 250, 0.64)'
      }
    }
  ];

  function safeGet(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      global.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { /* ignore */ }
  }

  function injectMasterShellCss() {
    var style = document.getElementById('zv-master-shell-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'zv-master-shell-css';
      document.head.appendChild(style);
    }

    style.textContent = [
      'html,body.zanvo-body{height:100dvh;max-height:100dvh;overflow:hidden;display:flex;flex-direction:column;padding-bottom:0!important;background:var(--bg-canvas)!important;color:var(--text-primary)!important;}',
      '.top-quiz-shell{flex:0 0 auto;margin:8px 12px 0!important;}',
      '.top-quiz-inner{background:var(--bg-card)!important;border-color:var(--border-subtle)!important;padding:8px 12px!important;}',
      '.app-header{flex:0 0 auto;margin:8px 12px 0!important;padding:10px 14px!important;background:var(--bg-elevated)!important;border-color:var(--border-subtle)!important;}',
      '.hud-item,.stat-box,.lesson-card,.empty-state-card,.backup-card,.lessons-container-wrap{background:var(--bg-card-solid)!important;border-color:var(--border-subtle)!important;color:var(--text-primary)!important;}',
      '.search-input,.filter-select{background:var(--bg-input)!important;color:var(--text-primary)!important;border-color:var(--border-subtle)!important;}',
      '.app-main{flex:1 1 auto;min-height:0;width:100%;overflow:hidden;padding:10px 12px!important;display:flex;flex-direction:column;}',
      '.app-view{flex:1 1 auto;min-height:0;display:none;flex-direction:column;overflow:hidden;}',
      '.app-view.active{display:flex!important;}',
      '#view-srs.active,#view-stats.active{overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:16px;}',
      '#view-roadmap.active .lessons-container-wrap{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;}',
      '#a1-lessons-list{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;}',
      '.level-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin-bottom:8px!important;}',
      '.level-card{padding:8px 10px!important;background:var(--bg-card)!important;}',
      '.level-desc,.level-bar{display:none!important;}',
      '.modal-overlay{z-index:99000!important;}',
      '.modal-card{max-height:84dvh;display:flex;flex-direction:column;background:var(--bg-elevated)!important;color:var(--text-primary)!important;}',
      '.modal-body{overflow-y:auto;-webkit-overflow-scrolling:touch;}',
      '.bottom-nav{position:relative!important;flex:0 0 auto;height:62px!important;padding-bottom:0!important;background:var(--bg-elevated)!important;border-top-color:var(--border-subtle)!important;}',
      '.zv-theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px;}',
      '.zv-theme-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid var(--border-subtle);background:var(--bg-input);color:var(--text-primary);font-family:inherit;font-size:0.84rem;font-weight:700;cursor:pointer;}',
      '.zv-theme-btn.is-active{border-color:var(--accent-sky);box-shadow:0 0 0 2px rgba(56,189,248,0.22);}',
      '.zv-theme-swatch{width:18px;height:18px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);flex:0 0 auto;}',
      '.zv-studio-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;margin-bottom:8px;border-radius:14px;background:var(--bg-card);border:1px solid var(--border-subtle);font-size:0.8rem;}',
      '@media (max-width:520px){.level-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;}}'
    ].join('');
  }

  function ensureLevelTabsIncludeA0ToC2() {
    var grid = document.getElementById('level-selector-grid');
    if (!grid) return;

    var specs = [
      { level: 'A0', name: 'بناغەی سفر', status: 'ئامادەیە', cls: 'status-ready' },
      { level: 'A1', name: 'سەرەتایی', status: 'ئامادەیە', cls: 'status-ready' },
      { level: 'A2', name: 'بناغەیی', status: 'ئامادەیە', cls: 'status-ready' },
      { level: 'B1', name: 'ناوەند', status: 'نەخشە', cls: 'status-soon' },
      { level: 'B2', name: 'سەروو ناوەند', status: 'بەم زووانە', cls: 'status-soon' },
      { level: 'C1', name: 'پێشکەوتوو', status: 'بەم زووانە', cls: 'status-soon' },
      { level: 'C2', name: 'پسپۆڕ', status: 'بەم زووانە', cls: 'status-soon' }
    ];

    var existing = {};
    grid.querySelectorAll('.level-card').forEach(function (btn) {
      existing[btn.getAttribute('data-level')] = btn;
    });

    if (!existing.A0) {
      var a0Btn = document.createElement('button');
      a0Btn.type = 'button';
      a0Btn.className = 'level-card';
      a0Btn.setAttribute('data-level', 'A0');
      a0Btn.setAttribute('role', 'tab');
      a0Btn.setAttribute('aria-selected', 'false');
      a0Btn.innerHTML =
        '<div class="level-card-top"><span class="level-code" dir="ltr">A0</span><span class="level-status status-ready">ئامادەیە</span></div>' +
        '<h3 class="level-name">بناغەی سفر</h3>' +
        '<div class="level-bar"><span id="prog-bar-A0" style="width:0%;"></span></div>';
      grid.insertBefore(a0Btn, grid.firstChild);
    }

    specs.forEach(function (sp) {
      var btn = grid.querySelector('.level-card[data-level="' + sp.level + '"]');
      if (!btn) return;
      var st = btn.querySelector('.level-status');
      if (st) {
        st.textContent = sp.status;
        st.className = 'level-status ' + sp.cls;
      }
      var nm = btn.querySelector('.level-name');
      if (nm) nm.textContent = sp.name;
    });
  }

  function applyMasterTheme(themeId, silent) {
    var chosen = MASTER_THEMES[0];
    for (var i = 0; i < MASTER_THEMES.length; i++) {
      if (MASTER_THEMES[i].id === themeId) {
        chosen = MASTER_THEMES[i];
        break;
      }
    }

    var root = document.documentElement;
    root.setAttribute('data-zanvo-theme', chosen.id);
    root.setAttribute('data-zanvo-mode', chosen.mode);

    Object.keys(chosen.vars).forEach(function (k) {
      root.style.setProperty(k, chosen.vars[k]);
    });

    document.body.style.backgroundColor = chosen.vars['--bg-canvas'];
    document.body.style.color = chosen.vars['--text-primary'];

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', chosen.vars['--bg-canvas']);

    safeSet(THEME_KEY, chosen.id);

    document.querySelectorAll('.zv-theme-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-theme-id') === chosen.id);
    });

    if (!silent && global.ZanvoCore && typeof global.ZanvoCore.showToast === 'function') {
      global.ZanvoCore.showToast('ڕووکاری «' + chosen.name + '» جێگیر کرا.');
    }
  }

  function buildMasterThemePicker() {
    var modalBody = document.querySelector('#settings-modal .modal-body');
    if (!modalBody) return;

    var old = document.getElementById('zanvo-theme-switcher');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var box = document.createElement('div');
    box.id = 'zanvo-theme-switcher';
    box.className = 'setting-row';
    box.style.flexDirection = 'column';
    box.style.alignItems = 'stretch';

    var title = document.createElement('strong');
    title.textContent = '٦ ڕەنگی مۆدێرن (لەگەڵ ڕەش و سپیی مەرەکەب)';
    box.appendChild(title);

    var grid = document.createElement('div');
    grid.className = 'zv-theme-grid';

    var current = safeGet(THEME_KEY, 'aurora-night');

    MASTER_THEMES.forEach(function (th) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zv-theme-btn' + (th.id === current ? ' is-active' : '');
      btn.setAttribute('data-theme-id', th.id);

      var label = document.createElement('span');
      label.textContent = th.name;

      var swatch = document.createElement('span');
      swatch.className = 'zv-theme-swatch';
      swatch.style.background = 'linear-gradient(135deg,' + th.vars['--accent-sky'] + ',' + th.vars['--accent-indigo'] + ')';

      btn.appendChild(label);
      btn.appendChild(swatch);
      btn.addEventListener('click', function () {
        applyMasterTheme(th.id, false);
      });
      grid.appendChild(btn);
    });

    box.appendChild(grid);
    modalBody.insertBefore(box, modalBody.firstChild);
  }

  function switchMasterView(viewId) {
    var views = document.querySelectorAll('.app-view');
    var found = false;
    views.forEach(function (sec) {
      var match = sec.id === viewId;
      if (match) found = true;
      sec.classList.toggle('active', match);
      if (match) sec.removeAttribute('hidden');
      else sec.setAttribute('hidden', '');
    });

    if (!found && views.length) {
      views[0].classList.add('active');
      views[0].removeAttribute('hidden');
      viewId = views[0].id;
    }

    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-target') === viewId);
    });

    safeSet(ACTIVE_VIEW_KEY, viewId);

    if (viewId === 'view-srs' && typeof global.ZanvoCore === 'object') {
      var srsStage = document.getElementById('srs-stage');
      if (srsStage && !srsStage.querySelector('.lesson-card')) {
        var navBtn = document.querySelector('.bottom-nav .nav-btn[data-target="view-srs"]');
        if (navBtn) navBtn.dispatchEvent(new Event('click', { bubbles: true }));
      }
    }
  }

  function bindMasterControls() {
    // Ensure bottom nav switches views reliably and keeps all 3 views accessible
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-target');
        if (target) switchMasterView(target);
      });
    });

    // Ensure settings modal opens and closes cleanly on top of locked shell
    var modal = document.getElementById('settings-modal');
    var openBtn = document.getElementById('btn-open-settings');
    var closeBtn = document.getElementById('btn-close-settings');
    if (openBtn && modal) {
      openBtn.addEventListener('click', function () {
        buildMasterThemePicker();
        modal.removeAttribute('hidden');
        modal.style.display = 'grid';
      });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', function () {
        modal.setAttribute('hidden', '');
        modal.style.display = 'none';
      });
    }
    if (modal) {
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal) {
          modal.setAttribute('hidden', '');
          modal.style.display = 'none';
        }
      });
    }

    // Compact studio status strip above lessons list
    var list = document.getElementById('a1-lessons-list');
    if (list && list.parentNode && !document.getElementById('zv-master-studio-banner')) {
      var banner = document.createElement('div');
      banner.id = 'zv-master-studio-banner';
      banner.className = 'zv-studio-banner';
      banner.innerHTML =
        '<span>دۆخی ستۆدیۆی جێگیر (بێ سکرۆڵی PDF)</span>' +
        '<button type="button" class="btn-ghost-sm" id="zv-open-themes-quick">🎨 ڕەنگەکان</button>';
      list.parentNode.insertBefore(banner, list);

      var quickTheme = document.getElementById('zv-open-themes-quick');
      if (quickTheme && modal) {
        quickTheme.addEventListener('click', function () {
          buildMasterThemePicker();
          modal.removeAttribute('hidden');
          modal.style.display = 'grid';
        });
      }
    }
  }

  global.ZanvoMasterStudio = {
    themes: MASTER_THEMES,
    applyTheme: applyMasterTheme,
    switchView: switchMasterView,
    rebuildThemePicker: buildMasterThemePicker
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectMasterShellCss();
    ensureLevelTabsIncludeA0ToC2();
    buildMasterThemePicker();
    applyMasterTheme(safeGet(THEME_KEY, 'aurora-night'), true);
    bindMasterControls();

    var savedView = safeGet(ACTIVE_VIEW_KEY, 'view-roadmap');
    switchMasterView(savedView);
  });
})(window);
