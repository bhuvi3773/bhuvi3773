/**
 * Venkata Bhuvan Lolla — Animated Portfolio Engine
 * Uses GSAP 3.15 + ScrollTrigger + Lenis + tasteskill Stage.js
 * Keeps all content readable without JS and respects prefers-reduced-motion.
 */

(() => {
  const html = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMotionAllowed = () => !mqReduce.matches && !html.classList.contains('reduce-motion');

  // --------------------------------------------------------------------------
  // 1. Mobile Drawer Navigation
  // --------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeDrawer = () => {
    if (!mobileDrawer) return;
    mobileDrawer.hidden = true;
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    mobileMenuBtn?.focus();
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileDrawer.hidden = false;
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      mobileCloseBtn?.focus();
    });

    mobileCloseBtn?.addEventListener('click', closeDrawer);
    mobileDrawer.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeDrawer();
    });
  }

  // --------------------------------------------------------------------------
  // 2. Copy Email with Contextual Check Crossfade
  // --------------------------------------------------------------------------
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyBtnText = document.getElementById('copyBtnText');
  const emailAddress = 'lollavenkatbhuvan@gmail.com';
  let copyTimer = null;

  if (copyBtn && copyBtnText) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyBtn.classList.add('is-copied');
        copyBtnText.textContent = 'Copied to clipboard';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtnText.textContent = 'Copy ' + emailAddress;
        }, 2500);
      } catch {
        window.location.href = `mailto:${emailAddress}`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. Ink-Fill Word Wrapper (Scroll-Linked Statement)
  // --------------------------------------------------------------------------
  if (CSS.supports('animation-timeline: view()') && isMotionAllowed()) {
    document.querySelectorAll('[data-fill]').forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        el.append(span, i < words.length - 1 ? ' ' : '');
      });
      el.classList.add('is-filling');
    });
  }

  // --------------------------------------------------------------------------
  // 4. Masked Section Heading Line Reveals (IntersectionObserver, Once)
  // --------------------------------------------------------------------------
  const splitHeadings = [...document.querySelectorAll('[data-lines]')];
  if (splitHeadings.length && 'IntersectionObserver' in window && isMotionAllowed()) {
    const restoreLine = (el) => {
      el.textContent = el.dataset.text || el.textContent;
      el.classList.remove('is-split', 'is-in');
    };

    const splitLineEl = (el) => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      el.dataset.text = text;
      el.textContent = '';
      const words = text.split(' ').map((word) => {
        const s = document.createElement('span');
        s.style.display = 'inline-block';
        s.textContent = word;
        el.append(s, ' ');
        return s;
      });
      const lines = [];
      for (const w of words) {
        const last = lines.at(-1);
        if (last && Math.abs(last.top - w.offsetTop) < 4) {
          last.words.push(w.textContent);
        } else {
          lines.push({ top: w.offsetTop, words: [w.textContent] });
        }
      }
      el.textContent = '';
      lines.forEach((line, i) => {
        const mask = document.createElement('span');
        const inner = document.createElement('span');
        mask.className = 'line';
        inner.style.setProperty('--i', i);
        inner.textContent = line.words.join(' ');
        mask.append(inner);
        el.append(mask, ' ');
      });
      el.classList.add('is-split');
    };

    const lineObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        lineObserver.unobserve(entry.target);
        entry.target.classList.add('is-in');
        const lastSpan = entry.target.querySelector('.line:last-of-type > span');
        if (lastSpan) {
          lastSpan.addEventListener('transitionend', () => restoreLine(entry.target), { once: true });
        }
      }
    }, { rootMargin: '80px 0px 80px 0px', threshold: 0 });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        splitHeadings.forEach((el) => {
          splitLineEl(el);
          lineObserver.observe(el);
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 5. Staggered Scroll Reveals for Roles & Capabilities (Once)
  // --------------------------------------------------------------------------
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if (revealEls.length && 'IntersectionObserver' in window && isMotionAllowed()) {
    const revealIO = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        revealIO.unobserve(entry.target);
        entry.target.classList.add('is-in');
      }
    }, { rootMargin: '60px 0px 60px 0px', threshold: 0 });

    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // --------------------------------------------------------------------------
  // 6. Signature Scene 1: Flagship Exhibit Stage (GSAP ScrollTrigger + Tabs)
  // --------------------------------------------------------------------------
  const tabs = [...document.querySelectorAll('.exhibit-tab')];
  const details = [...document.querySelectorAll('.exhibit-detail')];
  const medias = [...document.querySelectorAll('.exhibit-media')];
  const mediaViewport = document.querySelector('.exhibit-viewport');
  const counterEl = document.getElementById('stageCounter');
  let activeBeat = 0;

  const placeMediasInViewport = () => {
    if (!mediaViewport) return;
    medias.forEach((media) => {
      if (media.parentElement !== mediaViewport) {
        mediaViewport.appendChild(media);
      }
    });
  };

  const placeMediasInline = () => {
    details.forEach((detail, i) => {
      const media = medias[i];
      if (media && media.parentElement !== detail) {
        detail.appendChild(media);
        media.style.clipPath = 'none';
        media.style.opacity = '1';
      }
    });
  };

  const activateBeat = (index, animateShutter = true) => {
    const safeIdx = Math.max(0, Math.min(details.length - 1, index));
    if (safeIdx === activeBeat && medias[safeIdx]?.classList.contains('is-active')) return;
    activeBeat = safeIdx;

    tabs.forEach((tab, i) => {
      const isMatch = i === safeIdx;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });

    details.forEach((detail, i) => {
      detail.classList.toggle('is-active', i === safeIdx);
    });

    medias.forEach((media, i) => {
      const isMatch = i === safeIdx;
      media.classList.toggle('is-active', isMatch);
      if (isMatch && animateShutter && window.gsap && isMotionAllowed()) {
        const frame = media.querySelector('.exhibit-frame');
        const asset = frame?.querySelector('img, video');
        gsap.fromTo(
          media,
          { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power3.out', overwrite: true }
        );
        if (asset) {
          gsap.fromTo(
            asset,
            { scale: 1.07 },
            { scale: 1, duration: 0.9, ease: 'power2.out', overwrite: true }
          );
        }
      } else if (isMatch) {
        media.style.clipPath = 'none';
      }
    });

    if (counterEl) {
      counterEl.textContent = `${safeIdx + 1} of ${details.length}`;
    }
  };

  // Register Pinned Stage Scene with Stage.js (only pin on >= 900px desktop)
  if (window.Scenes && window.Stage) {
    window.Scenes['exhibit-stage'] = (root, opts = {}) => {
      if (!window.Stage.live || window.matchMedia('(max-width: 899px)').matches || !isMotionAllowed()) {
        root.classList.remove('is-live');
        root.classList.add('is-rest');
        placeMediasInline();
        return null;
      }

      const mm = gsap.matchMedia();
      mm.add({ desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)' }, (c) => {
        if (!c.conditions.desktop || html.classList.contains('reduce-motion')) {
          root.classList.remove('is-live');
          root.classList.add('is-rest');
          placeMediasInline();
          return () => {};
        }

        placeMediasInViewport();
        root.classList.remove('is-rest');
        root.classList.add('is-live');
        root.style.setProperty('--hold', opts.hold ?? 3);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              root.style.setProperty('--p', self.progress.toFixed(4));
              const beat = Math.min(details.length - 1, Math.floor(self.progress * details.length));
              activateBeat(beat, true);
            }
          }
        });
        tl.to({}, { duration: 1 }, 0);

        return () => {
          root.classList.remove('is-live');
          root.classList.add('is-rest');
          root.style.removeProperty('--hold');
          root.style.removeProperty('--p');
          placeMediasInline();
        };
      });

      return mm;
    };
  }

  // Interactive clicking on exhibit tabs scrolls directly to that beat when pinned,
  // or activates immediately when static
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const step = Number(tab.dataset.step || 0);
      const workSection = document.getElementById('work');
      if (workSection && workSection.classList.contains('is-live') && isMotionAllowed()) {
        const rectTop = workSection.getBoundingClientRect().top + window.scrollY;
        const maxTravel = workSection.offsetHeight - window.innerHeight;
        const targetFraction = (step + 0.15) / details.length;
        const destY = rectTop + maxTravel * targetFraction;
        if (window.Stage?.lenis) {
          window.Stage.lenis.scrollTo(destY, { duration: 0.8 });
        } else {
          window.scrollTo({ top: destY, behavior: 'smooth' });
        }
        activateBeat(step, true);
      } else {
        activateBeat(step, true);
      }
    });
  });

  // --------------------------------------------------------------------------
  // 7. Signature Scene 2: Sideways Templates Gallery (GSAP ScrollTrigger)
  // --------------------------------------------------------------------------
  const galleryRoot = document.querySelector('.gallery');
  const galleryTrack = galleryRoot?.querySelector('.gallery__track');
  let galleryMM = null;

  const setupGalleryPin = () => {
    if (!galleryRoot || !galleryTrack || !window.gsap || !window.ScrollTrigger) return;
    if (galleryMM) galleryMM.revert();

    galleryMM = gsap.matchMedia();
    galleryMM.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      if (html.classList.contains('reduce-motion')) return;

      galleryRoot.classList.add('is-pinned');
      // Keep pin under 1.25 screens so horizontal showcase scrolls briskly without long-pin fatigue
      const getScrollDist = () => Math.min(window.innerHeight * 1.15, Math.max(0, galleryTrack.scrollWidth - galleryTrack.clientWidth + 40));

      const tween = gsap.to(galleryTrack, {
        x: () => -Math.max(0, galleryTrack.scrollWidth - galleryTrack.clientWidth + 40),
        ease: 'none',
        scrollTrigger: {
          trigger: galleryRoot,
          start: 'top top',
          end: () => `+=${getScrollDist()}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      });

      return () => {
        galleryRoot.classList.remove('is-pinned');
        gsap.set(galleryTrack, { clearProps: 'transform' });
        tween.kill();
      };
    });
  };

  // --------------------------------------------------------------------------
  // 8. Initialize Stage + Lenis + ScrollTrigger + Motion Toggle HUD
  // --------------------------------------------------------------------------
  const initMotionLayer = () => {
    if (window.Stage && isMotionAllowed()) {
      window.Stage.smooth({ lerp: 0.12 });
      window.Stage.init();
      setupGalleryPin();
      if (window.ScrollTrigger) {
        window.addEventListener('load', () => window.ScrollTrigger.refresh());
      }
    } else {
      const workSec = document.getElementById('work');
      if (workSec) {
        workSec.classList.remove('is-live');
        workSec.classList.add('is-rest');
        placeMediasInline();
      }
    }
  };

  initMotionLayer();

  // --------------------------------------------------------------------------
  // 9. Studio Cutout Portrait Signal Overlay (Halftone Matrix + Rim Shimmer)
  // --------------------------------------------------------------------------
  const initPortraitSignal = () => {
    const figure = document.querySelector('.portrait-figure');
    const img = figure?.querySelector('.portrait-img');
    const canvas = figure?.querySelector('.portrait-signal-canvas');
    if (!figure || !img || !canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let dots = [];
    let cssW = 0;
    let cssH = 0;
    let rafId = 0;
    let inView = true;
    let pointer = { x: -999, y: -999, active: false };

    const sampleDots = () => {
      const rect = figure.getBoundingClientRect();
      cssW = Math.max(160, Math.round(rect.width));
      cssH = Math.max(200, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = cssW;
      off.height = cssH;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx || !img.naturalWidth || !img.naturalHeight) return;

      // Match CSS object-fit: cover; object-position: center top
      const scale = Math.max(cssW / img.naturalWidth, cssH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cssW - dw) * 0.5;
      octx.drawImage(img, dx, 0, dw, dh);

      const { data } = octx.getImageData(0, 0, cssW, cssH);
      const step = 4;
      const nextDots = [];
      let row = 0;

      for (let y = 2; y < cssH; y += step, row++) {
        const offsetX = (row % 2) * (step * 0.5);
        for (let x = 2 + offsetX; x < cssW; x += step) {
          const idx = (Math.floor(y) * cssW + Math.floor(x)) * 4;
          const a = data[idx + 3];
          if (a < 45) continue;

          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          if (lum < 0.15) continue;

          const warm = (r - b) / 255 > 0.045;
          nextDots.push({
            x,
            y,
            lum,
            warm,
            phase: (x * 0.038) + (y * 0.029)
          });
        }
      }
      dots = nextDots;
    };

    const drawFrame = (timeMs) => {
      ctx.clearRect(0, 0, cssW, cssH);
      const t = timeMs * 0.0018;
      const animate = isMotionAllowed();

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let boost = 0;
        if (animate && pointer.active) {
          const distSq = (d.x - pointer.x) ** 2 + (d.y - pointer.y) ** 2;
          if (distSq < 4900) boost = (1 - Math.sqrt(distSq) / 70) * 0.42;
        }
        const wave = animate ? (Math.sin(t + d.phase) * 0.5 + 0.5) * 0.16 : 0.06;
        const radius = (0.34 + d.lum * 0.72 + boost * 0.62) * (0.9 + wave * 0.3);
        const alpha = Math.min(0.62, (0.08 + d.lum * 0.21 + boost * 0.36) * (0.85 + wave));

        ctx.fillStyle = d.warm
          ? `rgba(218, 166, 118, ${alpha.toFixed(3)})`
          : `rgba(242, 242, 242, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now) => {
      rafId = 0;
      if (!inView || !isMotionAllowed()) {
        drawFrame(0);
        return;
      }
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      sampleDots();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (isMotionAllowed() && inView) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        drawFrame(0);
      }
    };

    figure.addEventListener('pointermove', (e) => {
      const r = figure.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    });
    figure.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView && isMotionAllowed() && !rafId && dots.length) {
          rafId = window.requestAnimationFrame(tick);
        }
      }, { threshold: 0.05 });
      io.observe(figure);
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(start, 180);
    });

    if (img.complete && img.naturalWidth) start();
    else img.addEventListener('load', start, { once: true });

    return { syncMotion: start };
  };

  const portraitSignal = initPortraitSignal();

  const motionToggleBtn = document.getElementById('motionToggle');
  const motionLabel = motionToggleBtn?.querySelector('.motion-label');

  if (motionToggleBtn && motionLabel) {
    if (mqReduce.matches) {
      motionToggleBtn.setAttribute('aria-pressed', 'false');
      motionLabel.textContent = 'Motion: Off';
    }

    motionToggleBtn.addEventListener('click', () => {
      const turningOff = !html.classList.contains('reduce-motion');
      html.classList.toggle('reduce-motion', turningOff);
      motionToggleBtn.setAttribute('aria-pressed', String(!turningOff));
      motionLabel.textContent = turningOff ? 'Motion: Off' : 'Motion: On';

      if (turningOff) {
        if (window.Stage?.lenis) {
          window.Stage.lenis.destroy();
          window.Stage.lenis = null;
          html.classList.remove('is-smooth');
        }
        if (galleryMM) galleryMM.revert();
        if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach((st) => st.kill());
        const workSec = document.getElementById('work');
        if (workSec) {
          workSec.classList.remove('is-live');
          workSec.classList.add('is-rest');
          workSec.style.removeProperty('--hold');
          placeMediasInline();
        }
        revealEls.forEach((el) => el.classList.add('is-in'));
      } else {
        const workSec = document.getElementById('work');
        if (workSec) {
          workSec.__scene = null;
          workSec.classList.remove('is-rest');
        }
        if (window.Stage) {
          window.Stage.smooth({ lerp: 0.12 });
          window.Stage.init();
          setupGalleryPin();
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        }
      }
      portraitSignal?.syncMotion();
    });
  }
})();
