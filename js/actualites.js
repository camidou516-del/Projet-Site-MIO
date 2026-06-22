/* ============================================================
   actualites.js — Filtres, scroll reveal, newsletter
   ============================================================ */

   (function () {
    'use strict';
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    /* ----------------------------------------------------------
       SCROLL REVEAL — cartes actualités
       ---------------------------------------------------------- */
    const revealCards = document.querySelectorAll('.actu-card[data-reveal]');
  
    if (revealCards.length && !reduceMotion) {
      const ioReveal = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          // Ne révéler que si le parent n'est pas masqué par le filtre
          if (!entry.target.closest('.actu-item.is-hidden')) {
            entry.target.classList.add('is-visible');
          }
          ioReveal.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      revealCards.forEach(card => ioReveal.observe(card));
    } else {
      revealCards.forEach(card => card.classList.add('is-visible'));
    }
  
    /* ----------------------------------------------------------
       FILTRES — par catégorie
       ---------------------------------------------------------- */
    const filterBtns = document.querySelectorAll('.actu-filter[data-filter]');
    const actuItems  = document.querySelectorAll('.actu-item[data-category]');
    const emptyMsg   = document.getElementById('actu-empty');
    const grid       = document.getElementById('actu-grid');
  
    // Calcul des compteurs par catégorie
    const counts = {};
    actuItems.forEach(item => {
      const cat = item.getAttribute('data-category');
      counts[cat] = (counts[cat] || 0) + 1;
    });
  
    // Injecter les comptes dans les boutons
    filterBtns.forEach(btn => {
      const cat = btn.getAttribute('data-filter');
      const countEl = btn.querySelector('.actu-filter__count');
      if (countEl) {
        if (cat === 'tous') {
          countEl.textContent = String(actuItems.length);
        } else {
          countEl.textContent = String(counts[cat] || 0);
        }
      }
    });
  
    function applyFilter(activeFilter) {
      let visible = 0;
  
      actuItems.forEach(item => {
        const cat = item.getAttribute('data-category');
        const show = activeFilter === 'tous' || cat === activeFilter;
  
        if (show) {
          item.classList.remove('is-hidden');
          visible++;
          // Re-reveal si pas encore visible
          const card = item.querySelector('.actu-card[data-reveal]');
          if (card && !card.classList.contains('is-visible') && !reduceMotion) {
            // Déclenche la visibilité après un court délai pour l'animation
            requestAnimationFrame(() => card.classList.add('is-visible'));
          }
        } else {
          item.classList.add('is-hidden');
        }
      });
  
      // Message vide
      if (emptyMsg) {
        emptyMsg.hidden = visible > 0;
      }
  
      // Announce au lecteur d'écran
      if (grid) {
        grid.setAttribute('aria-label', `Actualités filtrées — ${visible} résultat${visible > 1 ? 's' : ''}`);
      }
    }
  
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Désactiver tous
        filterBtns.forEach(b => {
          b.classList.remove('actu-filter--active');
          b.setAttribute('aria-pressed', 'false');
        });
        // Activer le cliqué
        btn.classList.add('actu-filter--active');
        btn.setAttribute('aria-pressed', 'true');
  
        const filter = btn.getAttribute('data-filter');
        applyFilter(filter);
      });
    });
  
    // Init : afficher tout
    applyFilter('tous');
  
    /* ----------------------------------------------------------
       NEWSLETTER — validation + confirmation simulée
       ---------------------------------------------------------- */
    const form       = document.getElementById('newsletter-form');
    const emailInput = document.getElementById('newsletter-email');
    const errorEl    = document.getElementById('newsletter-error');
    const successEl  = document.getElementById('newsletter-success');
  
    if (!form || !emailInput || !errorEl || !successEl) return;
  
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
    function showError(msg) {
      errorEl.textContent = msg;
      emailInput.setAttribute('aria-invalid', 'true');
      emailInput.closest('.newsletter__field').style.borderColor = '#c53030';
    }
  
    function clearError() {
      errorEl.textContent = '';
      emailInput.removeAttribute('aria-invalid');
      emailInput.closest('.newsletter__field').style.borderColor = '';
    }
  
    emailInput.addEventListener('input', clearError);
  
    form.addEventListener('submit', e => {
      e.preventDefault();
      const val = emailInput.value.trim();
  
      if (!val) {
        showError("Veuillez saisir votre adresse e-mail.");
        emailInput.focus();
        return;
      }
  
      if (!emailRe.test(val)) {
        showError("Adresse e-mail invalide. Vérifiez le format (ex: vous@email.com).");
        emailInput.focus();
        return;
      }
  
      clearError();
  
      // Simuler l'envoi
      form.setAttribute('hidden', '');
      successEl.removeAttribute('hidden');
      successEl.focus();
    });
  
  })();