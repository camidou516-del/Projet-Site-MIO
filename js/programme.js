/* ============================================================
   programme.js — Animations spécifiques à programme.html
   ============================================================ */

   (function () {
    'use strict';
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    /* ----------------------------------------------------------
       Scroll reveal générique (vue-cards, annee-blocs, modalites, skill-rows)
       ---------------------------------------------------------- */
    const revealEls = document.querySelectorAll(
      '.vue-card[data-reveal], .annee-bloc[data-reveal], .modalite-card[data-reveal], .skill-row[data-reveal]'
    );
  
    if (revealEls.length && !reduceMotion) {
      const ioReveal = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          ioReveal.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(el => ioReveal.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }
  
    /* ----------------------------------------------------------
       Barres de compétences — animation de la largeur au scroll
       ---------------------------------------------------------- */
    const skillSection = document.querySelector('[data-skills-section]');
  
    function animateSkillBars() {
      const fills = document.querySelectorAll('.skill-row__fill[data-skill-value]');
      fills.forEach(fill => {
        const value = fill.getAttribute('data-skill-value');
        if (value) {
          // Légère temporisation pour que l'animation soit perceptible
          requestAnimationFrame(() => {
            fill.style.width = value + '%';
          });
        }
      });
    }
  
    if (skillSection) {
      if (reduceMotion) {
        animateSkillBars();
      } else {
        let played = false;
        const ioSkills = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting || played) return;
            played = true;
            animateSkillBars();
            ioSkills.disconnect();
          });
        }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
        ioSkills.observe(skillSection);
      }
    }
  
    /* ----------------------------------------------------------
       Cercles SVG (modalités d'évaluation) — animation au scroll
       Les cercles sont déjà pré-positionnés via stroke-dashoffset dans le HTML.
       On réanime depuis 201 (vide) → valeur cible au scroll.
       Circonférence : 2 * π * 32 ≈ 201
       ---------------------------------------------------------- */
    const CIRCUMFERENCE = 2 * Math.PI * 32; // ≈ 201
  
    // Valeurs cibles par ordre d'apparition : 40%, 40%, 20%
    const PCT_VALUES = [40, 40, 20];
  
    function animateCircles() {
      const fills = document.querySelectorAll('.modalite-card__circle-fill');
      fills.forEach((fill, i) => {
        const pct = PCT_VALUES[i] ?? 0;
        const offset = CIRCUMFERENCE * (1 - pct / 100);
        // Reset d'abord à vide
        fill.style.strokeDashoffset = String(CIRCUMFERENCE);
        requestAnimationFrame(() => {
          fill.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)';
          fill.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
          requestAnimationFrame(() => {
            fill.style.strokeDashoffset = String(offset);
          });
        });
      });
    }
  
    const modaliSection = document.querySelector('.modalites');
    if (modaliSection) {
      if (reduceMotion) {
        // Juste fixer les valeurs sans animation
        const fills = document.querySelectorAll('.modalite-card__circle-fill');
        fills.forEach((fill, i) => {
          const pct = PCT_VALUES[i] ?? 0;
          fill.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
          fill.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - pct / 100));
        });
      } else {
        let played = false;
        const ioCircles = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting || played) return;
            played = true;
            animateCircles();
            ioCircles.disconnect();
          });
        }, { threshold: 0.2, rootMargin: '0px 0px -5% 0px' });
        ioCircles.observe(modaliSection);
      }
    }
  
  })();