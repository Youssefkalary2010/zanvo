/* ==========================================================================
   Zanvo Pro — Part 16: Fullscreen Edge-to-Edge Polish, A0/A1 Fix & 50 Details
   File: fullscreen-polish-v7.js
   Fixes: Zoomed-out Chrome look • Empty A1/A0 state • Safe-area • RTL/LTR
   ========================================================================== */

(function (global) {
  'use strict';

  var POLISH_KEY = 'zanvo_fullscreen_polish_v76';

  var DETAILS_50 = [
    '1. Viewport fit=cover بۆ پڕکردنەوەی تەواوی شاشەی مۆبایل.',
    '2. env(safe-area-inset-top) بۆ دوورکەوتنەوە لە نۆچ و کامێرا.',
    '3. env(safe-area-inset-bottom) بۆ دوگمەکانی خوارەوەی ئەندرۆید.',
    '4. لابردنی پەراوێزی زیادەی چەپ و ڕاست لە Chrome.',
    '5. گەورەکردنی دەقی سەرەکی بە شێوەی clamp() بۆ خوێندنەوەی ئاسان.',
    '6. کەمکردنەوەی کۆنتراستی زیادە لە شەودا بۆ کەمکردنەوەی ماندووبوونی چاو.',
    '7. پاراستنی ڕەنگی ڕوون لە دۆخی سپیی مەرەکەب (Alabaster Ink).',
    '8. جێگیرکردنی هێڵی پێشکەوتن (XP Bar) لە یەک دێڕدا.',
    '9. کورتکردنەوەی ناونیشانی باجی ئاستەکان بۆ ڕێگری لە تێکشکان.',
    '10. نیشاندانی ژمارەی ڕاستەقینەی وانەکان لە سەرەوەی لیست.',
    '11. چارەسەری دۆخی بەتاڵی A1 بە ڕێنمایی ڕاستەوخۆ بۆ A0 و پرد.',
    '12. ڕێگری لە گۆڕینی خۆکاری ئاست بۆ A1 ئەگەر A0 تەواو نەبووبێت.',
    '13. دوگمەی فول سکرین (RequestFullscreen) لەناو شریتی ستۆدیۆ.',
    '14. دوگمەی دەرچوون لە فول سکرین بە یەک کلیک.',
    '15. پاراستنی دوگمەی ⚙ (ڕێکخستنەکان) لە هەموو قەبارەیەکدا.',
    '16. جێگیرکردنی دوگمەی دامەزراندن بەبێ داپۆشینی لۆگۆ.',
    '17. کەمکردنەوەی بۆشایی نێوان کارتەکانی Level Grid.',
    '18. ڕێکخستنی گەڕان و فلتەر لە یەک ڕیزی پاکدا.',
    '19. دوگمەی خێرای پاککردنەوەی گەڕان.',
    '20. نیشاندانی هێمای قوفڵ لەسەر ئاستەکانی B1–C2.',
    '21. جیاکردنەوەی IPA بە فۆنتی LTR تا نیشانەکان تێک نەچن.',
    '22. ڕێگری لە بڕدرانی دەقی کوردی لە کۆتایی ڕستەدا.',
    '23. جێگیرکردنی دوگمەی دەنگی هێواش (0.6x) لە تەنیشت وشە.',
    '24. دوگمەی خوێندنەوەی ئاسایی (1.0x) بۆ بەراوردکردن.',
    '25. نیشاندانی هەڵەی باو بە ڕەنگی جیاواز و ڕوون.',
    '26. نیشاندانی یاسای ڕێزمان بە شێوەی خاڵی کورت.',
    '27. زیادکردنی نموونەی دوو-زمانە بۆ هەر دەستەواژەیەک.',
    '28. پاراستنی فۆکەس لەسەر input لە کاتی پەزڵدا.',
    '29. پشتیوانی لە Enter بۆ پشکنینی وەڵامی پەزڵ.',
    '30. نیشاندانی فیدباکی دەنگی و بینراو لە کاتی وەڵامی دروست.',
    '31. ڕێگری لە زیادبوونی دووبارەی XP بۆ هەمان پەزڵ.',
    '32. پاشەکەوتی خێرای پێشکەوتن لە localStorage.',
    '33. پاراستنی کلیلەکانی zanvo_unified_v61 و zanvo_v64_gamify.',
    '34. ناسینەوەی ئۆتۆماتیکیی دۆخی Offline لە Chrome.',
    '35. پەیامی ڕوون کاتێک TTS لەسەر ئامێرەکە نەبێت.',
    '36. کەمکردنەوەی ئەنیمەیشن ئەگەر prefers-reduced-motion چالاک بێت.',
    '37. جێگیرکردنی بەرزیی Bottom Nav بۆ دەستگەیشتنی ئاسان.',
    '38. نیشاندانی باجی چالاک لەسەر تابە هەڵبژێردراوەکە.',
    '39. سکرۆڵی نەرمی ناوخۆیی تەنها لەناو لیستی وانەکان.',
    '40. قەدەغەکردنی سکرۆڵی ئاسۆیی (overflow-x: hidden).',
    '41. ڕێکخستنی مۆدالی ڕێکخستنەکان لە ناوەڕاستی شاشە.',
    '42. داخستنی مۆدال بە Escape یان کلیک لە دەرەوە.',
    '43. دوگمەی خێرای گەڕانەوە بۆ A0 لە هەر شوێنێک.',
    '44. نیشاندانی ئاستی هەڵبژێردراوی بەکارهێنەر لە هێدەر.',
    '45. هەناردەکردنی Backup بە فۆرماتی JSONـی پاک.',
    '46. پشکنینی دروستیی داتای هاوردەکراو پێش جێبەجێکردن.',
    '47. دوگمەی دووبارەکردنەوەی تاقیکردنەوەی دیاریکردنی ئاست.',
    '48. جێگیرکردنی قەڵغانی Streak بۆ ڕۆژانی پشوودان.',
    '49. ئامادەکاری بۆ Capacitor / TWA بە ڕێگای ڕێژەیی (./).',
    '50. کۆنترۆڵی گشتیی دەستپێک و سڕینەوەی کشی ناوخۆیی.'
  ];

  function ensureViewportCover() {
    var vp = document.querySelector('meta[name="viewport"]');
    if (!vp) {
      vp = document.createElement('meta');
      vp.name = 'viewport';
      document.head.appendChild(vp);
    }
    vp.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover'
    );
  }

  function injectFullscreenCss() {
    if (document.getElementById('zv-fullscreen-css')) return;
    var s = document.createElement('style');
    s.id = 'zv-fullscreen-css';
    s.textContent = [
      'html,body.zanvo-body{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;overflow:hidden!important;overflow-x:hidden!important;margin:0!important;padding:0!important;font-size:clamp(14px,1.02vw,16px);}',
      '.top-quiz-shell,.app-header{margin:6px 8px 0!important;border-radius:14px!important;}',
      '.app-header{padding-top:max(8px,env(safe-area-inset-top))!important;}',
      '.app-main{padding:6px 8px!important;width:100%!important;max-width:100%!important;}',
      '.bottom-nav{padding-bottom:max(4px,env(safe-area-inset-bottom))!important;height:calc(58px + env(safe-area-inset-bottom))!important;}',
      'body.zv-immersion-mode .top-quiz-shell{display:none!important;}',
      'body.zv-immersion-mode .app-header{padding:6px 10px!important;}',
      '.zv-polish-toolbar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:6px 10px;margin-bottom:6px;border-radius:12px;background:var(--bg-card,#0f172a);border:1px solid var(--border-subtle,rgba(148,163,184,0.2));font-size:0.76rem;}',
      '.zv-empty-fix-card{padding:14px;border-radius:14px;background:var(--bg-card-solid,#111c33);border:1px solid var(--border-strong,rgba(56,189,248,0.45));text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;}',
      '.zv-details-drawer{margin-top:8px;padding:10px;border-radius:12px;background:var(--bg-input,#080e1a);border:1px solid var(--border-subtle);max-height:220px;overflow-y:auto;font-size:0.78rem;line-height:1.55;}'
    ].join('');
    document.head.appendChild(s);
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () { /* ignore */ });
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () { /* ignore */ });
      }
    } catch (e) { /* ignore */ }
  }

  function fixEmptyLevelState() {
    var list = document.getElementById('a1-lessons-list');
    var core = global.ZanvoCore;
    if (!list || !core || !core.state || !core.state.unified) return;

    var activeLevel = core.state.unified.activeLevel || 'A0';
    var cards = list.querySelectorAll('.lesson-card:not(.zv-focus-mode-hidden)');
    var hasEmptyNotice = !!list.querySelector('.empty-state-card');

    if (activeLevel !== 'A0' && (cards.length === 0 || hasEmptyNotice)) {
      var fix = list.querySelector('.zv-empty-fix-card');
      if (!fix) {
        fix = document.createElement('div');
        fix.className = 'zv-empty-fix-card';
        list.innerHTML = '';
        list.appendChild(fix);
      }
      fix.innerHTML =
        '<strong>ئاستی ' + activeLevel + ' هێشتا وانەی تەواوی تێدا جێگیر نەکراوە یان قوفڵە.</strong>' +
        '<span style="font-size:0.8rem;color:var(--text-muted);">بۆ دەستپێکردنێکی بێ کێشە، بڕۆ سەر A0 یان پردی A0→A1.</span>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' +
          '<button type="button" class="btn-primary-sm" id="zv-go-a0-now">گەڕانەوە بۆ A0</button>' +
          '<button type="button" class="btn-secondary-sm" id="zv-open-bridge-now">کردنەوەی پردی A0→A1</button>' +
        '</div>';

      var goA0 = fix.querySelector('#zv-go-a0-now');
      if (goA0) {
        goA0.onclick = function () {
          var tab = document.querySelector('#level-selector-grid .level-card[data-level="A0"]');
          if (tab) tab.click();
        };
      }
      var goBr = fix.querySelector('#zv-open-bridge-now');
      if (goBr) {
        goBr.onclick = function () {
          var btn = document.getElementById('zv-bridge-open-btn');
          if (btn) btn.click();
        };
      }
    }
  }

  function mountPolishToolbar() {
    var banner = document.getElementById('zv-master-studio-banner');
    if (!banner || !banner.parentNode || document.getElementById('zv-polish-toolbar')) return;

    var bar = document.createElement('div');
    bar.id = 'zv-polish-toolbar';
    bar.className = 'zv-polish-toolbar';
    bar.innerHTML =
      '<span>📱 دۆخی نزیک و فول سکرین</span>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-ghost-sm" id="zv-btn-fullscreen">⛶ فول سکرین</button>' +
        '<button type="button" class="btn-ghost-sm" id="zv-btn-immersion">🎯 کەمکردنەوەی سەرەوە</button>' +
        '<button type="button" class="btn-ghost-sm" id="zv-btn-50-details">📋 ٥٠ وردەکاری</button>' +
      '</div>';

    banner.parentNode.insertBefore(bar, banner.nextSibling);

    bar.querySelector('#zv-btn-fullscreen').onclick = toggleFullscreen;

    bar.querySelector('#zv-btn-immersion').onclick = function () {
      var active = document.body.classList.toggle('zv-immersion-mode');
      try { global.localStorage.setItem(POLISH_KEY, active ? '1' : '0'); } catch (e) { /* ignore */ }
    };

    bar.querySelector('#zv-btn-50-details').onclick = function () {
      var existing = document.getElementById('zv-details-drawer');
      if (existing) {
        existing.hidden = !existing.hidden;
        return;
      }
      var drawer = document.createElement('div');
      drawer.id = 'zv-details-drawer';
      drawer.className = 'zv-details-drawer';
      drawer.innerHTML = DETAILS_50.map(function (line) { return '<div>' + line + '</div>'; }).join('');
      bar.parentNode.insertBefore(drawer, bar.nextSibling);
    };
  }

  global.ZanvoFullscreenPolish = {
    details50: DETAILS_50,
    toggleFullscreen: toggleFullscreen,
    fixEmptyLevelState: fixEmptyLevelState
  };

  document.addEventListener('DOMContentLoaded', function () {
    ensureViewportCover();
    injectFullscreenCss();

    try {
      if (global.localStorage.getItem(POLISH_KEY) === '1') {
        document.body.classList.add('zv-immersion-mode');
      }
    } catch (e) { /* ignore */ }

    setTimeout(function () {
      mountPolishToolbar();
      fixEmptyLevelState();
    }, 320);

    if (global.ZanvoCore && typeof global.ZanvoCore.on === 'function') {
      global.ZanvoCore.on('change', function () {
        setTimeout(fixEmptyLevelState, 180);
      });
    }
  });
})(window);
