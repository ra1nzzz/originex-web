/* ORIGINNEX v1.2 — optional menu icon morph.
   The native Lucide path swap is the baseline; Morphicons is loaded only when
   the network, motion preference and user interaction justify it. */
(() => {
  'use strict';
  const menuButton = document.querySelector('.menu-toggle');
  const menuPath = document.querySelector('#menu-morph-path');
  const mobileNav = document.querySelector('#mobile-nav');
  const dialogLayer = document.querySelector('#detail-layer');
  if (!menuButton || !menuPath || !mobileNav) return;

  const MENU = 'M4 5h16M4 12h16M4 19h16';
  const CLOSE = 'M18 6 6 18M6 6l12 12';
  let morph = null;
  let loading = false;

  const isOpen = () => menuButton.getAttribute('aria-expanded') === 'true';
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function synchronize() {
    const next = isOpen() ? CLOSE : MENU;
    if (morph && !reduced()) {
      try { morph.morphTo(next, 'smooth'); return; } catch (err) { morph = null; }
    }
    menuPath.setAttribute('d', next);
  }

  async function initializeMorph() {
    if (loading || morph || reduced() || !navigator.onLine) return;
    loading = true;
    try {
      const { createMorph } = await import('https://esm.sh/morphicons@2.0.2/dom?bundle');
      morph = createMorph(menuPath, isOpen() ? CLOSE : MENU, { reducedMotion: 'user' });
    } catch (err) {
      menuButton.dataset.morphFallback = 'true';
    } finally {
      loading = false;
      synchronize();
    }
  }

  // fusion.js owns menu state and emits one event for every open/close change.
  menuButton.addEventListener('menu:change', () => {
    synchronize();
    if (isOpen() && !morph && !loading) void initializeMorph();
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (dialogLayer && !dialogLayer.hidden) return; // drawer owns Escape
    if (isOpen()) {
      menuButton.click();
      menuButton.focus();
    }
  });

  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  media?.addEventListener?.('change', () => {
    if (morph) morph.reducedMotion = 'user';
    synchronize();
  });
  window.addEventListener('pagehide', () => morph?.destroy(), { once: true });
})();
