/*
 * Bohlam Studio — interactive engine (zero external JS dependencies).
 */
(() => {
  'use strict';

  const DATA = window.BOHLAM;
  const META_BY_ID = new Map((window.PHOTO_META || []).map((m) => [m.id, m]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad2 = (n) => String(n).padStart(2, '0');

  // ========================================================================
  // 1. TOAST
  // ========================================================================
  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2200);
  }

  // ========================================================================
  // 2. THEME SWITCH ("Bohlam" Light / Darkroom Tungsten)
  // ========================================================================
  function initTheme() {
    const btn = $('#theme-toggle');
    const label = btn?.querySelector('.switch-label');
    const power = $('.power');
    const metaTheme = $('meta[name="theme-color"]');

    const syncUI = (theme) => {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      btn?.setAttribute('aria-pressed', String(isDark));
      if (label) label.textContent = isDark ? 'Lights on' : 'Lights off';
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0D0C0B' : '#EDE9E1');
    };

    syncUI(document.documentElement.getAttribute('data-theme') || 'light');

    btn?.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      syncUI(next);
      try { localStorage.setItem('bohlam-theme', next); } catch (e) {}
      if (power && !reducedMotion) {
        power.classList.add('flash');
        setTimeout(() => power.classList.remove('flash'), 220);
      }
    });
  }

  // ========================================================================
  // 3. LIVE JAKARTA CLOCK & YEAR
  // ========================================================================
  function initClock() {
    const clocks = $$('[data-clock]');
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => {
      const t = fmt.format(new Date());
      clocks.forEach((el) => { el.textContent = t; });
    };
    tick();
    setInterval(tick, 1000);

    const y = $('#year');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  // ========================================================================
  // 4. CUSTOM CONTEXTUAL CURSOR
  // ========================================================================
  function initCursor() {
    if (!finePointer || reducedMotion) return;
    const cursor = $('.cursor');
    const text = cursor?.querySelector('span');
    if (!cursor || !text) return;

    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;

    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      cursor.style.transform = `translate3d(${x - cursor.offsetWidth / 2}px, ${y - cursor.offsetHeight / 2}px, 0)`;
      if (Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));

    document.addEventListener('mouseover', (e) => {
      const hit = e.target.closest('[data-cursor]');
      if (hit) {
        text.textContent = hit.getAttribute('data-cursor');
        cursor.classList.add('is-label');
      } else {
        cursor.classList.remove('is-label');
      }
    });
  }

  // ========================================================================
  // 5. HERO 3D ORBITAL PHOTO REEL (Drag + Inertia + Auto-drift)
  // ========================================================================
  function initHeroReel(openLightboxById) {
    const viewport = $('#reel');
    const ring = $('#reel-ring');
    if (!viewport || !ring) return;

    const ids = DATA.reel;
    const count = ids.length;
    const stepDeg = 360 / count;

    const genreById = new Map(DATA.photos.map((p) => [p.id, p.genre]));
    const cards = ids.map((id, idx) => {
      const nn = pad2(id);
      const genre = genreById.get(id) || 'photo';
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'reel-card';
      el.setAttribute('aria-label', `Open frame ${nn} (${genre})`);
      el.innerHTML = `
        <img src="assets/photos/sm/${nn}.webp" srcset="assets/photos/sm/${nn}.webp 480w, assets/photos/md/${nn}.webp 960w"
             sizes="(max-width: 640px) 170px, 270px" alt="Frame ${nn}" loading="${idx < 6 ? 'eager' : 'lazy'}" decoding="async">
        <span class="reel-tag">${genre}</span>
      `;
      ring.appendChild(el);
      return { el, id, baseAngle: idx * stepDeg };
    });

    let angle = 0;
    let velocity = 0;
    let dragging = false;
    let hovering = false;
    let visible = true;
    let startX = 0;
    let lastX = 0;
    let moved = 0;
    let radius = 640;

    const updateRadius = () => {
      const w = viewport.clientWidth;
      radius = Math.max(360, Math.min(760, w * 0.56));
    };
    updateRadius();
    window.addEventListener('resize', updateRadius, { passive: true });

    const layout = () => {
      for (const c of cards) {
        const a = ((c.baseAngle + angle) % 360 + 360) % 360;
        const rad = (a * Math.PI) / 180;
        const cos = Math.cos(rad);
        // Hide cards on the far back of the cylinder to keep front crisp
        const op = Math.max(0, Math.min(1, (cos + 0.35) * 1.15));
        c.el.style.opacity = op.toFixed(3);
        c.el.style.pointerEvents = cos > 0.15 ? 'auto' : 'none';
        c.el.style.zIndex = String(Math.round((cos + 1) * 10));
        c.el.style.transform = `translate3d(0, 0, ${-radius * 0.55}px) rotateY(${a.toFixed(2)}deg) translateZ(${radius}px)`;
      }
    };

    cards.forEach((c) => {
      c.el.addEventListener('click', () => {
        if (moved < 8) openLightboxById(c.id);
      });
    });

    viewport.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = lastX = e.clientX;
      moved = 0;
      velocity = 0;
      viewport.setPointerCapture?.(e.pointerId);
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      const delta = dx * 0.18;
      angle += delta;
      velocity = delta;
    });

    const endDrag = () => { dragging = false; };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('mouseenter', () => { hovering = true; });
    viewport.addEventListener('mouseleave', () => { hovering = false; });

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(viewport);

    layout();
    const tick = () => {
      if (visible) {
        if (!dragging) {
          if (Math.abs(velocity) > 0.01) {
            angle += velocity;
            velocity *= 0.94;
          } else if (!hovering && !reducedMotion) {
            angle -= 0.09;
          }
        }
        layout();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    return {
      impulse(delta) {
        if (!visible || reducedMotion) return;
        velocity = Math.max(-4.5, Math.min(4.5, velocity + delta));
      },
    };
  }

  // ========================================================================
  // 6. PHOTOGRAPHY CONTACT SHEET + FULLSCREEN ZOOM LIGHTBOX
  // ========================================================================
  function initPhotos() {
    const filtersEl = $('#photo-filters');
    const sheetEl = $('#photo-sheet');
    const countEl = $('#photo-count');
    const moreBtn = $('#photo-more');

    let activeGenre = 'all';
    let limit = 16;
    let currentList = [...DATA.photos];

    // Lightbox elements
    const lb = $('#lightbox');
    const lbImg = $('#lb-img');
    const lbStage = $('#lb-stage');
    const lbCap = $('#lb-caption');
    const lbCount = $('#lb-count');
    let lbList = [...DATA.photos];
    let lbIndex = 0;

    const showLbItem = () => {
      const item = lbList[lbIndex];
      if (!item) return;
      const nn = pad2(item.id);
      lbStage.classList.remove('is-zoomed');
      lbImg.src = `assets/photos/lg/${nn}.webp`;
      lbImg.alt = `Frame ${nn} — ${item.genre}`;
      lbCap.textContent = `Frame ${nn} · ${item.genre}`;
      lbCount.textContent = `${pad2(lbIndex + 1)} / ${pad2(lbList.length)}`;
    };

    const openLightbox = (list, idx) => {
      lbList = list;
      lbIndex = idx;
      showLbItem();
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const openLightboxById = (id) => {
      const idx = DATA.photos.findIndex((p) => p.id === id);
      openLightbox(DATA.photos, idx >= 0 ? idx : 0);
    };

    const closeLightbox = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      lbStage.classList.remove('is-zoomed');
      document.body.style.overflow = '';
    };

    const stepLb = (dir) => {
      lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
      showLbItem();
    };

    $('#lb-close')?.addEventListener('click', closeLightbox);
    $('#lb-prev')?.addEventListener('click', () => stepLb(-1));
    $('#lb-next')?.addEventListener('click', () => stepLb(1));
    lbImg?.addEventListener('click', () => lbStage.classList.toggle('is-zoomed'));
    lbStage?.addEventListener('click', (e) => { if (e.target === lbStage) closeLightbox(); });

    window.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLb(1);
      if (e.key === 'ArrowLeft') stepLb(-1);
    });

    // Render genre filter chips
    if (filtersEl) {
      filtersEl.innerHTML = DATA.genres.map((g) => {
        const n = g.id === 'all'
          ? DATA.photos.length
          : DATA.photos.filter((p) => p.genre === g.id).length;
        return `<button class="chip" type="button" role="tab" data-genre="${g.id}" aria-selected="${g.id === activeGenre}">${g.label} <b>${n}</b></button>`;
      }).join('');

      filtersEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-genre]');
        if (!btn) return;
        activeGenre = btn.dataset.genre;
        limit = 16;
        $$('.chip', filtersEl).forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        renderSheet();
      });
    }

    const renderSheet = () => {
      currentList = activeGenre === 'all'
        ? [...DATA.photos]
        : DATA.photos.filter((p) => p.genre === activeGenre);

      const shown = currentList.slice(0, limit);
      if (countEl) countEl.textContent = `Showing ${shown.length} of ${currentList.length} frames`;

      const frag = document.createDocumentFragment();
      shown.forEach((item, idx) => {
        const nn = pad2(item.id);
        const meta = META_BY_ID.get(item.id) || { w: 1200, h: 900, blur: '' };
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shot';
        btn.setAttribute('data-cursor', 'View');
        btn.setAttribute('aria-label', `Open frame ${nn}, ${item.genre}`);
        btn.innerHTML = `
          <div class="shot-media" style="aspect-ratio:${meta.w}/${meta.h};background-image:url('${meta.blur}')">
            <img src="assets/photos/sm/${nn}.webp"
                 srcset="assets/photos/sm/${nn}.webp 480w, assets/photos/md/${nn}.webp 960w"
                 sizes="(max-width:640px) 48vw, 24vw"
                 width="${meta.w}" height="${meta.h}"
                 alt="Frame ${nn} (${item.genre})" loading="lazy" decoding="async">
          </div>
          <div class="shot-cap">
            <span>#${nn}</span>
            <span>${item.genre}</span>
          </div>
        `;
        const img = btn.querySelector('img');
        if (img.complete) img.classList.add('is-loaded');
        else img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });

        btn.addEventListener('click', () => openLightbox(currentList, idx));
        frag.appendChild(btn);
      });

      sheetEl.innerHTML = '';
      sheetEl.appendChild(frag);

      if (moreBtn) {
        const rem = currentList.length - shown.length;
        moreBtn.hidden = rem <= 0;
        moreBtn.textContent = `Show more (${rem} remaining)`;
      }
    };

    moreBtn?.addEventListener('click', () => {
      limit += 16;
      renderSheet();
    });

    renderSheet();
    return { openLightboxById };
  }

  // ========================================================================
  // 7. VIDEOGRAPHY SCREENING ROOM (Poster + 480p Hover Preview + Full Play)
  // ========================================================================
  function initFilm() {
    const filtersEl = $('#film-filters');
    const programEl = $('#program');
    const screenEl = $('#screen');
    const ambientEl = $('#screen-ambient');
    const posterEl = $('#screen-poster');
    const previewEl = $('#screen-preview');
    const videoEl = $('#screen-video');
    const playBtn = $('#screen-play');
    const tcEl = $('#screen-tc');
    const metaEl = $('#screen-meta');
    const titleEl = $('#screen-title');
    const descEl = $('#screen-desc');
    const linkEl = $('#screen-link');

    if (!programEl || !screenEl) return;

    let activeCat = 'all';
    let list = [...DATA.films];
    let selected = list[0];

    const stopPlayback = () => {
      screenEl.classList.remove('is-playing', 'is-previewing');
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
      previewEl.pause();
    };

    const selectFilm = (film, idx) => {
      selected = film;
      stopPlayback();
      screenEl.classList.toggle('is-vertical', Boolean(film.vertical));
      const posterUrl = `assets/posters/${film.id}.webp`;
      posterEl.src = posterUrl;
      posterEl.alt = film.title;
      if (ambientEl) ambientEl.style.backgroundImage = `url('${posterUrl}')`;
      tcEl.textContent = `${pad2(idx + 1)} / ${pad2(list.length)}`;
      metaEl.textContent = `${film.category.replace('-', ' ')} · ${film.platform}`;
      titleEl.textContent = film.title;
      descEl.textContent = film.description;
      linkEl.href = film.link;

      $$('.program-row', programEl).forEach((row) => {
        row.classList.toggle('is-active', row.dataset.id === film.id);
      });
    };

    const startPreview = (film) => {
      if (!finePointer || screenEl.classList.contains('is-playing')) return;
      const src = `assets/previews/${film.id}.mp4`;
      if (!previewEl.src.endsWith(src)) previewEl.src = src;
      previewEl.play().then(() => {
        screenEl.classList.add('is-previewing');
      }).catch(() => {});
    };

    const stopPreview = () => {
      previewEl.pause();
      screenEl.classList.remove('is-previewing');
    };

    const playFull = () => {
      if (!selected) return;
      stopPreview();
      videoEl.poster = `assets/posters/${selected.id}.webp`;
      videoEl.src = `assets/videos/${selected.id}.mp4`;
      screenEl.classList.add('is-playing');
      videoEl.play().catch(() => {});
    };

    playBtn?.addEventListener('click', playFull);
    screenEl.addEventListener('mouseenter', () => { if (selected) startPreview(selected); });
    screenEl.addEventListener('mouseleave', stopPreview);

    const renderProgram = () => {
      list = activeCat === 'all'
        ? [...DATA.films]
        : DATA.films.filter((f) => f.category === activeCat);

      programEl.innerHTML = list.map((f, idx) => `
        <li>
          <button class="program-row" type="button" data-id="${f.id}">
            <span class="program-no mono">${pad2(idx + 1)}</span>
            <span>
              <span class="program-title">${f.title}</span>
              <span class="program-sub">${f.description}</span>
            </span>
            <span class="program-plat">${f.platform}</span>
          </button>
        </li>
      `).join('');

      $$('.program-row', programEl).forEach((row, idx) => {
        const film = list[idx];
        row.addEventListener('click', () => {
          selectFilm(film, idx);
          playFull();
        });
        row.addEventListener('mouseenter', () => {
          if (!screenEl.classList.contains('is-playing')) {
            selectFilm(film, idx);
            startPreview(film);
          }
        });
        row.addEventListener('mouseleave', stopPreview);
      });

      if (list.length) selectFilm(list[0], 0);
    };

    const setCategory = (cat) => {
      activeCat = cat;
      if (filtersEl) {
        $$('.chip', filtersEl).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === cat)));
      }
      renderProgram();
    };

    if (filtersEl) {
      filtersEl.innerHTML = DATA.filmCategories.map((c) => {
        const n = c.id === 'all'
          ? DATA.films.length
          : DATA.films.filter((f) => f.category === c.id).length;
        return `<button class="chip" type="button" role="tab" data-cat="${c.id}" aria-selected="${c.id === activeCat}">${c.label} <b>${n}</b></button>`;
      }).join('');

      filtersEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-cat]');
        if (btn) setCategory(btn.dataset.cat);
      });
    }

    // Range cards can pre-filter the Screening Room
    $$('[data-film-filter]').forEach((a) => {
      a.addEventListener('click', () => setCategory(a.getAttribute('data-film-filter')));
    });

    renderProgram();
  }

  // ========================================================================
  // 8. SERVICES FLOATING PREVIEW, REVEALS, COUNTERS, NAV, FORMS & MODALS
  // ========================================================================
  function initServicesPreview() {
    if (!finePointer || reducedMotion) return;
    const floater = $('#service-float');
    const img = floater?.querySelector('img');
    if (!floater || !img) return;

    $$('.service[data-preview]').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        img.src = row.getAttribute('data-preview');
        floater.classList.add('is-visible');
      });
      row.addEventListener('mousemove', (e) => {
        floater.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 90}px, 0) scale(1)`;
      });
      row.addEventListener('mouseleave', () => floater.classList.remove('is-visible'));
    });
  }

  function initRevealsAndNav() {
    const targets = $$('[data-reveal], [data-lines], [data-curtain]');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach((el) => io.observe(el));

    // Stat count-up
    const counters = $$('[data-count]');
    if (!reducedMotion && counters.length) {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const end = Number(el.dataset.count);
          const start = performance.now();
          const dur = 900;
          const step = (now) => {
            const p = Math.min(1, (now - start) / dur);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          cio.unobserve(el);
        });
      }, { threshold: 0.5 });
      counters.forEach((c) => cio.observe(c));
    }

    // Active nav highlight
    const navLinks = $$('.nav a');
    const sections = $$('main section[id]');
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === hash));
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach((s) => sio.observe(s));

    // Mobile drawer
    const menuBtn = $('#menu-btn');
    const menu = $('#menu');
    const setMenu = (open) => {
      menu?.classList.toggle('is-open', open);
      menu?.setAttribute('aria-hidden', String(!open));
      menuBtn?.setAttribute('aria-expanded', String(open));
      if (menuBtn) menuBtn.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn?.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('.menu a, .menu [data-consult]').forEach((el) => el.addEventListener('click', () => setMenu(false)));
  }

  function initFormsAndDialog() {
    const dialog = $('#consult');
    const consultForm = $('#consult-form');
    const projectInput = consultForm?.querySelector('textarea[name="project"]');

    $$('[data-consult]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const topic = btn.getAttribute('data-consult');
        if (topic && projectInput && !projectInput.value) {
          projectInput.value = `Interested in ${topic} — `;
        }
        dialog?.showModal();
      });
    });

    $$('[data-close]', dialog || document).forEach((b) => b.addEventListener('click', () => dialog?.close()));
    dialog?.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    consultForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(consultForm);
      const msg = `Halo, saya ingin schedule consultation:\n\nNama: ${fd.get('name')}\nEmail: ${fd.get('email')}\nProject: ${fd.get('project')}`;
      window.open(`https://wa.me/${DATA.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      dialog?.close();
      consultForm.reset();
    });

    const contactForm = $('#contact-form');
    contactForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const msg = `Halo! Saya ingin menghubungi Anda.\n\n*Nama:* ${fd.get('name')}\n*Email:* ${fd.get('email')}\n\n*Pesan:*\n${fd.get('message')}`;
      window.open(`https://wa.me/${DATA.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      contactForm.reset();
    });

    // Copy email
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-copy');
        navigator.clipboard?.writeText(val).then(() => showToast('Email copied to clipboard')).catch(() => showToast(val));
      });
    });
  }

  // ========================================================================
  // 9. v2 SCROLL CHOREOGRAPHY (Scene Morph, Ribbon Scrub, Parallax, Magnetic)
  // ========================================================================
  function initScrollChoreography(reelApi) {
    const exposureBar = $('#exposure-bar');
    const dock = $('#chapter-dock');
    const chapterName = $('#chapter-name');
    const chapterPct = $('#chapter-pct');
    const scrubTracks = $$('[data-scrub]');
    const parallaxEls = $$('[data-parallax]');
    const sceneSections = $$('section[data-scene]');

    // Scroll-driven atmosphere morphing across sections
    const sceneIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const sec = entry.target;
        const scene = sec.getAttribute('data-scene');
        const chapter = sec.getAttribute('data-chapter');
        if (scene) document.documentElement.setAttribute('data-scene', scene);
        if (chapter && chapterName) chapterName.textContent = chapter;
      });
    }, { rootMargin: '-38% 0px -38% 0px' });
    sceneSections.forEach((s) => sceneIO.observe(s));

    // Unified rAF scroll handler for zero-jank updates
    let lastY = window.scrollY;
    let ticking = false;

    const onFrame = () => {
      ticking = false;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, y / maxScroll));

      if (exposureBar) exposureBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      if (chapterPct) chapterPct.textContent = `${pad2(Math.round(progress * 100))}%`;
      if (dock) dock.classList.toggle('is-visible', y > 140);

      // Feed scroll velocity into the 3D Hero Reel
      if (reelApi && Math.abs(dy) > 0.5) {
        reelApi.impulse(-dy * 0.018);
      }

      if (!reducedMotion) {
        // Counter-scrolling kinetic ribbon
        scrubTracks.forEach((track) => {
          const dir = Number(track.dataset.scrub) || 1;
          const shift = ((y * 0.28 * dir) % 420) - (dir > 0 ? 180 : 0);
          track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
        });

        // Subtle viewport-centered parallax
        const vh = window.innerHeight;
        parallaxEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          const speed = Number(el.dataset.parallax) || 0;
          const centerOffset = (rect.top + rect.height / 2) - vh / 2;
          const offset = Math.max(-42, Math.min(42, centerOffset * speed));
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      }
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onFrame);
      }
    }, { passive: true });
    onFrame();

    // Magnetic hover pull on primary CTAs (desktop fine pointers)
    if (finePointer && !reducedMotion) {
      $$('[data-magnetic]').forEach((el) => {
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          const mx = (e.clientX - (r.left + r.width / 2)) * 0.22;
          const my = (e.clientY - (r.top + r.height / 2)) * 0.22;
          el.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
        });
        el.addEventListener('mouseleave', () => {
          el.style.transform = '';
        });
      });
    }
  }

  // ========================================================================
  // BOOT
  // ========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initClock();
    initCursor();
    const { openLightboxById } = initPhotos();
    const reelApi = initHeroReel(openLightboxById);
    initFilm();
    initServicesPreview();
    initRevealsAndNav();
    initFormsAndDialog();
    initScrollChoreography(reelApi);
  });
})();
