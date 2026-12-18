(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */

  const preloader = document.querySelector('.preloader');

  const hidePreloader = () => {
    if (!preloader) return;
    preloader.classList.add('is-done');
    preloader.addEventListener('transitionend', () => preloader.remove(), { once: true });
  };

  if (prefersReduced || document.readyState === 'complete') {
    hidePreloader();
  } else {
    window.addEventListener('load', () => setTimeout(hidePreloader, 350));
    setTimeout(hidePreloader, 2600);
  }

  /* ---------- Header scroll state ---------- */

  const header = document.getElementById('header');

  const onHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  onHeaderScroll();
  window.addEventListener('scroll', onHeaderScroll, { passive: true });

  /* ---------- Scroll progress ---------- */

  const progressBar = document.getElementById('progressBar');

  if (progressBar) {
    let progressTicking = false;
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressBar.style.transform = `scaleX(${Math.min(Math.max(p, 0), 1)})`;
    };
    updateProgress();
    window.addEventListener('scroll', () => {
      if (progressTicking) return;
      progressTicking = true;
      requestAnimationFrame(() => {
        updateProgress();
        progressTicking = false;
      });
    }, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  /* ---------- Mobile nav ---------- */

  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const closeNav = () => {
    if (!burger || !nav) return;
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
  }

  /* ---------- Hero parallax ---------- */

  const heroImg = document.querySelector('.hero__img');

  if (heroImg && !prefersReduced) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          heroImg.style.transform = `translateY(${y * 0.18}px) scale(1)`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Card image parallax ---------- */

  const parallaxImgs = [...document.querySelectorAll('.mcard__media img')];

  if (parallaxImgs.length && !prefersReduced) {
    let parallaxTicking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxImgs.forEach((img) => {
        const frame = img.parentElement.getBoundingClientRect();
        if (frame.bottom < -80 || frame.top > vh + 80) return;
        const progress = (frame.top + frame.height / 2 - vh / 2) / vh;
        img.style.setProperty('--py', `${(progress * -26).toFixed(1)}px`);
      });
    };
    updateParallax();
    window.addEventListener('scroll', () => {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(() => {
        updateParallax();
        parallaxTicking = false;
      });
    }, { passive: true });
    window.addEventListener('resize', updateParallax, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */

  const revealItems = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...(el.parentElement?.children || [])].filter((n) =>
          n.hasAttribute && n.hasAttribute('data-reveal')
        );
        el.style.setProperty('--rd', String(Math.min(siblings.indexOf(el), 5)));
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Counters ---------- */

  const counters = document.querySelectorAll('[data-count]');

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1600;

    if (prefersReduced) {
      el.textContent = target.toLocaleString('ru-RU', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      const value = target * eased;
      el.textContent = value.toLocaleString('ru-RU', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Custom cursor ---------- */

  const cursor = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursor && ring && finePointer && !prefersReduced) {
    let cx = -100, cy = -100, rx = -100, ry = -100;
    let rafId = null;

    const render = () => {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    window.addEventListener('mousemove', (e) => {
      cx = e.clientX;
      cy = e.clientY;
    }, { passive: true });

    const hoverables = document.querySelectorAll('a, button, .mcard');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
      ring.style.opacity = '1';
    });
  }
})();
