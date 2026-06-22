/* ============================================================
   MIO — main.js  (Étape 10 — version finale)
   ============================================================ */

/* ----------------------------------------------------------
   1. LOADER — masqué après 1 seconde
   ---------------------------------------------------------- */
   (function () {
    const loader = document.getElementById('page-loader');
    if (!loader) return;
  
    function hideLoader() {
      loader.classList.add('is-hidden');
      // retire du DOM après la transition pour ne pas bloquer les clics
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }
  
    // 1 seconde mini + attente DOMContentLoaded
    const t0 = performance.now();
    function onReady() {
      const elapsed = performance.now() - t0;
      const remaining = Math.max(0, 1000 - elapsed);
      setTimeout(hideLoader, remaining);
    }
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', onReady);
    } else {
      onReady();
    }
  })();
  
  /* ----------------------------------------------------------
     2. DARK MODE — toggle + localStorage
     ---------------------------------------------------------- */
  (function () {
    const btn = document.getElementById('dark-mode-toggle');
    if (!btn) return;
  
    const STORAGE_KEY = 'mio-theme';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      const isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Désactiver le mode sombre' : 'Activer le mode sombre');
    }
  
    // Lecture priorité : localStorage > préférence système
    const saved = localStorage.getItem(STORAGE_KEY);
    const initial = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);
  
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) { /* private browsing */ }
    });
  })();
  
  /* ----------------------------------------------------------
     3. BOUTON RETOUR EN HAUT
     ---------------------------------------------------------- */
  (function () {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
  
    const THRESHOLD = 300;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    function update() {
      const show = window.scrollY > THRESHOLD;
      // On ne retire pas l'attribut hidden complètement : on garde l'élément
      // visible via CSS (opacity + pointer-events) pour animer correctement
      if (show) {
        btn.removeAttribute('hidden');
      } else {
        btn.setAttribute('hidden', '');
      }
    }
  
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => { update(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
  
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      // remet le focus sur le lien logo pour l'accessibilité
      document.querySelector('.nav__logo')?.focus({ preventScroll: true });
    });
  
    update(); // état initial
  })();
  
  /* ----------------------------------------------------------
     4. NAVBAR — scroll spy
     ---------------------------------------------------------- */
  (function () {
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelectorAll('.nav__link[data-section]');

    const sectionIds = [
      'accueil', 'filiere', 'programme', 'equipe',
      'actualites', 'partenariats', 'faq', 'contact',
    ];

    function setActiveLink(activeId) {
      navLinks.forEach(link => {
        link.classList.toggle('nav__link--active', link.getAttribute('data-section') === activeId);
      });
    }

    function getScrollSpyTarget() {
      const offset = (header ? header.offsetHeight : 64) + 32;
      const y = window.scrollY + offset;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top + window.scrollY <= y) current = id;
      }
      return current;
    }

    let ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setActiveLink(getScrollSpyTarget());
          ticking = false;
        });
        ticking = true;
      }
    }

    const pageActive = document.body.dataset.navActive;

    if (pageActive) {
      setActiveLink(pageActive);
    } else if (header) {
      setActiveLink(getScrollSpyTarget());
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', () => { setActiveLink(getScrollSpyTarget()); });
    }

    // Ferme le menu mobile au clic sur un lien
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (navToggle) navToggle.checked = false;
        if (pageActive) return;
        requestAnimationFrame(() => {
          setActiveLink(link.getAttribute('data-section') || '');
        });
      });
    });

    document.querySelector('.nav__logo')?.addEventListener('click', () => {
      if (navToggle) navToggle.checked = false;
    });

    window.addEventListener('hashchange', () => {
      if (pageActive) return;
      const id = window.location.hash.replace(/^#/, '');
      if (id && sectionIds.includes(id)) setActiveLink(id);
    });
  })();
  
  /* ----------------------------------------------------------
     5. COMPTEURS ANIMÉS + SCROLL REVEAL (cartes)
     ---------------------------------------------------------- */
  (function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  
    function animateCounter(el, target, duration) {
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = String(Math.round(target * easeOutCubic(t)));
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = String(target);
      }
      requestAnimationFrame(frame);
    }
  
    const counterRoot = document.querySelector('[data-counter-section]');
    if (counterRoot) {
      const counters = counterRoot.querySelectorAll('[data-counter]');
      function runCounters() {
        counters.forEach(el => {
          const target = Number(el.getAttribute('data-target'));
          if (Number.isNaN(target)) return;
          if (reduceMotion) { el.textContent = String(target); return; }
          animateCounter(el, target, 1300);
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
        }, { threshold: 0.25, rootMargin: '0px 0px -5% 0px' });
        io.observe(counterRoot);
      }
    }
  
    // Scroll reveal pour les cartes
    const revealEls = document.querySelectorAll(
      '.filiere-card[data-reveal], .equipe-card[data-reveal], .actualite-card[data-reveal], .stage-card[data-reveal], .why-card[data-reveal]'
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
  
  /* ----------------------------------------------------------
     6. PROGRAMME — onglets + révélation timeline
     ---------------------------------------------------------- */
  (function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mqDesktop = window.matchMedia('(min-width: 901px)');
    const tabs   = document.querySelectorAll('.programme-tab[data-programme-year]');
    const panels = document.querySelectorAll('.programme-step[data-programme-panel]');
  
    function syncTabsFromYear(year) {
      tabs.forEach(tab => tab.setAttribute('aria-selected', tab.dataset.programmeYear === year ? 'true' : 'false'));
    }
  
    function getSelectedYear() {
      return document.querySelector('.programme-tab[aria-selected="true"]')?.dataset.programmeYear || 'l1';
    }
  
    function setMobilePanelsVisible(activeYear) {
      panels.forEach(panel => {
        panel.toggleAttribute('hidden', panel.getAttribute('data-programme-panel') !== activeYear);
      });
    }
  
    function applyLayoutMode() {
      if (!panels.length || !tabs.length) return;
      if (mqDesktop.matches) {
        panels.forEach(p => p.removeAttribute('hidden'));
      } else {
        setMobilePanelsVisible(getSelectedYear());
      }
    }
  
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const year = tab.dataset.programmeYear;
        if (!year) return;
        syncTabsFromYear(year);
        if (mqDesktop.matches) {
          const panel = document.getElementById(`programme-panel-${year}`);
          panel?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
          panel?.focus({ preventScroll: true });
        } else {
          setMobilePanelsVisible(year);
        }
      });
    });
  
    mqDesktop.addEventListener('change', applyLayoutMode);
    applyLayoutMode();
  
    const steps = document.querySelectorAll('.programme-step[data-reveal]');
    if (steps.length && !reduceMotion) {
      const ioProg = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || entry.target.hasAttribute('hidden')) return;
          entry.target.classList.add('is-visible');
          ioProg.unobserve(entry.target);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
      steps.forEach(el => ioProg.observe(el));
    } else {
      steps.forEach(el => el.classList.add('is-visible'));
    }
  })();
  
  /* ----------------------------------------------------------
     7. PARTENAIRES — carousel automatique
     ---------------------------------------------------------- */
  (function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slider = document.querySelector('[data-partners-slider]');
    const track  = document.querySelector('[data-partners-track]');
    if (!slider || !track || reduceMotion) return;
  
    const originals = Array.from(track.children);
    if (!originals.length) return;
  
    originals.forEach(item => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  
    let offset = 0, loopWidth = 0, lastTime = 0, isPaused = false;
    const speed = 42;
  
    function measure() {
      const gap = parseFloat(window.getComputedStyle(track).columnGap || '0');
      loopWidth = originals.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0)
                + gap * originals.length;
    }
  
    function tick(now) {
      if (!lastTime) lastTime = now;
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      if (!isPaused && loopWidth > 0) {
        offset = (offset + speed * delta) % loopWidth;
        track.style.transform = `translate3d(${-offset}px,0,0)`;
      }
      requestAnimationFrame(tick);
    }
  
    slider.addEventListener('mouseenter',  () => { isPaused = true;  });
    slider.addEventListener('mouseleave',  () => { isPaused = false; });
    slider.addEventListener('focusin',     () => { isPaused = true;  });
    slider.addEventListener('focusout',    () => { isPaused = false; });
  
    window.addEventListener('resize', measure);
    measure();
    requestAnimationFrame(tick);
  })();
  
  /* ----------------------------------------------------------
     8. FAQ — accordéon animé
     ---------------------------------------------------------- */
  (function () {
    const root = document.querySelector('[data-faq-accordion]');
    if (!root) return;
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = root.querySelectorAll('.faq-item');
  
    function getParts(item) {
      return {
        btn:   item.querySelector('.faq-item__trigger'),
        panel: item.querySelector('.faq-item__panel'),
        inner: item.querySelector('.faq-item__inner'),
      };
    }
  
    function closeItem(item) {
      const { btn, panel, inner } = getParts(item);
      if (!btn || !panel || !inner) return;
      btn.setAttribute('aria-expanded', 'false');
      item.classList.remove('is-open');
      if (reduceMotion) { panel.setAttribute('hidden', ''); panel.style.maxHeight = ''; return; }
      panel.style.maxHeight = `${inner.scrollHeight}px`;
      void panel.offsetHeight;
      requestAnimationFrame(() => { panel.style.maxHeight = '0px'; });
    }
  
    function openItem(item) {
      const { btn, panel, inner } = getParts(item);
      if (!btn || !panel || !inner) return;
      btn.setAttribute('aria-expanded', 'true');
      item.classList.add('is-open');
      panel.removeAttribute('hidden');
      if (reduceMotion) { panel.style.maxHeight = 'none'; return; }
      panel.style.maxHeight = '0px';
      void panel.offsetHeight;
      requestAnimationFrame(() => { panel.style.maxHeight = `${inner.scrollHeight}px`; });
    }
  
    items.forEach(item => {
      const { panel, inner } = getParts(item);
      if (!panel || !inner) return;
      panel.style.maxHeight = '0px';
  
      panel.addEventListener('transitionend', e => {
        if (e.propertyName !== 'max-height') return;
        if (item.classList.contains('is-open')) {
          panel.style.maxHeight = 'none';
        } else {
          panel.setAttribute('hidden', '');
          panel.style.maxHeight = '';
        }
      });
  
      const btn = item.querySelector('.faq-item__trigger');
      btn?.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        if (expanded) { closeItem(item); return; }
        items.forEach(other => { if (other !== item && other.classList.contains('is-open')) closeItem(other); });
        openItem(item);
      });
    });
  })();
  
  /* ----------------------------------------------------------
     9. FORMULAIRE DE CONTACT — validation + confirmation simulée
     ---------------------------------------------------------- */
  (function () {
    const form       = document.getElementById('contact-form');
    const successEl  = document.getElementById('contact-success');
    const newMsgBtn  = document.getElementById('contact-new-message');
    if (!form || !successEl) return;
  
    const fields = {
      name:    { input: document.getElementById('contact-name'),    error: document.getElementById('contact-name-error') },
      email:   { input: document.getElementById('contact-email'),   error: document.getElementById('contact-email-error') },
      phone:   { input: document.getElementById('contact-phone'),   error: document.getElementById('contact-phone-error') },
      subject: { input: document.getElementById('contact-subject'), error: document.getElementById('contact-subject-error') },
      message: { input: document.getElementById('contact-message'), error: document.getElementById('contact-message-error') },
    };
  
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
    const wrap = input => input?.closest('.form-field');
  
    function clearErr(key) {
      const { input, error } = fields[key];
      if (!input || !error) return;
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      wrap(input)?.classList.remove('form-field--error');
    }
  
    function setErr(key, msg) {
      const { input, error } = fields[key];
      if (!input || !error) return;
      error.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
      wrap(input)?.classList.add('form-field--error');
    }
  
    function clearAll() { Object.keys(fields).forEach(clearErr); }
  
    function validatePhone(v) {
      const t = v.trim();
      if (!t) return true;
      const d = t.replace(/\D/g, '');
      return d.length >= 8 && d.length <= 15;
    }
  
    function validate() {
      let ok = true;
  
      const name = fields.name.input?.value.trim() || '';
      if (name.length < 2) { setErr('name', 'Indiquez votre nom (au moins 2 caractères).'); ok = false; }
      else clearErr('name');
  
      const email = fields.email.input?.value.trim() || '';
      if (!email)               { setErr('email', "L'adresse e-mail est obligatoire."); ok = false; }
      else if (!emailRe.test(email)) { setErr('email', 'Indiquez une adresse e-mail valide.'); ok = false; }
      else clearErr('email');
  
      if (!validatePhone(fields.phone.input?.value || '')) {
        setErr('phone', 'Numéro invalide : utilisez le format +221 77 … ou laissez vide.');
        ok = false;
      } else clearErr('phone');
  
      if (!fields.subject.input?.value) { setErr('subject', 'Veuillez sélectionner un sujet.'); ok = false; }
      else clearErr('subject');
  
      const msg = fields.message.input?.value.trim() || '';
      if (msg.length < 10) { setErr('message', 'Le message doit contenir au moins 10 caractères.'); ok = false; }
      else clearErr('message');
  
      return ok;
    }
  
    Object.keys(fields).forEach(key => {
      fields[key].input?.addEventListener('input',  () => clearErr(key));
      fields[key].input?.addEventListener('change', () => { if (key === 'subject' || key === 'phone') clearErr(key); });
    });
  
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) {
        // Focus sur le premier champ en erreur
        const firstError = form.querySelector('[aria-invalid="true"]');
        firstError?.focus();
        return;
      }
      form.setAttribute('hidden', '');
      successEl.removeAttribute('hidden');
      successEl.setAttribute('tabindex', '-1');
      successEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      successEl.focus({ preventScroll: true });
    });
  
    newMsgBtn?.addEventListener('click', () => {
      form.reset();
      clearAll();
      successEl.setAttribute('hidden', '');
      form.removeAttribute('hidden');
      fields.name.input?.focus();
    });
  })();