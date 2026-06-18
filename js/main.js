/* =========================================================
   Aesthetic Fitness Factory — Interactions
   ========================================================= */
(() => {
  'use strict';

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader && preloader.classList.add('hidden'), 600);
  });
  // hide preloader fallback after 2.5s in case load event is slow
  setTimeout(() => preloader && preloader.classList.add('hidden'), 2500);

  /* ---------- NAV — scroll state + mobile ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  // assign stagger index per grid
  document.querySelectorAll('.services__grid, .why__grid, .steps, .gallery__grid')
    .forEach(grid => {
      [...grid.children].forEach((child, i) => child.style.setProperty('--i', i));
    });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -80px 0px', threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- COUNTERS ---------- */
  const counters = document.querySelectorAll('.counter strong[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const el = en.target;
        const target = parseInt(el.dataset.count, 10) || 0;
        const duration = 1800;
        const start = performance.now();
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        const step = (now) => {
          const p = Math.min(1, (now - start) / duration);
          el.textContent = Math.floor(target * ease(p)).toLocaleString();
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = target.toLocaleString();
        };
        requestAnimationFrame(step);
        countObserver.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => countObserver.observe(c));

  /* ---------- MAGNETIC BUTTONS ---------- */
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      btn.style.setProperty('--mx', x + 'px');
      btn.style.setProperty('--my', y + 'px');
      const dx = (x - r.width / 2) / r.width;
      const dy = (y - r.height / 2) / r.height;
      btn.style.transform = `translate(${dx * 8}px, ${dy * 6}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* ---------- TESTIMONIALS SCROLLER ---------- */
  const tTrack = document.getElementById('tTrack');
  const tPrev = document.getElementById('tPrev');
  const tNext = document.getElementById('tNext');
  const scrollByStep = (dir) => {
    if (!tTrack) return;
    const card = tTrack.querySelector('.t-card');
    const w = card ? card.offsetWidth + 18 : 320;
    tTrack.scrollBy({ left: dir * w, behavior: 'smooth' });
  };
  tPrev && tPrev.addEventListener('click', () => scrollByStep(-1));
  tNext && tNext.addEventListener('click', () => scrollByStep(1));

  // auto-scroll testimonials (pause on hover)
  if (tTrack) {
    let autoTimer;
    const startAuto = () => {
      stopAuto();
      autoTimer = setInterval(() => {
        const atEnd = tTrack.scrollLeft + tTrack.clientWidth >= tTrack.scrollWidth - 4;
        if (atEnd) tTrack.scrollTo({ left: 0, behavior: 'smooth' });
        else scrollByStep(1);
      }, 4500);
    };
    const stopAuto = () => clearInterval(autoTimer);
    tTrack.addEventListener('mouseenter', stopAuto);
    tTrack.addEventListener('mouseleave', startAuto);
    startAuto();
  }

  /* ---------- GALLERY LIGHTBOX ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbClose = document.getElementById('lbClose');
  document.querySelectorAll('[data-lightbox]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      lbImg.src = a.getAttribute('href');
      lbImg.alt = a.querySelector('img')?.alt || '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });
  const closeLb = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  lbClose && lbClose.addEventListener('click', closeLb);
  lb && lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  /* ---------- LEAD FORM (front-end only — opens WhatsApp) ---------- */
  const form = document.getElementById('leadForm');
  const formSuccess = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name || !data.phone) {
        alert('Please add your name and phone number.');
        return;
      }
      const msg = encodeURIComponent(
`Hi Aesthetic Fitness Factory,
I'd like to enquire about joining.
Name: ${data.name}
Phone: ${data.phone}
Branch: ${data.branch}
Goal: ${data.goal}
Note: ${data.message || '-'}`);
      // Show inline success, then open WhatsApp in new tab
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        window.open(`https://wa.me/918248505455?text=${msg}`, '_blank', 'noopener');
      }, 400);
      form.reset();
    });
  }

  /* ---------- FOOTER YEAR ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* Hero is intentionally static — no scroll parallax to prevent jitter / shake. */

  /* ---------- ACTIVE NAV LINK ---------- */
  const sections = ['about','founder','services','results','gallery','contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  const navAnchors = document.querySelectorAll('.nav__links a');
  const setActive = (id) => {
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + id);
    });
  };
  if ('IntersectionObserver' in window) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) setActive(en.target.id);
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => navIo.observe(s));
  }

})();
