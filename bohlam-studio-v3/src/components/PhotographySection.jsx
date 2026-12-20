import React, { useMemo, useState } from 'react';
import { Grid, Orbit, ArrowUpRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { PhotoOrbit3D } from '../three/PhotoOrbit3D';

export function PhotographySection({ photos, genres, intro, instagram }) {
  const [genre, setGenre] = useState('all');
  const [mode, setMode] = useState('orbit'); // 'orbit' (3D WebGL) or 'grid' (Contact Sheet)
  const [limit, setLimit] = useState(16);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  const filtered = useMemo(
    () => (genre === 'all' ? photos : photos.filter((p) => p.genre === genre)),
    [genre, photos]
  );

  const shown = filtered.slice(0, limit);
  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  const openPhoto = (photo) => {
    const idx = filtered.findIndex((p) => p.id === photo.id);
    setLightboxIdx(idx >= 0 ? idx : 0);
    setZoomed(false);
  };

  const stepLightbox = (dir) => {
    setLightboxIdx((prev) => (prev + dir + filtered.length) % filtered.length);
    setZoomed(false);
  };

  return (
    <section className="section" id="work" data-scene="gallery" data-chapter="01 / Work">
      <div className="wrap">
        <div className="section-glass gs-reveal">
          <header className="section-head">
            <p className="eyebrow mono">(01) — Work</p>
            <h2 className="display">
              Photography <em>Portfolio</em>
            </h2>
            <p className="section-lede">{intro}</p>
          </header>

          <div className="toolbar">
            <div className="chips" role="tablist" aria-label="Filter photos by genre">
              {genres.map((g) => {
                const count = g.id === 'all' ? photos.length : photos.filter((p) => p.genre === g.id).length;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={genre === g.id}
                    className={`chip ${genre === g.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setGenre(g.id);
                      setLimit(16);
                    }}
                  >
                    {g.label} <b>{count}</b>
                  </button>
                );
              })}
            </div>

            <div className="mode-toggle" role="group" aria-label="Gallery view mode">
              <button
                type="button"
                className={`mode-btn ${mode === 'orbit' ? 'is-active' : ''}`}
                onClick={() => setMode('orbit')}
              >
                <Orbit size={14} /> 3D Orbit
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setMode('grid')}
              >
                <Grid size={14} /> Sheet
              </button>
            </div>
          </div>

          {mode === 'orbit' ? (
            <PhotoOrbit3D
              genres={genres}
              photos={photos}
              onSelectGenre={(genreId) => {
                setGenre(genreId);
                setLimit(24);
                setMode('grid');
              }}
            />
          ) : (
            <div className="sheet">
              {shown.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="shot"
                  onClick={() => openPhoto(item)}
                  aria-label={`Open frame ${item.nn}`}
                >
                  <div
                    className="shot-media"
                    style={{
                      aspectRatio: `${item.w} / ${item.h}`,
                      backgroundImage: `url('${item.blur}')`,
                    }}
                  >
                    <img
                      src={item.sm}
                      srcSet={`${item.sm} 480w, ${item.md} 960w`}
                      sizes="(max-width: 640px) 48vw, 24vw"
                      width={item.w}
                      height={item.h}
                      alt={`Frame ${item.nn} (${item.genre})`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="shot-cap">
                    <span>#{item.nn}</span>
                    <span>{item.genre}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="sheet-foot">
            {mode === 'grid' && filtered.length > limit ? (
              <button type="button" className="btn btn-line" onClick={() => setLimit((n) => n + 16)}>
                Show more ({filtered.length - limit} remaining)
              </button>
            ) : (
              <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                {filtered.length} frames in {genre}
              </span>
            )}
            <a
              className="btn btn-line"
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              View More on Instagram <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {activePhoto && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="lightbox-stage">
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono">
                Frame #{activePhoto.nn} · {activePhoto.genre} ({lightboxIdx + 1}/{filtered.length})
              </span>
              <button type="button" className="icon-btn" onClick={() => setLightboxIdx(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <img
              src={activePhoto.lg}
              alt={`Frame ${activePhoto.nn}`}
              className={zoomed ? 'is-zoomed' : ''}
              onClick={() => setZoomed((z) => !z)}
            />
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="button" className="icon-btn" onClick={() => stepLightbox(-1)} aria-label="Previous">
                <ChevronLeft size={18} />
              </button>
              <span className="mono" style={{ opacity: 0.7 }}>Click image to zoom</span>
              <button type="button" className="icon-btn" onClick={() => stepLightbox(1)} aria-label="Next">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
