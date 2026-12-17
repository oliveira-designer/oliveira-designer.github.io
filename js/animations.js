/**
 * Hope Design System — scroll & load animations
 * Intersection Observer + CSS (no external libraries)
 */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SCROLL_TARGETS = [
    '.section__header',
    '.case-card',
    '.skill-card',
    '.testimonial-card',
    '.about-snippet__blocks > div',
    '.logo-strip',
    '.about-snippet > div:last-child',
    '.footer__connect',
    '.case-section',
    '.about-bridge__inner',
  ];

  function show(el) {
    el.classList.add('is-visible');
  }

  function initLoadReveals() {
    document.querySelectorAll('[data-reveal-on-load]').forEach((el) => {
      const delay = Number(el.dataset.revealDelay) || 0;
      if (prefersReduced) {
        show(el);
        return;
      }
      setTimeout(() => show(el), delay);
    });
  }

  function initScrollReveals() {
    const elements = [];

    SCROLL_TARGETS.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (!el.classList.contains('reveal')) {
          el.classList.add('reveal');
        }
        elements.push(el);
      });
    });

    if (prefersReduced) {
      elements.forEach(show);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          show(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initTextHighlights() {
    const highlights = document.querySelectorAll('.text-highlight');
    if (!highlights.length) return;

    if (prefersReduced) {
      highlights.forEach((el) => el.classList.add('is-active'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-active');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );

    highlights.forEach((el) => observer.observe(el));
  }

  // Color transitions only while the theme changes (see animations.css)
  function initThemeSwitch() {
    var root = document.documentElement;
    var timer;
    new MutationObserver(function () {
      root.classList.add('theme-switching');
      clearTimeout(timer);
      timer = setTimeout(function () { root.classList.remove('theme-switching'); }, 300);
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function init() {
    initThemeSwitch();
    initLoadReveals();
    initScrollReveals();
    initTextHighlights();
  }

  // Expose init so external callers (e.g. auth gate) can replay animations
  window.HopeDS = window.HopeDS || {};
  window.HopeDS.initAnimations = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
