/* =================================================
   Fresh Locker — Landing Page Scripts
   ================================================= */
(() => {
  'use strict';

  /* =====================================================
     0. Word-by-word reveal: split .reveal-words
     ===================================================== */
  const revealEls = document.querySelectorAll('.reveal-words');
  revealEls.forEach((el) => {
    // Process text nodes + <br> to preserve line breaks
    const fragments = [];
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const words = node.textContent.split(/\s+/).filter(Boolean);
        words.forEach((w) => fragments.push({ type: 'word', value: w }));
      } else if (node.nodeName === 'BR') {
        fragments.push({ type: 'br' });
      }
    });

    el.innerHTML = '';
    let wordIdx = 0;
    fragments.forEach((f) => {
      if (f.type === 'br') {
        el.appendChild(document.createElement('br'));
      } else {
        const mask = document.createElement('span');
        mask.className = 'word-mask';
        const inner = document.createElement('span');
        inner.className = 'word-inner';
        inner.textContent = f.value;
        inner.style.transitionDelay = (wordIdx * 60) + 'ms';
        mask.appendChild(inner);
        el.appendChild(mask);
        el.appendChild(document.createTextNode(' '));
        wordIdx++;
      }
    });
  });

  const cursor = document.querySelector('.custom-cursor');

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

  /* =====================================================
     1. GNB visibility — hidden by default,
        appears on hover (0-145px) or on every snap.
     ===================================================== */
  const gnb = document.getElementById('gnb');
  const HOVER_ZONE = 145;
  const HIDE_DELAY = 2200;
  let hideTimer = null;
  let currentSection = 1;
  let pointerInHoverZone = false;

  const showGnb = () => {
    gnb.setAttribute('data-visible', 'true');
    clearTimeout(hideTimer);
  };
  const hideGnbNow = () => {
    if (pointerInHoverZone) return;
    gnb.setAttribute('data-visible', 'false');
  };
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    if (pointerInHoverZone) return;
    hideTimer = setTimeout(hideGnbNow, HIDE_DELAY);
  };

  /* =====================================================
     2. Section tracking + dots + dark/light dot inversion
     ===================================================== */
  const sections = document.querySelectorAll('.section');
  const sectionDots = document.getElementById('sectionDots');
  const dots = document.querySelectorAll('.section-dots .dot');

  // Sections with dark background — dots should invert
  const darkSections = new Set(['section-1']);

  const setActiveDot = (n) => {
    dots.forEach((dot) => {
      const matches = parseInt(dot.dataset.section, 10) === n;
      dot.classList.toggle('active', matches);
    });
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        const id = entry.target.id;
        if (!id) return;
        const n = parseInt(id.replace('section-', ''), 10);
        if (Number.isNaN(n)) return;
        currentSection = n;
        setActiveDot(n);

        // Invert dot colour on dark hero/CTA sections
        if (sectionDots) {
          sectionDots.classList.toggle('on-dark', darkSections.has(id));
        }

        // GNB appears on every magnetic snap, then auto-hides
        showGnb();
        scheduleHide();
      }
    });
  }, { threshold: [0.5] });

  sections.forEach((s) => sectionObserver.observe(s));

  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(dot.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* GNB hover triggers — show whenever pointer is in 0-145px zone */
  document.addEventListener('mousemove', (e) => {
    const inZone = e.clientY <= HOVER_ZONE;
    pointerInHoverZone = inZone;
    if (inZone) {
      showGnb();
    } else {
      scheduleHide();
    }
  });

  document.addEventListener('mouseleave', () => {
    pointerInHoverZone = false;
    scheduleHide();
  });

  gnb.addEventListener('mouseenter', () => {
    pointerInHoverZone = true;
    showGnb();
  });
  gnb.addEventListener('mouseleave', () => {
    scheduleHide();
  });

  let lastWheelAt = 0;
  document.addEventListener('wheel', (e) => {
    if (e.deltaY < 0) {
      const now = Date.now();
      if (now - lastWheelAt > 120) {
        showGnb();
        scheduleHide();
        lastWheelAt = now;
      }
    }
  }, { passive: true });

  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    const deltaY = e.touches[0].clientY - touchStartY;
    if (deltaY > 20) { showGnb(); scheduleHide(); }
  }, { passive: true });

  /* =====================================================
     3. Top scroll progress bar
     ===================================================== */
  const progressBar = document.getElementById('scrollProgress');
  const updateProgress = () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight =
      (document.documentElement.scrollHeight || document.body.scrollHeight) -
      document.documentElement.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (progressBar) progressBar.style.setProperty('--progress', pct + '%');
  };
  document.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* =====================================================
     4. Hamburger / mobile menu
     ===================================================== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const open = !hamburger.classList.contains('active');
    hamburger.classList.toggle('active', open);
    mobileMenu.classList.toggle('active', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* =====================================================
     5. Reveal on scroll
     ===================================================== */
  const revealTargets = document.querySelectorAll(
    '.fade-in, .zoom-in, .stagger-children, .reveal-words'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('visible'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach((el) => revealObserver.observe(el));

  /* =====================================================
     6. Number count-up — [data-count]
     ===================================================== */
  const countEls = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimal || '0', 10);
      const duration = 1400;
      const start = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const v = target * eased;
        el.textContent = decimals > 0
          ? (v / Math.pow(10, decimals)).toFixed(decimals)
          : Math.round(v).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });

  countEls.forEach((el) => countObserver.observe(el));

  /* =====================================================
     7. Section 4 — How it Works (1 section, 4 cycling steps)
     ===================================================== */
  const hiwPanes      = document.querySelectorAll('.hiw-pane');
  const hiwBackPhones = document.querySelectorAll('.hiw-phone-back');
  const hiwFrontPhone = document.querySelector('.hiw-phone-front');
  const hiwFill       = document.getElementById('hiwFill');
  const slotUnits     = document.getElementById('slotUnits');
  const section4El    = document.getElementById('section-4');

  const HIW_TOTAL    = 4;
  const HIW_INTERVAL = 7800;
  // Progress bar advances by tab — step 1 = 25%, ..., step 4 = 100%.
  const HIW_PCT      = [25, 50, 75, 100];
  let hiwCurrent = 0;
  let hiwTimer   = null;

  const setHiwStep = (n) => {
    n = ((n % HIW_TOTAL) + HIW_TOTAL) % HIW_TOTAL;
    const prev = hiwCurrent;
    hiwCurrent = n;

    // Slot-machine: each digit span is 1em tall, slide by -n em
    if (slotUnits) slotUnits.style.transform = `translateY(-${n}em)`;
    if (section4El) section4El.dataset.tab = String(n);

    hiwPanes.forEach((pane, i) => pane.classList.toggle('active', i === n));
    hiwBackPhones.forEach((img, i) => img.classList.toggle('active', i === n));
    if (hiwFrontPhone) hiwFrontPhone.classList.toggle('active', n === 0);

    if (hiwFill) {
      // Each step fills its own quarter: step1 = 0→25%, step2 = 25→50%, …, step4 = 75→100%.
      // Snap fill to the START of the new quarter without transition, then animate to the END.
      const startPct = n === 0 ? 0 : HIW_PCT[n - 1];
      const endPct   = HIW_PCT[n];

      hiwFill.style.transition = 'none';
      hiwFill.style.width = startPct + '%';
      // Force reflow so the snap takes effect before re-enabling the transition
      void hiwFill.offsetWidth;
      hiwFill.style.transition = `width ${HIW_INTERVAL}ms linear`;
      hiwFill.style.width = endPct + '%';
    }
  };

  const startHiwTimer = () => {
    clearInterval(hiwTimer);
    hiwTimer = setInterval(() => setHiwStep(hiwCurrent + 1), HIW_INTERVAL);
  };

  document.addEventListener('keydown', (e) => {
    if (currentSection !== 4) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      setHiwStep(hiwCurrent + 1); startHiwTimer();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      setHiwStep(hiwCurrent - 1); startHiwTimer();
    }
  });

  // Manual prev/next buttons (glass-morphism circles next to progress bar)
  const hiwPrevBtn = document.querySelector('.hiw-nav-prev');
  const hiwNextBtn = document.querySelector('.hiw-nav-next');
  if (hiwPrevBtn) hiwPrevBtn.addEventListener('click', () => { setHiwStep(hiwCurrent - 1); startHiwTimer(); });
  if (hiwNextBtn) hiwNextBtn.addEventListener('click', () => { setHiwStep(hiwCurrent + 1); startHiwTimer(); });

  if (slotUnits) {
    // Initialize visuals at step 0 but DO NOT start the cycling timer yet.
    // The timer only starts when section-4 enters the viewport, so users
    // always see step 01 first regardless of how long it took them to scroll here.
    setHiwStep(0);
  }

  /* Always-start-at-step-01 behavior:
     - On entering section-4 (≥50% visible), reset to step 0 and start the cycle timer.
     - On leaving section-4, clear the timer so re-entry starts fresh from step 01 again.
     A boolean latch (`hiwSectionActive`) prevents repeated resets while the
     section is settling against the snap point (small intersectionRatio jitter). */
  if (section4El) {
    let hiwSectionActive = false;
    const hiwSectionObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const nowActive = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (nowActive && !hiwSectionActive) {
          hiwSectionActive = true;
          setHiwStep(0);
          startHiwTimer();
        } else if (!nowActive && hiwSectionActive) {
          hiwSectionActive = false;
          clearInterval(hiwTimer);
          hiwTimer = null;
        }
      });
    }, { threshold: [0.5] });
    hiwSectionObs.observe(section4El);
  }

  /* =====================================================
     8. Section 9 — Before/After comparison sliders (kept)
     ===================================================== */
  document.querySelectorAll('[data-slider]').forEach((box) => {
    const handle = box.querySelector('.comp-handle');
    let dragging = false;

    const setPos = (clientX) => {
      const rect = box.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      box.style.setProperty('--pos', pct + '%');
    };

    const startDrag = (e) => { dragging = true; e.preventDefault(); };
    const onDrag = (e) => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      setPos(x);
    };
    const endDrag = () => { dragging = false; };

    handle.addEventListener('mousedown', startDrag);
    handle.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('touchmove', onDrag, { passive: false });
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);

    box.addEventListener('click', (e) => {
      if (e.target === handle) return;
      setPos(e.clientX);
    });
  });

  /* =====================================================
     9. Section 9 — Gallery hover expand
     ===================================================== */
  const gallery = document.getElementById('gallery');
  if (gallery) {
    const items = Array.from(gallery.querySelectorAll('.gallery-item'));
    const othersCount = items.length - 1;
    const otherGrow = (70 / othersCount).toFixed(3);
    const HOVER_GROW = 30;

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        items.forEach((el) => {
          if (el === item) {
            el.style.flexGrow = String(HOVER_GROW);
            el.style.transform = 'scale(1.06)';
            el.style.zIndex = '3';
            el.style.boxShadow = '0 16px 42px rgba(0, 0, 0, 0.14)';
          } else {
            el.style.flexGrow = otherGrow;
            el.style.transform = 'scale(0.95)';
            el.style.zIndex = '1';
            el.style.boxShadow = '';
          }
        });
      });
    });

    gallery.addEventListener('mouseleave', () => {
      items.forEach((el) => {
        el.style.flexGrow = '';
        el.style.transform = '';
        el.style.zIndex = '';
        el.style.boxShadow = '';
      });
    });
  }

  /* =====================================================
     10. CO₂ counter — real-time increment
     ===================================================== */
  const counterEl = document.getElementById('counterValue');
  let counterValue = 249041;

  const renderCounter = () => {
    if (!counterEl) return;
    counterEl.textContent = counterValue.toLocaleString('en-US');
    counterEl.classList.remove('tick');
    void counterEl.offsetWidth;
    counterEl.classList.add('tick');
  };

  const tickCounter = () => {
    counterValue += 1;
    renderCounter();
    const next = 380 + Math.random() * 1100;
    setTimeout(tickCounter, next);
  };

  if (counterEl) {
    renderCounter();
    setTimeout(tickCounter, 1500);
  }

  /* =====================================================
     11. Magnetic buttons
     ===================================================== */
  const MAG_STRENGTH = 0.22;
  const MAG_RADIUS = 110;

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MAG_RADIUS) {
        btn.style.transform = `translate(${dx * MAG_STRENGTH}px, ${dy * MAG_STRENGTH}px)`;
      }
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });

  /* =====================================================
     12. Back to top
     ===================================================== */
  const btnTop = document.getElementById('btnTop');
  if (btnTop) {
    btnTop.addEventListener('click', () => {
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =====================================================
     12b. Verified Freshness — animate graph fill on view
     ===================================================== */
  const metricCards = document.querySelectorAll('.metric-card');
  if (metricCards.length) {
    const metricObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          metricObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    metricCards.forEach((c) => metricObs.observe(c));
  }

  /* =====================================================
     13. Section 9 — Live Logistics Tracker
     ===================================================== */
  const trackerPath = document.getElementById('trackerPath');
  const trackerVehicle = document.getElementById('trackerVehicle');
  const trackerClock = document.getElementById('trackerClock');
  const trackerFeed = document.getElementById('trackerFeed');

  if (trackerPath && trackerVehicle) {
    const totalLen = trackerPath.getTotalLength();
    let t = 0;
    const animateVehicle = () => {
      t = (t + 0.0028) % 1;
      const pt = trackerPath.getPointAtLength(t * totalLen);
      trackerVehicle.setAttribute('cx', pt.x);
      trackerVehicle.setAttribute('cy', pt.y);
      requestAnimationFrame(animateVehicle);
    };
    animateVehicle();
  }

  if (trackerClock) {
    const tickClock = () => {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      trackerClock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  if (trackerFeed) {
    const sampleEvents = [
      { tag: '수확',     cls: 'tfeed-tag-harvest', text: '스마트팜 #02 · 미니 청경채 240kg' },
      { tag: '출발',     cls: 'tfeed-tag-route',   text: '평택 #07 → 광화문 허브' },
      { tag: '패킹 완료', cls: 'tfeed-tag-pack',    text: '분당 허브 · 샐러드 손질 완료' },
      { tag: '락커 입고', cls: 'tfeed-tag-locker',  text: '판교 #04 · 버터헤드 레터스 18팩' },
      { tag: '락커 입고', cls: 'tfeed-tag-locker',  text: '여의도 #01 · 베이비 시금치 22팩' },
      { tag: '수확',     cls: 'tfeed-tag-harvest', text: '스마트팜 #05 · 적상추 360kg' },
    ];
    let evIdx = 0;
    setInterval(() => {
      const ev = sampleEvents[evIdx % sampleEvents.length];
      evIdx++;
      const li = document.createElement('li');
      li.className = 'tfeed-item tfeed-item-new';
      li.innerHTML = `
        <span class="tfeed-time">방금</span>
        <span class="tfeed-tag ${ev.cls}">${ev.tag}</span>
        <span class="tfeed-text">${ev.text}</span>
      `;
      trackerFeed.prepend(li);
      while (trackerFeed.children.length > 6) trackerFeed.lastElementChild.remove();
      requestAnimationFrame(() => li.classList.remove('tfeed-item-new'));
    }, 4500);
  }

  /* =====================================================
     14. 3D viewer zoom buttons
     ===================================================== */
  window.addEventListener('viewer:ready', (e) => {
    const ctrl = e.detail;
    if (!ctrl) return;
    const bind = (id, fn) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', fn);
    };
    bind('viewerZoomIn',    () => ctrl.zoom(0.85));
    bind('viewerZoomOut',   () => ctrl.zoom(1.18));
    bind('viewerZoomReset', () => ctrl.reset());
  });

  /* =====================================================
     14a. Hero overlay — light-trace SVG
     Compute each light path's actual length (getTotalLength) and set it as
     `--len` on the element so the keyframes animate stroke-dashoffset over the
     exact length. Without this, the CSS falls back to 2400px, which is close
     but not exact, causing the light to enter/exit slightly off-screen.
     ===================================================== */
  (() => {
    const lightPaths = document.querySelectorAll('.hero-trace-light');
    if (!lightPaths.length) return;

    const setLengths = () => {
      lightPaths.forEach((p) => {
        try {
          const len = p.getTotalLength();
          if (len > 0) p.style.setProperty('--len', len + 'px');
        } catch (_) { /* path not yet rendered — retry on next frame */ }
      });
    };

    // Run after layout has settled (paths must be in the DOM and laid out).
    if (document.readyState === 'complete') {
      requestAnimationFrame(setLengths);
    } else {
      window.addEventListener('load', () => requestAnimationFrame(setLengths), { once: true });
    }

    // Recompute on resize — the SVG uses preserveAspectRatio="xMidYMid slice",
    // so the rendered path length doesn't actually change with viewport, but
    // running once more after resize is cheap and bulletproofs against any
    // browser quirks where layout-time getTotalLength() returned 0.
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(setLengths, 200);
    });
  })();

  /* =====================================================
     14b. Chart card reveal — green graph fills, then "Our Service" pill pops in
     CSS handles all timing (1.6s fill → 1.65s delay before pill pop).
     This observer just toggles .is-animated when the card scrolls into view.
     Plays once (unobserve after first reveal) to match the rest of the site's
     fade-in pattern.
     ===================================================== */
  (() => {
    const chartCard = document.querySelector('.s10-card-chart');
    if (!chartCard) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          chartCard.classList.add('is-animated');
          obs.unobserve(chartCard);
        }
      });
    }, { threshold: 0.35 });
    obs.observe(chartCard);
  })();

  /* =====================================================
     15. Live counters — distance & carbon (section-10)
     ===================================================== */
  (() => {
    const distEl   = document.getElementById('s10-distance-value');
    const carbonEl = document.getElementById('s10-carbon-value');

    const fmt = (n) => Math.floor(n).toLocaleString('en-US');

    // Distance — slow steady drip
    if (distEl) {
      const distNum = distEl.querySelector('.s10-stat-num');
      let dist = parseFloat(distEl.dataset.base || '3782');
      setInterval(() => {
        dist += 0.18 + Math.random() * 0.22;
        if (distNum) distNum.textContent = fmt(dist);
      }, 800);
    }

    // Carbon — +1 increments at irregular cadence with tick pulse (matches #counterValue feel)
    if (carbonEl) {
      const carbonNum = carbonEl.querySelector('.s10-stat-num');
      let carbon = parseInt(carbonEl.dataset.base || '250240', 10);

      const renderCarbon = () => {
        if (!carbonNum) return;
        carbonNum.textContent = carbon.toLocaleString('en-US');
        carbonNum.classList.remove('tick');
        void carbonNum.offsetWidth;
        carbonNum.classList.add('tick');
      };

      const tickCarbon = () => {
        carbon += 1;
        renderCarbon();
        const next = 380 + Math.random() * 1100;
        setTimeout(tickCarbon, next);
      };

      setTimeout(tickCarbon, 1200);
    }
  })();
})();
