import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Copy, Lightbulb, Settings, X } from 'lucide-react';
import { Experience3D } from './three/Experience3D';
import { PhotographySection } from './components/PhotographySection';
import { ScreeningRoom } from './components/ScreeningRoom';
import { StudioCMS } from './components/StudioCMS';
import {
  FILMS,
  FILM_CATEGORIES,
  PHOTOS,
  PHOTO_GENRES,
  SERVICES,
  SITE,
  pad2,
} from './data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_CONTENT = {
  site: {
    ...SITE,
    heroLine1: 'Visual Storytelling',
    heroLine2: 'Reimagined',
    heroLedeStrong1: 'architectural precision',
    heroLedeStrong2: 'artistic vision',
    heroLedeTail: 'Creating compelling narratives through the lens of modern elegance.',
    stats: [
      { label: 'Works Completed', value: '50+' },
      { label: 'Happy Clients', value: '15+' },
      { label: 'Years Experience', value: '3+' },
    ],
    aboutLead:
      "I'm a passionate visual storyteller with a couple years of experience in creating compelling narratives through photography and videography. My work bridges the gap between architectural precision and artistic vision.",
    aboutBody:
      'Based in Jakarta, I work with clients globally to deliver visual content that not only meets expectations but exceeds them, creating lasting impressions and driving meaningful engagement.',
    profileImage: '/assets/profile.webp',
    photoIntro:
      'A curated collection of visual narratives that capture the essence of modern architectural beauty and human emotion.',
    filmIntro:
      'Cinematic storytelling through motion. Experience our collection of dynamic visual narratives.',
    servicesIntro:
      'Comprehensive visual solutions tailored to elevate your brand and tell your story with impact.',
    contactIntro:
      "Ready to bring your vision to life? Let's discuss your project and create compelling visual content that resonates with your audience.",
  },
  photoGenres: PHOTO_GENRES,
  photos: PHOTOS,
  filmCategories: FILM_CATEGORIES,
  films: FILMS,
  services: SERVICES,
};

export default function App() {
  const [content, setContent] = useState(() => {
    try {
      const saved = localStorage.getItem('bohlam-cms-content');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_CONTENT;
  });

  const [darkMode, setDarkMode] = useState(true);
  const [chapter, setChapter] = useState('00 / Intro');
  const [clock, setClock] = useState('--:--:--');
  const [filmFilter, setFilmFilter] = useState(null);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultTopic, setConsultTopic] = useState('');
  const [cmsOpen, setCmsOpen] = useState(() => window.location.hash === '#admin');
  const [toast, setToast] = useState('');

  const scrollRef = useRef(0);
  const barRef = useRef(null);
  const pctRef = useRef(null);

  // Load latest /content.json from server (unless local draft exists)
  useEffect(() => {
    if (localStorage.getItem('bohlam-cms-content')) return;
    fetch('/content.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.site && data?.photos && data?.films) setContent(data);
      })
      .catch(() => {});
  }, []);

  // Open CMS via Ctrl+Shift+A or #admin hash
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setCmsOpen((v) => !v);
      }
    };
    const onHash = () => {
      if (window.location.hash === '#admin') setCmsOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Live Jakarta clock
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Lenis Smooth Scroll + GSAP ScrollTrigger (Zero React re-renders per scroll frame!)
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', (e) => {
      const p = Math.max(0, Math.min(1, e.progress || 0));
      scrollRef.current = p;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (pctRef.current) pctRef.current.textContent = `${pad2(Math.round(p * 100))}%`;
      ScrollTrigger.update();
    });

    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.gs-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      gsap.utils.toArray('section[data-chapter]').forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => {
            setChapter(sec.getAttribute('data-chapter'));
            document.documentElement.setAttribute('data-scene', sec.getAttribute('data-scene') || '');
          },
          onEnterBack: () => {
            setChapter(sec.getAttribute('data-chapter'));
            document.documentElement.setAttribute('data-scene', sec.getAttribute('data-scene') || '');
          },
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const openConsult = (topic = '') => {
    setConsultTopic(topic ? `Interested in ${topic} — ` : '');
    setConsultOpen(true);
  };

  const { site, photos, photoGenres, films, filmCategories, services } = content;

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const msg = `Halo! Saya ingin menghubungi Anda.\n\n*Nama:* ${fd.get('name')}\n*Email:* ${fd.get('email')}\n\n*Pesan:*\n${fd.get('message')}`;
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    e.currentTarget.reset();
  };

  const handleConsultSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const msg = `Halo, saya ingin schedule consultation:\n\nNama: ${fd.get('name')}\nEmail: ${fd.get('email')}\nProject: ${fd.get('project')}`;
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    setConsultOpen(false);
  };

  return (
    <>
      <Experience3D scrollRef={scrollRef} darkMode={darkMode} />

      <div className="exposure-bar" ref={barRef} style={{ transform: 'scaleX(0)' }} aria-hidden="true" />

      <aside className="chapter-dock mono" aria-label="Scroll progress">
        <span className="chapter-dot" />
        <span>{chapter}</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span ref={pctRef}>00%</span>
      </aside>

      <div className="app-shell">
        <header className="site-header">
          <div className="wrap header-inner">
            <a className="brand" href="#top">
              <span className="brand-name">{site.brand}</span>
              <span className="brand-role">{site.role}</span>
            </a>

            <nav className="nav" aria-label="Primary">
              <a href="#work"><i>01</i>Work</a>
              <a href="#film"><i>02</i>Film</a>
              <a href="#about"><i>03</i>About</a>
              <a href="#services"><i>04</i>Services</a>
              <a href="#contact"><i>05</i>Contact</a>
            </nav>

            <div className="header-tools">
              <span className="clock mono">JKT {clock}</span>
              <button
                type="button"
                className="switch"
                onClick={() => setDarkMode((d) => !d)}
                aria-pressed={darkMode}
              >
                <Lightbulb size={14} />
                <span>{darkMode ? 'Lights on' : 'Lights off'}</span>
              </button>
              <button
                type="button"
                className="btn btn-ink btn-sm header-cta"
                onClick={() => openConsult()}
              >
                Schedule Consultation
              </button>
            </div>
          </div>
        </header>

        <main>
          <section className="hero" id="top" data-scene="daylight" data-chapter="00 / Intro">
            <div className="wrap">
              <div className="hero-meta mono">
                <span>(Portfolio)</span>
                <span>Photography — Videography — Multimedia</span>
                <span>Based in Jakarta</span>
              </div>
            </div>

            <div className="wrap hero-center">
              <h1 className="hero-title">
                {site.heroLine1}
                <br />
                <em>{site.heroLine2}</em>
              </h1>
            </div>

            <div className="wrap">
              <div className="hero-foot">
                <p className="hero-lede">
                  Where <strong>{site.heroLedeStrong1}</strong> meets <strong>{site.heroLedeStrong2}</strong>.{' '}
                  {site.heroLedeTail}
                </p>
                <div className="hero-actions">
                  <a className="btn btn-accent" href="#contact">
                    Start Your Project <ArrowRight size={15} />
                  </a>
                  <a className="btn btn-line" href="#work">
                    View Portfolio
                  </a>
                </div>
                <dl className="stats">
                  {site.stats.map((st, idx) => (
                    <div key={idx}>
                      <dt>{st.label}</dt>
                      <dd>{st.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          <section className="range" aria-label="Disciplines">
            <div className="wrap range-grid">
              <a className="range-cell" href="#work">
                <span className="range-top mono"><span>A</span><span>↗</span></span>
                <span><h3>Photography</h3><p>{photos.length} frames · 6 genres</p></span>
              </a>
              <a className="range-cell" href="#film" onClick={() => setFilmFilter('after-movie')}>
                <span className="range-top mono"><span>B</span><span>↗</span></span>
                <span><h3>Videography</h3><p>After movies · Commercials · Teasers</p></span>
              </a>
              <a className="range-cell" href="#film" onClick={() => setFilmFilter('multimedia')}>
                <span className="range-top mono"><span>C</span><span>↗</span></span>
                <span><h3>Multimedia</h3><p>Lyric video · Music video · Podcast</p></span>
              </a>
              <a className="range-cell" href="#services">
                <span className="range-top mono"><span>D</span><span>↗</span></span>
                <span><h3>Creative Direction</h3><p>From concept to final delivery</p></span>
              </a>
            </div>
          </section>

          <PhotographySection
            photos={photos}
            genres={photoGenres}
            intro={site.photoIntro}
            instagram={site.instagram}
          />

          <ScreeningRoom
            films={films}
            categories={filmCategories}
            intro={site.filmIntro}
            externalCategory={filmFilter}
          />

          <section className="section" id="about" data-scene="editorial" data-chapter="03 / About">
            <div className="wrap">
              <div className="section-glass about-grid gs-reveal">
                <figure style={{ margin: 0 }}>
                  <div className="about-frame">
                    <img
                      src={site.profileImage}
                      width={800}
                      height={1422}
                      loading="lazy"
                      decoding="async"
                      alt="Ilham Bohlam - Professional Photographer and Videographer based in Jakarta"
                    />
                  </div>
                  <figcaption className="mono" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, color: 'var(--ink-muted)' }}>
                    <span>{site.brand}</span>
                    <span>Jakarta, ID</span>
                  </figcaption>
                </figure>

                <div>
                  <p className="eyebrow mono">(03) — About</p>
                  <h2 className="display" style={{ marginTop: 8 }}>About <em>Me!</em></h2>
                  <p className="about-lead">{site.aboutLead}</p>
                  <p className="about-body">{site.aboutBody}</p>
                  <a className="btn btn-accent" href="#contact">
                    Let's Create Together <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="section" id="services" data-scene="studio" data-chapter="04 / Services">
            <div className="wrap">
              <div className="section-glass gs-reveal">
                <header className="section-head">
                  <p className="eyebrow mono">(04) — Services</p>
                  <h2 className="display">Professional <em>Services</em></h2>
                  <p className="section-lede">{site.servicesIntro}</p>
                </header>

                <ul className="service-list">
                  {services.map((svc) => (
                    <li key={svc.no} className="service">
                      <span className="mono" style={{ color: 'var(--ink-muted)' }}>{svc.no}</span>
                      <h3>{svc.title}</h3>
                      <p>{svc.description}</p>
                      <button
                        type="button"
                        className="btn btn-line btn-sm"
                        onClick={() => openConsult(svc.title)}
                      >
                        Inquire <ArrowRight size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="section" id="contact" data-scene="climax" data-chapter="05 / Contact">
            <div className="wrap">
              <div className="section-glass gs-reveal">
                <p className="eyebrow mono">(05) — Contact</p>
                <h2 className="display" style={{ margin: '10px 0 36px' }}>
                  Let's <em>Create</em>
                </h2>

                <div className="contact-grid">
                  <div>
                    <p className="section-lede">{site.contactIntro}</p>
                    <dl className="contact-list">
                      <div>
                        <dt className="mono">Phone</dt>
                        <dd>
                          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
                            {site.phoneDisplay}
                          </a>
                        </dd>
                      </div>
                      <div>
                        <dt className="mono">Email</dt>
                        <dd>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(site.email);
                              flashToast('Email copied to clipboard');
                            }}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                          >
                            {site.email} <Copy size={13} />
                          </button>
                        </dd>
                      </div>
                      <div>
                        <dt className="mono">Instagram</dt>
                        <dd>
                          <a href={site.instagram} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {site.instagramHandle} <ArrowUpRight size={14} />
                          </a>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <form className="form" onSubmit={handleContactSubmit}>
                    <label className="field">
                      <span className="mono">Full Name *</span>
                      <input type="text" name="name" required placeholder="Your name" />
                    </label>
                    <label className="field">
                      <span className="mono">Email Address *</span>
                      <input type="email" name="email" required placeholder="you@example.com" />
                    </label>
                    <label className="field">
                      <span className="mono">Message *</span>
                      <textarea name="message" rows={4} required placeholder="Tell me about your project" />
                    </label>
                    <button type="submit" className="btn btn-accent btn-lg">
                      Send via WhatsApp <ArrowRight size={16} />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="footer">
          <div className="wrap">
            <div className="footer-row mono">
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <a href="#about">About</a>
                <a href="#services">Services</a>
                <a href="#work">Portfolio</a>
                <a href="#contact">Contact</a>
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setCmsOpen(true)}
                  className="mono"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-muted)' }}
                  title="Open Studio CMS (Ctrl+Shift+A)"
                >
                  <Settings size={13} /> CMS
                </button>
                <a href="#top">Back to top ↑</a>
              </div>
            </div>
            <p className="footer-mark" aria-hidden="true">{site.brand}</p>
            <div className="footer-row mono" style={{ color: 'var(--ink-muted)' }}>
              <span>&copy; {new Date().getFullYear()} {site.brand}. All rights reserved.</span>
              <span>Jakarta · {clock}</span>
            </div>
          </div>
        </footer>
      </div>

      {consultOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConsultOpen(false);
          }}
        >
          <form className="modal-card form" onSubmit={handleConsultSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 34, fontWeight: 400 }}>
                Schedule a <em style={{ color: 'var(--accent)' }}>Consultation</em>
              </h3>
              <button type="button" className="icon-btn" onClick={() => setConsultOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 14.5 }}>
              Fill out the form below and we'll get back to you to confirm your call.
            </p>
            <label className="field">
              <span className="mono">Full Name *</span>
              <input type="text" name="name" required />
            </label>
            <label className="field">
              <span className="mono">Email Address *</span>
              <input type="email" name="email" required />
            </label>
            <label className="field">
              <span className="mono">Brief Project Description *</span>
              <textarea name="project" rows={3} required defaultValue={consultTopic} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-line" onClick={() => setConsultOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-accent">Schedule <ArrowRight size={15} /></button>
            </div>
          </form>
        </div>
      )}

      {cmsOpen && (
        <StudioCMS
          content={content}
          onChange={setContent}
          onClose={() => {
            setCmsOpen(false);
            if (window.location.hash === '#admin') {
              history.replaceState(null, '', window.location.pathname);
            }
          }}
          onToast={flashToast}
        />
      )}

      {toast && <div className="toast mono" role="status">{toast}</div>}
    </>
  );
}
