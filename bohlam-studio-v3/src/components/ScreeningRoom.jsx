import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, ArrowUpRight } from 'lucide-react';
import { pad2 } from '../data/portfolio';

export function ScreeningRoom({ films, categories, intro, externalCategory }) {
  const [category, setCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(films[0]?.id || '');
  const [playing, setPlaying] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  const previewRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (externalCategory) setCategory(externalCategory);
  }, [externalCategory]);

  const list = useMemo(
    () => (category === 'all' ? films : films.filter((f) => f.category === category)),
    [category, films]
  );

  const activeIndex = Math.max(0, list.findIndex((f) => f.id === selectedId));
  const selected = list[activeIndex] || list[0] || films[0];

  const selectFilm = (film, autoPlay = false) => {
    setSelectedId(film.id);
    setPreviewing(false);
    setPlaying(autoPlay);
    if (videoRef.current) {
      videoRef.current.pause();
      if (autoPlay) {
        videoRef.current.src = film.video;
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const startPreview = (film) => {
    if (playing) return;
    if (film.id !== selected.id) setSelectedId(film.id);
    const el = previewRef.current;
    if (!el) return;
    if (!el.src.endsWith(film.preview)) el.src = film.preview;
    el.play()
      .then(() => setPreviewing(true))
      .catch(() => {});
  };

  const stopPreview = () => {
    setPreviewing(false);
    previewRef.current?.pause();
  };

  return (
    <section className="section" id="film" data-scene="cinema" data-chapter="02 / Film">
      <div className="wrap">
        <div className="section-glass gs-reveal">
          <header className="section-head">
            <p className="eyebrow mono">(02) — Film &amp; Multimedia</p>
            <h2 className="display">
              Videography <em>Showcase</em>
            </h2>
            <p className="section-lede">{intro}</p>
          </header>

          <div className="toolbar">
            <div className="chips" role="tablist" aria-label="Filter videos">
              {categories.map((c) => {
                const count = c.id === 'all' ? films.length : films.filter((f) => f.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={category === c.id}
                    className={`chip ${category === c.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setCategory(c.id);
                      setPlaying(false);
                      setPreviewing(false);
                    }}
                  >
                    {c.label} <b>{count}</b>
                  </button>
                );
              })}
            </div>
            <span className="mono" style={{ color: 'var(--ink-muted)' }}>
              Hover to preview · Click to play
            </span>
          </div>

          <div className="screening">
            <div className="screen-col">
              <div className="screen-stage">
                <div
                  className="screen-ambient"
                  style={{ backgroundImage: `url('${selected.poster}')` }}
                  aria-hidden="true"
                />
                <div
                  className={`screen ${selected.vertical ? 'is-vertical' : ''} ${previewing ? 'is-previewing' : ''}`}
                  onMouseEnter={() => startPreview(selected)}
                  onMouseLeave={stopPreview}
                >
                  <img className="screen-poster" src={selected.poster} alt={selected.title} decoding="async" />
                  <video
                    ref={previewRef}
                    className="screen-preview"
                    muted
                    loop
                    playsInline
                    preload="none"
                  />
                  {playing && (
                    <video
                      ref={videoRef}
                      className="screen-video"
                      src={selected.video}
                      poster={selected.poster}
                      controls
                      autoPlay
                      playsInline
                    />
                  )}
                  {!playing && (
                    <button
                      type="button"
                      className="screen-play"
                      onClick={() => selectFilm(selected, true)}
                      aria-label={`Play ${selected.title}`}
                    >
                      <Play size={26} fill="currentColor" />
                    </button>
                  )}
                </div>
              </div>

              <div className="screen-info">
                <div>
                  <p className="mono" style={{ margin: 0, color: 'var(--accent)' }}>
                    {pad2(activeIndex + 1)} / {pad2(list.length)} · {selected.category.replace('-', ' ')} · {selected.platform}
                  </p>
                  <h3>{selected.title}</h3>
                  <p className="screen-desc">{selected.description}</p>
                </div>
                <a
                  className="btn btn-line"
                  href={selected.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch Full Video <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            <ol className="program" data-lenis-prevent>
              {list.map((film, idx) => (
                <li key={film.id}>
                  <button
                    type="button"
                    className={`program-row ${film.id === selected.id ? 'is-active' : ''}`}
                    onClick={() => selectFilm(film, true)}
                    onMouseEnter={() => startPreview(film)}
                    onMouseLeave={stopPreview}
                  >
                    <span className="mono">{pad2(idx + 1)}</span>
                    <span>
                      <span className="program-title">{film.title}</span>
                      <span className="program-sub">{film.description}</span>
                    </span>
                    <span className="program-plat">{film.platform}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
