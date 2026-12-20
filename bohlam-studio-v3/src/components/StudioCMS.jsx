import React, { useState } from 'react';
import { Download, Lock, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';

const PASSCODE = 'bohlam';

export function StudioCMS({ content, onChange, onClose, onToast }) {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('bohlam-cms-auth') === '1');
  const [pin, setPin] = useState('');
  const [tab, setTab] = useState('site');
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState(() => structuredClone(content));

  const unlock = (e) => {
    e.preventDefault();
    if (pin.trim().toLowerCase() === PASSCODE) {
      sessionStorage.setItem('bohlam-cms-auth', '1');
      setUnlocked(true);
    } else {
      onToast('Wrong passcode (default: bohlam)');
    }
  };

  const updateSite = (key, val) => {
    setDraft((prev) => ({ ...prev, site: { ...prev.site, [key]: val } }));
  };

  const updateStat = (idx, key, val) => {
    setDraft((prev) => {
      const stats = [...prev.site.stats];
      stats[idx] = { ...stats[idx], [key]: val };
      return { ...prev, site: { ...prev.site, stats } };
    });
  };

  const updatePhotoGenre = (id, genre) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === id ? { ...p, genre } : p)),
    }));
  };

  const deletePhoto = (id) => {
    setDraft((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
  };

  const uploadLocalFile = async (file) => {
    const res = await fetch('/api/cms/upload', {
      method: 'POST',
      headers: { 'x-file-name': encodeURIComponent(file.name) },
      body: file,
    });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.url;
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadLocalFile(file);
      const nextId = Math.max(0, ...draft.photos.map((p) => Number(p.id) || 0)) + 1;
      const nn = String(nextId).padStart(2, '0');
      const newPhoto = {
        id: nextId,
        nn,
        genre: 'architecture',
        w: 1200,
        h: 900,
        blur: '',
        sm: url,
        md: url,
        lg: url,
      };
      setDraft((prev) => ({ ...prev, photos: [newPhoto, ...prev.photos] }));
      onToast(`Uploaded to ${url} — click Save Changes!`);
    } catch {
      onToast('Local upload only works in dev server (npm run dev).');
    }
    e.target.value = '';
  };

  const addPhoto = () => {
    const url = window.prompt('Image URL or local path (e.g. /assets/photos/md/01.webp):');
    if (!url) return;
    const nextId = Math.max(0, ...draft.photos.map((p) => Number(p.id) || 0)) + 1;
    const nn = String(nextId).padStart(2, '0');
    const newPhoto = {
      id: nextId,
      nn,
      genre: 'architecture',
      w: 1200,
      h: 900,
      blur: '',
      sm: url,
      md: url,
      lg: url,
    };
    setDraft((prev) => ({ ...prev, photos: [newPhoto, ...prev.photos] }));
  };

  const updateFilm = (idx, key, val) => {
    setDraft((prev) => {
      const films = [...prev.films];
      films[idx] = { ...films[idx], [key]: val };
      return { ...prev, films };
    });
  };

  const addFilm = () => {
    const id = `film-${Date.now()}`;
    const newFilm = {
      id,
      title: 'New Video Project',
      description: 'Short description',
      category: 'after-movie',
      platform: 'YouTube',
      link: 'https://youtu.be/',
      poster: '/assets/posters/fun-run-2025.webp',
      preview: '/assets/previews/fun-run-2025.mp4',
      video: '/assets/videos/fun-run-2025.mp4',
      vertical: false,
    };
    setDraft((prev) => ({ ...prev, films: [newFilm, ...prev.films] }));
  };

  const deleteFilm = (idx) => {
    setDraft((prev) => ({ ...prev, films: prev.films.filter((_, i) => i !== idx) }));
  };

  const updateService = (idx, key, val) => {
    setDraft((prev) => {
      const services = [...prev.services];
      services[idx] = { ...services[idx], [key]: val };
      return { ...prev, services };
    });
  };

  const saveAll = async () => {
    setSaving(true);
    onChange(draft);
    try {
      localStorage.setItem('bohlam-cms-content', JSON.stringify(draft));
    } catch (e) {}

    // Persist directly to public/content.json when running locally via Vite
    try {
      const res = await fetch('/api/cms/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        onToast('Saved to public/content.json & live preview!');
      } else {
        onToast('Saved to browser! Use Export JSON to deploy.');
      }
    } catch {
      onToast('Saved to browser! Use Export JSON to deploy.');
    } finally {
      setSaving(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'content.json';
    a.click();
    URL.revokeObjectURL(a.href);
    onToast('Downloaded content.json');
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.site && parsed.photos && parsed.films) {
          setDraft(parsed);
          onToast('Imported JSON! Click Save Changes to apply.');
        } else {
          onToast('Invalid content.json format');
        }
      } catch {
        onToast('Failed to parse JSON');
      }
    };
    reader.readAsText(file);
  };

  const resetLocal = () => {
    localStorage.removeItem('bohlam-cms-content');
    window.location.reload();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Bohlam Studio CMS"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {!unlocked ? (
        <form className="modal-card form" onSubmit={unlock}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 400, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Lock size={20} style={{ color: 'var(--accent)' }} /> Studio <em>CMS</em>
            </h3>
            <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
          </div>
          <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 14 }}>
            Enter passcode to edit portfolio content without touching code. (Default: <strong>bohlam</strong>)
          </p>
          <label className="field">
            <span className="mono">Passcode</span>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus required />
          </label>
          <button type="submit" className="btn btn-accent">Unlock CMS</button>
        </form>
      ) : (
        <div className="cms-panel">
          <div className="cms-head">
            <div>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 30, fontWeight: 400 }}>
                Bohlam <em style={{ color: 'var(--accent)' }}>Studio CMS</em>
              </h3>
              <p className="mono" style={{ margin: '2px 0 0', color: 'var(--ink-muted)' }}>
                Edit copy, photos, films &amp; services — zero code needed
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="btn btn-accent btn-sm" onClick={saveAll} disabled={saving}>
                <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" className="btn btn-line btn-sm" onClick={exportJson}>
                <Download size={14} /> Export JSON
              </button>
              <label className="btn btn-line btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Import
                <input type="file" accept=".json" onChange={importJson} hidden />
              </label>
              <button type="button" className="icon-btn" onClick={resetLocal} title="Reset to server content.json">
                <RotateCcw size={15} />
              </button>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close CMS">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="cms-tabs">
            {[
              ['site', 'Site & Hero'],
              ['photos', `Photos (${draft.photos.length})`],
              ['films', `Films (${draft.films.length})`],
              ['about', 'About & Services'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`chip ${tab === id ? 'is-active' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="cms-body">
            {tab === 'site' && (
              <div className="cms-grid">
                <label className="field"><span className="mono">Brand Name</span><input value={draft.site.brand} onChange={(e) => updateSite('brand', e.target.value)} /></label>
                <label className="field"><span className="mono">Role Tagline</span><input value={draft.site.role} onChange={(e) => updateSite('role', e.target.value)} /></label>
                <label className="field"><span className="mono">Hero Line 1</span><input value={draft.site.heroLine1} onChange={(e) => updateSite('heroLine1', e.target.value)} /></label>
                <label className="field"><span className="mono">Hero Line 2 (Italic)</span><input value={draft.site.heroLine2} onChange={(e) => updateSite('heroLine2', e.target.value)} /></label>
                <label className="field"><span className="mono">Phone Display</span><input value={draft.site.phoneDisplay} onChange={(e) => updateSite('phoneDisplay', e.target.value)} /></label>
                <label className="field"><span className="mono">WhatsApp (628...)</span><input value={draft.site.whatsapp} onChange={(e) => updateSite('whatsapp', e.target.value)} /></label>
                <label className="field"><span className="mono">Email</span><input value={draft.site.email} onChange={(e) => updateSite('email', e.target.value)} /></label>
                <label className="field"><span className="mono">Instagram URL</span><input value={draft.site.instagram} onChange={(e) => updateSite('instagram', e.target.value)} /></label>
                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {draft.site.stats.map((st, idx) => (
                    <div key={idx} className="cms-card">
                      <label className="field"><span className="mono">Stat #{idx + 1} Value</span><input value={st.value} onChange={(e) => updateStat(idx, 'value', e.target.value)} /></label>
                      <label className="field" style={{ marginTop: 8 }}><span className="mono">Label</span><input value={st.label} onChange={(e) => updateStat(idx, 'label', e.target.value)} /></label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'photos' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 10, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>Files upload to public/uploads/</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> Upload Photo
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                    </label>
                    <button type="button" className="btn btn-line btn-sm" onClick={addPhoto}><Plus size={14} /> Add URL</button>
                  </div>
                </div>
                <div className="cms-photo-grid">
                  {draft.photos.map((p) => (
                    <div key={p.id} className="cms-photo-card">
                      <img src={p.sm} alt={`#${p.nn}`} loading="lazy" />
                      <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="mono">#{p.nn}</span>
                          <button type="button" onClick={() => deletePhoto(p.id)} title="Remove" style={{ color: 'var(--accent)' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <select
                          className="cms-select"
                          value={p.genre}
                          onChange={(e) => updatePhotoGenre(p.id, e.target.value)}
                        >
                          {draft.photoGenres.filter((g) => g.id !== 'all').map((g) => (
                            <option key={g.id} value={g.id}>{g.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'films' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>Edit titles, categories, links or add new reels</span>
                  <button type="button" className="btn btn-accent btn-sm" onClick={addFilm}><Plus size={14} /> Add Film</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {draft.films.map((f, idx) => (
                    <div key={f.id} className="cms-card">
                      <div className="cms-grid">
                        <label className="field"><span className="mono">Title</span><input value={f.title} onChange={(e) => updateFilm(idx, 'title', e.target.value)} /></label>
                        <label className="field"><span className="mono">Description</span><input value={f.description} onChange={(e) => updateFilm(idx, 'description', e.target.value)} /></label>
                        <label className="field">
                          <span className="mono">Category</span>
                          <select className="cms-select" value={f.category} onChange={(e) => updateFilm(idx, 'category', e.target.value)}>
                            {draft.filmCategories.filter((c) => c.id !== 'all').map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                          </select>
                        </label>
                        <label className="field"><span className="mono">Platform</span><input value={f.platform} onChange={(e) => updateFilm(idx, 'platform', e.target.value)} /></label>
                        <label className="field" style={{ gridColumn: '1 / -1' }}><span className="mono">Watch Full Video URL</span><input value={f.link} onChange={(e) => updateFilm(idx, 'link', e.target.value)} /></label>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                        <button type="button" className="btn btn-line btn-sm" onClick={() => deleteFilm(idx)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <label className="field"><span className="mono">Profile Photo URL</span><input value={draft.site.profileImage} onChange={(e) => updateSite('profileImage', e.target.value)} /></label>
                <label className="field"><span className="mono">About Paragraph 1</span><textarea rows={3} value={draft.site.aboutLead} onChange={(e) => updateSite('aboutLead', e.target.value)} /></label>
                <label className="field"><span className="mono">About Paragraph 2</span><textarea rows={3} value={draft.site.aboutBody} onChange={(e) => updateSite('aboutBody', e.target.value)} /></label>
                <div className="cms-grid">
                  {draft.services.map((svc, idx) => (
                    <div key={svc.no} className="cms-card">
                      <label className="field"><span className="mono">Service {svc.no} Title</span><input value={svc.title} onChange={(e) => updateService(idx, 'title', e.target.value)} /></label>
                      <label className="field" style={{ marginTop: 8 }}><span className="mono">Description</span><textarea rows={2} value={svc.description} onChange={(e) => updateService(idx, 'description', e.target.value)} /></label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
