/* ============================================================
   equipe.js — Scroll reveal spécifique à equipe.html
   ============================================================ */

   (function () {
    'use strict';
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    const revealEls = document.querySelectorAll(
      '.prof-card[data-reveal], .intervenant-card[data-reveal]'
    );
  
    if (revealEls.length && !reduceMotion) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(el => io.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }
  
  })();