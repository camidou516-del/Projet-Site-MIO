/* ============================================================
   filiere.js — Compteurs animés + scroll reveal (filiere.html)
   ============================================================ */

   (function () {
    'use strict';
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    /* -- Easing -------------------------------------------- */
    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  
    /* -- Compteur animé ------------------------------------ */
    function animateCounter(el, target, duration) {
      if (reduceMotion) { el.textContent = String(target); return; }
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = String(Math.round(target * easeOutCubic(t)));
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = String(target);
      }
      requestAnimationFrame(frame);
    }
  
    /* -- Compteurs de la section chiffres ------------------ */
    const counterRoot = document.querySelector('[data-counter-section-filiere]');
    if (counterRoot) {
      const counters = counterRoot.querySelectorAll('[data-counter-f]');
  
      function runCounters() {
        counters.forEach(el => {
          const target = Number(el.getAttribute('data-target'));
          if (!Number.isNaN(target)) animateCounter(el, target, 1400);
        });
      }
  
      if (reduceMotion) {
        runCounters();
      } else {
        let played = false;
        const io = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting || played) return;
            played = true;
            runCounters();
            io.disconnect();
          });
        }, { threshold: 0.2, rootMargin: '0px 0px -5% 0px' });
        io.observe(counterRoot);
      }
    }
  
    /* -- Scroll reveal (objectifs, pourquoi, témoignages) -- */
    const revealEls = document.querySelectorAll(
      '.objectif-card[data-reveal], .pourquoi-card[data-reveal], .temoignage-card[data-reveal]'
    );
  
    if (revealEls.length && !reduceMotion) {
      const ioReveal = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          ioReveal.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(el => ioReveal.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }
  
  })();