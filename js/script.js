/**
 * Ilham Bohlam — Ultra-Lightweight Interactive 3D & Studio UI Engine
 * Zero external JS dependencies (no GSAP, Lenis, Swiper, or Three.js).
 */
(() => {
  'use strict';

  const { PHOTO_GENRES, PHOTO_ITEMS, VIDEO_CATEGORIES, VIDEO_ITEMS, WHATSAPP_NUMBER } = window.PORTFOLIO_DATA;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  // =========================================================================
  // 1. INTERACTIVE 3D HERO CANVAS (Aperture Rings + Depth-of-Field Bokeh)
  // =========================================================================
  class Hero3DScene {
    constructor(canvas) {
      this.canvas = canvas;
      if (!canvas) return;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.rafId = null;
      this.isVisible = true;
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      this.time = 0;

      // 3D bokeh particles
      this.particles = Array.from({ length: 56 }, () => ({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 900,
        z: Math.random() * 900 + 120,
        r: Math.random() * 2.4 + 0.9,
        hue: Math.random() > 0.78 ? '#ffc107' : '#00e676',
        alpha: Math.random() * 0.45 + 0.15,
        speed: Math.random() * 0.35 + 0.15,
      }));

      this.resize();
      this.bindEvents();
      this.observeVisibility();

      if (prefersReducedMotion) {
        this.renderFrame();
      } else {
        this.loop();
      }
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize(), { passive: true });
      if (isFinePointer) {
        window.addEventListener('mousemove', (e) => {
          this.mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
          this.mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
      }
    }

    observeVisibility() {
      const observer = new IntersectionObserver((entries) => {
        this.isVisible = entries[0].isIntersecting;
        if (this.isVisible && !prefersReducedMotion && !this.rafId) {
          this.loop();
        }
      }, { threshold: 0.05 });
      observer.observe(this.canvas);
    }

    project(x, y, z, fov = 560) {
      const scale = fov / (fov + z);
      return {
        sx: this.width / 2 + x * scale,
        sy: this.height / 2 + y * scale,
        scale,
      };
    }

    rotate3D(x, y, z, rx, ry) {
      // Rotate Y
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    }

    drawRing(radius, segments, rx, ry, color, lineWidth) {
      const ctx = this.ctx;
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        const rot = this.rotate3D(px, py, 0, rx, ry);
        const p = this.project(rot.x, rot.y, rot.z + 260);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }

    renderFrame() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;

      const baseRx = this.mouse.y * 0.55 + Math.sin(this.time * 0.4) * 0.14;
      const baseRy = this.mouse.x * 0.55 + this.time * 0.22;

      // 3D Camera Aperture Wireframe Rings
      const baseRadius = Math.min(this.width, this.height) * 0.34;
      this.drawRing(baseRadius, 48, baseRx + 0.5, baseRy, 'rgba(0, 230, 118, 0.16)', 1.2);
      this.drawRing(baseRadius * 0.78, 36, -baseRx * 0.8 + 0.9, -baseRy * 1.15, 'rgba(255, 255, 255, 0.08)', 1);
      this.drawRing(baseRadius * 1.18, 6, baseRx * 0.4, baseRy * 0.65, 'rgba(255, 193, 7, 0.11)', 1);

      // 3D Depth-of-Field Bokeh Particles
      for (const pt of this.particles) {
        pt.z -= pt.speed;
        if (pt.z < 40) pt.z = 1020;

        const rot = this.rotate3D(pt.x, pt.y, pt.z - 500, this.mouse.y * 0.18, this.mouse.x * 0.18);
        const p = this.project(rot.x, rot.y, rot.z + 520);
        if (p.scale <= 0) continue;

        const radius = Math.max(0.6, pt.r * p.scale * 1.8);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = pt.hue;
        ctx.globalAlpha = Math.min(0.65, pt.alpha * p.scale);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    loop() {
      if (!this.isVisible) {
        this.rafId = null;
        return;
      }
      this.time += 0.012;
      this.renderFrame();
      this.rafId = requestAnimationFrame(() => this.loop());
    }
  }

  // =========================================================================
  // 2. CUSTOM VIEWFINDER CURSOR & 3D TILT CARDS
  // =========================================================================
  function initViewfinderCursor() {
    if (!isFinePointer || prefersReducedMotion) return;
    const cursor = document.getElementById('viewfinder-cursor');
    if (!cursor) return;

    let cx = -100, cy = -100, tx = -100, ty = -100;
    let rafActive = false;

    const update = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx - cursor.offsetWidth / 2}px, ${cy - cursor.offsetHeight / 2}px, 0)`;
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        requestAnimationFrame(update);
      } else {
        rafActive = false;
      }
    };

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!rafActive) {
        rafActive = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .tilt-card, .stage-3d-card, input, textarea')) {
        cursor.classList.add('is-active');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .tilt-card, .stage-3d-card, input, textarea')) {
        cursor.classList.remove('is-active');
      }
    });
  }

  function bindTiltCards(root = document) {
    if (!isFinePointer || prefersReducedMotion) return;
    root.querySelectorAll('.tilt-card').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -9;
        const ry = ((x / rect.width) - 0.5) * 9;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      });
    });
  }

  // =========================================================================
  // 3. PHOTOGRAPHY SHOWCASE (3D Orbital Stage + Editorial Grid + Lightbox)
  // =========================================================================
  class PhotoShowcase {
    constructor() {
      this.activeGenre = 'all';
      this.viewMode = '3d'; // '3d' or 'grid'
      this.filtered = [...PHOTO_ITEMS];
      this.activeIndex = 0;
      this.gridLimit = 12;

      this.genreContainer = document.getElementById('photo-genre-filters');
      this.stageViewport = document.getElementById('photo-stage-3d');
      this.stageTrack = document.getElementById('photo-stage-track');
      this.stageCounter = document.getElementById('stage-counter');
      this.stageGenreTag = document.getElementById('stage-genre-tag');
      this.gridWrapper = document.getElementById('photo-grid-wrapper');
      this.gridContainer = document.getElementById('photo-grid');
      this.loadMoreBtn = document.getElementById('photo-load-more');
      this.btnMode3D = document.getElementById('mode-3d-btn');
      this.btnModeGrid = document.getElementById('mode-grid-btn');

      // Lightbox
      this.lightbox = document.getElementById('photo-lightbox');
      this.lightboxImg = document.getElementById('lightbox-img');
      this.lightboxCaption = document.getElementById('lightbox-caption');
      this.lightboxCounter = document.getElementById('lightbox-counter');
      this.lightboxIndex = 0;

      this.init();
    }

    init() {
      this.renderGenreFilters();
      this.bindControls();
      this.render3DStage();
    }

    renderGenreFilters() {
      if (!this.genreContainer) return;
      this.genreContainer.innerHTML = PHOTO_GENRES.map((g) => {
        const count = g.id === 'all'
          ? PHOTO_ITEMS.length
          : PHOTO_ITEMS.filter((p) => p.genre === g.id).length;
        return `
          <button type="button"
            data-genre="${g.id}"
            class="filter-pill px-4 py-2 rounded-full text-xs sm:text-sm font-mono uppercase tracking-wider border border-white/15 text-snap-text-secondary hover:border-snap-accent-primary/60 hover:text-white ${g.id === this.activeGenre ? 'is-active' : ''}">
            ${g.label} <span class="opacity-65">(${count})</span>
          </button>`;
      }).join('');

      this.genreContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-genre]');
        if (!btn) return;
        this.activeGenre = btn.dataset.genre;
        this.activeIndex = 0;
        this.gridLimit = 12;
        this.filtered = this.activeGenre === 'all'
          ? [...PHOTO_ITEMS]
          : PHOTO_ITEMS.filter((p) => p.genre === this.activeGenre);

        this.genreContainer.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.genre === this.activeGenre);
        });

        if (this.viewMode === '3d') this.render3DStage();
        else this.renderGrid();
      });
    }

    bindControls() {
      this.btnMode3D?.addEventListener('click', () => this.setViewMode('3d'));
      this.btnModeGrid?.addEventListener('click', () => this.setViewMode('grid'));

      document.getElementById('stage-prev')?.addEventListener('click', () => this.step3D(-1));
      document.getElementById('stage-next')?.addEventListener('click', () => this.step3D(1));

      this.loadMoreBtn?.addEventListener('click', () => {
        this.gridLimit += 12;
        this.renderGrid();
      });

      // Drag / Swipe on 3D stage
      if (this.stageViewport) {
        let startX = 0;
        let isDragging = false;

        this.stageViewport.addEventListener('pointerdown', (e) => {
          startX = e.clientX;
          isDragging = true;
        });

        window.addEventListener('pointerup', (e) => {
          if (!isDragging) return;
          isDragging = false;
          const dx = e.clientX - startX;
          if (Math.abs(dx) > 45) {
            this.step3D(dx < 0 ? 1 : -1);
          }
        });
      }

      // Lightbox controls
      document.getElementById('lightbox-close')?.addEventListener('click', () => this.closeLightbox());
      document.getElementById('lightbox-prev')?.addEventListener('click', () => this.stepLightbox(-1));
      document.getElementById('lightbox-next')?.addEventListener('click', () => this.stepLightbox(1));
      this.lightbox?.addEventListener('click', (e) => {
        if (e.target === this.lightbox) this.closeLightbox();
      });

      window.addEventListener('keydown', (e) => {
        if (!this.lightbox || this.lightbox.classList.contains('hidden')) return;
        if (e.key === 'Escape') this.closeLightbox();
        if (e.key === 'ArrowRight') this.stepLightbox(1);
        if (e.key === 'ArrowLeft') this.stepLightbox(-1);
      });
    }

    setViewMode(mode) {
      this.viewMode = mode;
      const is3D = mode === '3d';
      this.btnMode3D?.classList.toggle('is-active', is3D);
      this.btnModeGrid?.classList.toggle('is-active', !is3D);
      this.stageViewport?.parentElement.classList.toggle('hidden', !is3D);
      this.gridWrapper?.classList.toggle('hidden', is3D);

      if (is3D) this.render3DStage();
      else this.renderGrid();
    }

    step3D(dir) {
      const len = this.filtered.length;
      if (!len) return;
      this.activeIndex = (this.activeIndex + dir + len) % len;
      this.render3DStage();
    }

    render3DStage() {
      if (!this.stageTrack) return;
      const len = this.filtered.length;
      if (!len) return;

      const isMobile = window.innerWidth < 640;
      const spacing = isMobile ? 165 : 235;
      const visibleRange = isMobile ? 2 : 3;

      const fragment = document.createDocumentFragment();
      for (let offset = -visibleRange; offset <= visibleRange; offset++) {
        const idx = (this.activeIndex + offset + len) % len;
        const item = this.filtered[idx];
        const abs = Math.abs(offset);

        const card = document.createElement('div');
        card.className = `stage-3d-card ${offset === 0 ? 'is-center' : ''}`;

        const tx = offset * spacing;
        const tz = -abs * 145;
        const ry = offset * -24;
        const scale = offset === 0 ? 1.04 : Math.max(0.72, 1 - abs * 0.12);
        const opacity = Math.max(0.22, 1 - abs * 0.28);
        const blur = offset === 0 ? 0 : abs * 1.2;

        card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`;
        card.style.zIndex = String(20 - abs);
        card.style.opacity = String(opacity);
        card.style.filter = blur ? `blur(${blur}px) brightness(0.75)` : 'none';

        card.innerHTML = `
          <img src="${item.thumb}" alt="${item.title}" loading="lazy" decoding="async"
               onerror="this.onerror=null;this.src='${item.full}';">
          <div class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex items-end justify-between">
            <div>
              <span class="block font-mono text-[10px] uppercase tracking-widest text-snap-accent-primary">${item.genre}</span>
              <span class="block font-display font-bold text-sm text-white">${item.title}</span>
            </div>
            ${offset === 0 ? '<span class="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-white border border-white/15">Zoom</span>' : ''}
          </div>
        `;

        card.addEventListener('click', () => {
          if (offset === 0) {
            this.openLightbox(idx);
          } else {
            this.activeIndex = idx;
            this.render3DStage();
          }
        });

        fragment.appendChild(card);
      }

      this.stageTrack.innerHTML = '';
      this.stageTrack.appendChild(fragment);

      const current = this.filtered[this.activeIndex];
      if (this.stageCounter) {
        this.stageCounter.textContent = `${String(this.activeIndex + 1).padStart(2, '0')} / ${String(len).padStart(2, '0')}`;
      }
      if (this.stageGenreTag && current) {
        this.stageGenreTag.textContent = current.genre;
      }
    }

    renderGrid() {
      if (!this.gridContainer) return;
      const slice = this.filtered.slice(0, this.gridLimit);

      this.gridContainer.innerHTML = slice.map((item, idx) => `
        <button type="button" data-idx="${idx}"
          class="group tilt-card relative overflow-hidden rounded-2xl bg-snap-bg-primary border border-white/10 aspect-[4/5] text-left focus:outline-none focus:ring-2 focus:ring-snap-accent-primary">
          <img src="${item.thumb}" alt="${item.title}" loading="lazy" decoding="async"
               onerror="this.onerror=null;this.src='${item.full}';"
               class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
            <div>
              <span class="block font-mono text-[10px] uppercase tracking-widest text-snap-accent-primary">${item.genre}</span>
              <span class="block font-display font-bold text-sm text-white">${item.title}</span>
            </div>
            <span class="w-8 h-8 rounded-full bg-snap-accent-primary text-snap-bg-primary flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"/></svg>
            </span>
          </div>
        </button>
      `).join('');

      this.gridContainer.querySelectorAll('button[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => this.openLightbox(Number(btn.dataset.idx)));
      });

      bindTiltCards(this.gridContainer);

      if (this.loadMoreBtn) {
        const remaining = this.filtered.length - slice.length;
        this.loadMoreBtn.classList.toggle('hidden', remaining <= 0);
        this.loadMoreBtn.textContent = `Load More Frames (${remaining} remaining)`;
      }
    }

    openLightbox(idx) {
      this.lightboxIndex = idx;
      this.updateLightbox();
      this.lightbox?.classList.remove('hidden');
      this.lightbox?.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
      this.lightbox?.classList.add('hidden');
      this.lightbox?.classList.remove('flex');
      document.body.style.overflow = '';
    }

    stepLightbox(dir) {
      const len = this.filtered.length;
      if (!len) return;
      this.lightboxIndex = (this.lightboxIndex + dir + len) % len;
      this.updateLightbox();
    }

    updateLightbox() {
      const item = this.filtered[this.lightboxIndex];
      if (!item || !this.lightboxImg) return;
      this.lightboxImg.src = item.full;
      this.lightboxImg.alt = item.title;
      if (this.lightboxCaption) {
        this.lightboxCaption.textContent = `${item.title} · ${item.genre.toUpperCase()}`;
      }
      if (this.lightboxCounter) {
        this.lightboxCounter.textContent = `${String(this.lightboxIndex + 1).padStart(2, '0')} / ${String(this.filtered.length).padStart(2, '0')}`;
      }
    }
  }

  // =========================================================================
  // 4. VIDEOGRAPHY SHOWCASE (Poster-First Zero-Byte Load + Theater Modal)
  // =========================================================================
  class VideoShowcase {
    constructor() {
      this.activeCategory = 'all';
      this.filterContainer = document.getElementById('video-category-filters');
      this.grid = document.getElementById('video-grid');

      // Cinema Modal
      this.modal = document.getElementById('video-theater-modal');
      this.modalVideo = document.getElementById('theater-video');
      this.modalTitle = document.getElementById('theater-title');
      this.modalDesc = document.getElementById('theater-desc');
      this.modalLink = document.getElementById('theater-external-link');

      this.init();
    }

    init() {
      this.renderFilters();
      this.renderVideos();
      this.bindModal();
    }

    renderFilters() {
      if (!this.filterContainer) return;
      this.filterContainer.innerHTML = VIDEO_CATEGORIES.map((c) => {
        const count = c.id === 'all'
          ? VIDEO_ITEMS.length
          : VIDEO_ITEMS.filter((v) => v.category === c.id).length;
        return `
          <button type="button"
            data-cat="${c.id}"
            class="filter-pill px-4 py-2 rounded-full text-xs sm:text-sm font-mono uppercase tracking-wider border border-white/15 text-snap-text-secondary hover:border-snap-accent-primary/60 hover:text-white ${c.id === this.activeCategory ? 'is-active' : ''}">
            ${c.label} <span class="opacity-65">(${count})</span>
          </button>`;
      }).join('');

      this.filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-cat]');
        if (!btn) return;
        this.activeCategory = btn.dataset.cat;
        this.filterContainer.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.cat === this.activeCategory);
        });
        this.renderVideos();
      });
    }

    renderVideos() {
      if (!this.grid) return;
      const list = this.activeCategory === 'all'
        ? VIDEO_ITEMS
        : VIDEO_ITEMS.filter((v) => v.category === this.activeCategory);

      this.grid.innerHTML = list.map((v) => `
        <article class="video-card tilt-card group relative overflow-hidden rounded-2xl bg-snap-bg-secondary border border-white/10 hover:border-snap-accent-primary/50 transition-all duration-300" data-video-id="${v.id}">
          <div class="relative aspect-video overflow-hidden bg-black cursor-pointer video-trigger">
            <img src="${v.poster}" alt="${v.title}" loading="lazy" decoding="async"
                 class="video-poster w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
            <video class="video-preview absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 pointer-events-none"
                   muted loop playsinline preload="none" data-src="${v.src}"></video>

            <!-- Top HUD badges -->
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span class="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 font-mono text-[10px] uppercase tracking-wider text-snap-accent-primary">
                ${v.platform}
              </span>
              <span class="w-9 h-9 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white group-hover:bg-snap-accent-primary group-hover:text-snap-bg-primary transition-colors">
                <svg class="w-4 h-4 translate-x-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.84A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.27l9.344-5.89a1.5 1.5 0 000-2.54L6.3 2.84z"/></svg>
              </span>
            </div>

            <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-snap-bg-secondary via-snap-bg-secondary/40 to-transparent pointer-events-none"></div>
          </div>

          <div class="p-5 flex items-end justify-between gap-4">
            <div class="min-w-0">
              <h3 class="font-display font-bold text-lg text-white truncate">${v.title}</h3>
              <p class="text-sm text-snap-text-secondary line-clamp-1 mt-0.5">${v.description}</p>
            </div>
            <a href="${v.link}" target="_blank" rel="noopener noreferrer"
               class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-snap-accent-primary text-xs font-mono uppercase tracking-wider text-white hover:text-snap-bg-primary border border-white/10 hover:border-snap-accent-primary transition-all">
              <span>Watch</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
            </a>
          </div>
        </article>
      `).join('');

      this.bindCardInteractions();
      bindTiltCards(this.grid);
    }

    bindCardInteractions() {
      this.grid.querySelectorAll('.video-card').forEach((card) => {
        const video = card.querySelector('.video-preview');
        const trigger = card.querySelector('.video-trigger');
        let hoverTimer = null;

        // Hover preview on desktop only (saves mobile bandwidth!)
        if (isFinePointer) {
          card.addEventListener('mouseenter', () => {
            hoverTimer = setTimeout(() => {
              if (!video.src && video.dataset.src) {
                video.src = video.dataset.src;
              }
              video.play().then(() => {
                video.classList.remove('opacity-0');
                video.classList.add('opacity-100');
              }).catch(() => {});
            }, 180);
          });

          card.addEventListener('mouseleave', () => {
            clearTimeout(hoverTimer);
            video.pause();
            video.classList.add('opacity-0');
            video.classList.remove('opacity-100');
          });
        }

        trigger?.addEventListener('click', () => {
          const item = VIDEO_ITEMS.find((v) => v.id === card.dataset.videoId);
          if (item) this.openTheater(item);
        });
      });
    }

    bindModal() {
      document.getElementById('theater-close')?.addEventListener('click', () => this.closeTheater());
      this.modal?.addEventListener('click', (e) => {
        if (e.target === this.modal) this.closeTheater();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal && !this.modal.classList.contains('hidden')) {
          this.closeTheater();
        }
      });
    }

    openTheater(item) {
      if (!this.modal || !this.modalVideo) return;
      this.modalVideo.poster = item.poster;
      this.modalVideo.src = item.src;
      this.modalVideo.currentTime = 0;
      if (this.modalTitle) this.modalTitle.textContent = item.title;
      if (this.modalDesc) this.modalDesc.textContent = item.description;
      if (this.modalLink) this.modalLink.href = item.link;

      this.modal.classList.remove('hidden');
      this.modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
      this.modalVideo.play().catch(() => {});
    }

    closeTheater() {
      if (!this.modal || !this.modalVideo) return;
      this.modalVideo.pause();
      this.modalVideo.removeAttribute('src');
      this.modalVideo.load();
      this.modal.classList.add('hidden');
      this.modal.classList.remove('flex');
      document.body.style.overflow = '';
    }
  }

  // =========================================================================
  // 5. NAVIGATION, REVEALS, MODALS & WHATSAPP HANDLERS
  // =========================================================================
  function initScrollAndNav() {
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    // Scroll progress + glass navbar state
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;
      }
      navbar?.classList.toggle('shadow-snap-md', scrollTop > 40);
    }, { passive: true });

    // Active nav indicator
    const secObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === id;
          link.classList.toggle('text-snap-accent-primary', active);
          link.classList.toggle('text-snap-text-secondary', !active);
        });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach((s) => secObserver.observe(s));

    // Mobile drawer
    const toggleMobile = (forceClose = false) => {
      if (!mobileNav) return;
      const isOpen = !mobileNav.classList.contains('hidden');
      const shouldOpen = forceClose ? false : !isOpen;
      mobileNav.classList.toggle('hidden', !shouldOpen);
      document.body.style.overflow = shouldOpen ? 'hidden' : '';
    };

    mobileToggle?.addEventListener('click', () => toggleMobile());
    window.closeMobileMenu = () => toggleMobile(true);
    window.scrollToSection = (selector) => {
      toggleMobile(true);
      const target = document.querySelector(selector);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  function initRevealObserver() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => observer.observe(el));
  }

  function initLiveTimecode() {
    const tcEl = document.getElementById('hud-timecode');
    if (!tcEl) return;
    let seconds = 0;
    setInterval(() => {
      seconds++;
      const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
      const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      tcEl.textContent = `${h}:${m}:${s}:24`;
    }, 1000);
  }

  function initModalsAndForms() {
    const modal = document.getElementById('consultation-modal');
    const consultForm = document.getElementById('consultation-form');
    const consultProject = document.getElementById('consult-project');

    window.openConsultationModal = (prefillService = '') => {
      if (!modal) return;
      if (prefillService && consultProject && !consultProject.value) {
        consultProject.value = `Interested in ${prefillService}: `;
      }
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    };

    window.closeConsultationModal = () => {
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
    };

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) window.closeConsultationModal();
    });

    consultForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('consult-name').value;
      const email = document.getElementById('consult-email').value;
      const project = document.getElementById('consult-project').value;

      const message = `Halo, saya ingin schedule consultation:\n\nNama: ${name}\nEmail: ${email}\nProject: ${project}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
      window.closeConsultationModal();
      consultForm.reset();
    });

    window.sendWhatsApp = (event) => {
      event.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const message = document.getElementById('message').value;

      const whatsappMessage = `Halo! Saya ingin menghubungi Anda.\n\n*Nama:* ${name}\n*Email:* ${email}\n\n*Pesan:*\n${message}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`, '_blank', 'noopener');
      event.target.reset();
    };
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    new Hero3DScene(document.getElementById('hero-3d-canvas'));
    initViewfinderCursor();
    initScrollAndNav();
    initRevealObserver();
    initLiveTimecode();
    initModalsAndForms();
    bindTiltCards(document);

    new PhotoShowcase();
    new VideoShowcase();

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
