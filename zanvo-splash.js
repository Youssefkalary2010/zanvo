
(function () {
  'use strict';

  // ==========================================
  // ZANVO — EDITORIAL ENTRANCE SPLASH
  // Vanilla JavaScript | Zero Dependencies
  // ==========================================

  const OVERLAY_ID = 'zanvo-splash-overlay';

  // Prevent duplicate mounting.
  if (document.getElementById(OVERLAY_ID)) return;

  // Respect reduced-motion preferences.
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // ==========================================
  // CONFIGURATION
  // ==========================================

  const CONFIG = {
    logo: './assets/zanvo-logo.png',
    duration: 1500,
    fadeDuration: 320,
    logoSize: 104
  };

  // ==========================================
  // ROOT OVERLAY
  // ==========================================

  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;

  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100vh',
    height: '100dvh',
    zIndex: '2147483647',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxSizing: 'border-box',
    paddingTop: 'env(safe-area-inset-top, 0px)',
    paddingRight: 'env(safe-area-inset-right, 0px)',
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    paddingLeft: 'env(safe-area-inset-left, 0px)',
    background: 'var(--zanvo-splash-bg, #f8f7f3)',
    color: 'var(--zanvo-splash-fg, #171717)',
    opacity: '1',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: reducedMotion
      ? 'none'
      : `opacity ${CONFIG.fadeDuration}ms cubic-bezier(.4,0,.2,1)`,
    fontFamily:
      'Georgia, "Times New Roman", serif',
    isolation: 'isolate'
  });

  // ==========================================
  // THEME ADAPTATION
  // ==========================================

  const themeStyle = document.createElement('style');

  themeStyle.textContent = `
    #${OVERLAY_ID} {
      --zanvo-splash-bg: #f8f7f3;
      --zanvo-splash-fg: #171717;
      --zanvo-splash-border: rgba(25,25,25,.16);
      --zanvo-splash-frame: #ffffff;
    }

    @media (prefers-color-scheme: dark) {
      #${OVERLAY_ID} {
        --zanvo-splash-bg: #111210;
        --zanvo-splash-fg: #f1f0eb;
        --zanvo-splash-border: rgba(255,255,255,.17);
        --zanvo-splash-frame: #eae9e3;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #${OVERLAY_ID} *,
      #${OVERLAY_ID} *::before,
      #${OVERLAY_ID} *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(themeStyle);

  // ==========================================
  // CENTRAL COMPOSITION
  // ==========================================

  const composition = document.createElement('div');

  Object.assign(composition.style, {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '25px',
    width: '100%',
    boxSizing: 'border-box',
    padding: '24px'
  });

  // ==========================================
  // LOGO FRAME
  // ==========================================

  const frame = document.createElement('div');

  Object.assign(frame.style, {
    width: CONFIG.logoSize + 'px',
    height: CONFIG.logoSize + 'px',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '13px',
    background: 'var(--zanvo-splash-frame)',
    border: '1px solid var(--zanvo-splash-border)',
    outline: '1px solid transparent',
    outlineOffset: '5px',
    opacity: '0',
    transform: reducedMotion
      ? 'none'
      : 'translateY(7px) scale(.97)',
    transition: reducedMotion
      ? 'none'
      : 'opacity 550ms ease, transform 650ms cubic-bezier(.2,.7,.2,1), outline-color 650ms ease',
    flexShrink: '0'
  });

  // ==========================================
  // REAL LOGO IMAGE
  // ==========================================

  const logo = document.createElement('img');

  logo.src = CONFIG.logo;
  logo.alt = 'Zanvo';
  logo.draggable = false;

  Object.assign(logo.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain',
    objectPosition: 'center',
    opacity: '0',
    transform: reducedMotion ? 'none' : 'scale(.96)',
    transition: reducedMotion
      ? 'none'
      : 'opacity 500ms ease 100ms, transform 600ms cubic-bezier(.2,.7,.2,1) 100ms'
  });

  // ==========================================
  // GEOMETRIC FALLBACK
  // ==========================================

  function createFallback() {
    const svgNS = 'http://www.w3.org/2000/svg';

    const svg = document.createElementNS(svgNS, 'svg');

    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('aria-label', 'Zanvo geometric Z');

    const border = document.createElementNS(svgNS, 'rect');
    border.setAttribute('x', '5');
    border.setAttribute('y', '5');
    border.setAttribute('width', '90');
    border.setAttribute('height', '90');
    border.setAttribute('fill', 'none');
    border.setAttribute('stroke', '#171717');
    border.setAttribute('stroke-width', '2');

    const z = document.createElementNS(svgNS, 'path');
    z.setAttribute('d', 'M29 34 H71 L29 66 H71');
    z.setAttribute('fill', 'none');
    z.setAttribute('stroke', '#171717');
    z.setAttribute('stroke-width', '7');
    z.setAttribute('stroke-linecap', 'square');
    z.setAttribute('stroke-linejoin', 'miter');

    svg.appendChild(border);
    svg.appendChild(z);

    Object.assign(svg.style, {
      width: '100%',
      height: '100%',
      display: 'block',
      opacity: '0',
      transition: reducedMotion ? 'none' : 'opacity 450ms ease'
    });

    return svg;
  }

  logo.addEventListener('error', function () {
    if (!logo.isConnected) return;

    const fallback = createFallback();
    frame.replaceChild(fallback, logo);

    requestAnimationFrame(() => {
      fallback.style.opacity = '1';
    });
  }, { once: true });

  frame.appendChild(logo);

  // ==========================================
  // WORDMARK
  // ==========================================

  const wordmark = document.createElement('div');

  wordmark.textContent = 'ZANVO';

  Object.assign(wordmark.style, {
    fontFamily:
      'Arial, Helvetica, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    letterSpacing: '0.34em',
    textIndent: '0.34em',
    lineHeight: '1',
    color: 'var(--zanvo-splash-fg)',
    opacity: '0',
    transform: reducedMotion
      ? 'none'
      : 'translateY(5px)',
    transition: reducedMotion
      ? 'none'
      : 'opacity 500ms ease 260ms, transform 550ms cubic-bezier(.2,.7,.2,1) 260ms',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    direction: 'ltr'
  });

  // ==========================================
  // ASSEMBLE DOM
  // ==========================================

  composition.appendChild(frame);
  composition.appendChild(wordmark);
  overlay.appendChild(composition);

  // Lock page scrolling while splash is visible.
  const previousOverflow = document.body.style.overflow;
  const previousOverscroll = document.body.style.overscrollBehavior;

  document.body.style.overflow = 'hidden';
  document.body.style.overscrollBehavior = 'none';

  document.body.appendChild(overlay);

  // ==========================================
  // ANIMATION
  // ==========================================

  let dismissed = false;
  let timeoutId = null;

  function cleanup() {
    if (dismissed) return;

    dismissed = true;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    overlay.removeEventListener('click', dismiss);
    overlay.removeEventListener('touchstart', dismiss);

    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }

    themeStyle.remove();

    document.body.style.overflow = previousOverflow;
    document.body.style.overscrollBehavior = previousOverscroll;
  }

  function dismiss() {
    if (dismissed) return;

    dismissed = true;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    overlay.removeEventListener('click', dismiss);
    overlay.removeEventListener('touchstart', dismiss);

    if (reducedMotion) {
      cleanupAfterDismiss();
      return;
    }

    overlay.style.opacity = '0';

    setTimeout(cleanupAfterDismiss, CONFIG.fadeDuration + 30);
  }

  function cleanupAfterDismiss() {
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }

    themeStyle.remove();

    document.body.style.overflow = previousOverflow;
    document.body.style.overscrollBehavior = previousOverscroll;
  }

  overlay.addEventListener('click', dismiss, { passive: true });

  // Skip by tapping anywhere.
  overlay.addEventListener('touchstart', dismiss, {
    passive: true,
    once: true
  });

  // Reduced-motion: show immediately, then exit cleanly.
  if (reducedMotion) {
    frame.style.opacity = '1';
    frame.style.transform = 'none';
    frame.style.outlineColor = 'var(--zanvo-splash-border)';

    logo.style.opacity = '1';
    logo.style.transform = 'none';

    wordmark.style.opacity = '1';
    wordmark.style.transform = 'none';

    timeoutId = setTimeout(dismiss, CONFIG.duration);

    return;
  }

  // Force initial styles to be committed.
  void overlay.offsetWidth;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      frame.style.opacity = '1';
      frame.style.transform = 'translateY(0) scale(1)';
      frame.style.outlineColor = 'var(--zanvo-splash-border)';

      logo.style.opacity = '1';
      logo.style.transform = 'scale(1)';

      wordmark.style.opacity = '1';
      wordmark.style.transform = 'translateY(0)';
    });
  });

  // Automatic fade-out.
  timeoutId = setTimeout(dismiss, CONFIG.duration);

})();
