import React, { useEffect, useMemo, useState } from 'react';
import { FALLBACK_IMAGE } from './PhotoCard';

export default function CollectionsModal({ isOpen, photos, onClose, onSelectCategory }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const collections = useMemo(() => {
    const grouped = new Map();
    photos.forEach((p) => {
      const cat = p.category || 'General';
      if (!grouped.has(cat)) {
        grouped.set(cat, {
          name: cat,
          items: [],
          locations: new Set(),
          favorites: 0,
        });
      }
      const entry = grouped.get(cat);
      entry.items.push(p);
      if (p.location) entry.locations.add(p.location);
      if (p.isFavorite) entry.favorites += 1;
    });

    const list = Array.from(grouped.values()).map((entry) => ({
      ...entry,
      locationsText: Array.from(entry.locations).slice(0, 3).join(', '),
    }));

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.locationsText.toLowerCase().includes(q)
    );
  }, [photos, query]);

  if (!isOpen) return null;

  return (
    <div
      className="admin-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="collections-modal-title"
    >
      <div className="admin-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div className="modal-title-group">
            <span className="modal-badge-icon" aria-hidden="true">
              🗂️
            </span>
            <div>
              <h2 id="collections-modal-title">Archive Collections</h2>
              <p className="admin-modal-subtitle">
                {collections.length} historical collections curated across the gallery
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-x-btn"
            onClick={onClose}
            aria-label="Close collections modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-search-wrap">
          <input
            type="text"
            className="modal-search-input"
            placeholder="🔍 Filter by collection or location..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="collections-scroll-list">
          {collections.map((col) => {
            const slug = col.name.toLowerCase().replace(/\s+/g, '-');
            return (
              <div key={col.name} className="collection-summary-card">
                <div className="collection-card-top">
                  <div>
                    <strong>{col.name}</strong>
                    <span className="collection-locations">
                      📍 {col.locationsText || 'Global Archive'} • 🖼️ {col.items.length}{' '}
                      {col.items.length === 1 ? 'artifact' : 'artifacts'} • ★ {col.favorites} favorites
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`category-tag cat-${slug} collection-filter-btn`}
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(col.name);
                      onClose();
                    }}
                  >
                    Filter Table
                  </button>
                </div>
                <div className="collection-thumbs">
                  {col.items.slice(0, 4).map((item) => (
                    <img
                      key={item.id}
                      src={item.imageUrl || FALLBACK_IMAGE}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="admin-modal-footer between">
          <span className="footer-count-note">
            Total {photos.length} artifacts published across {collections.length} collections
          </span>
          <button type="button" className="primary-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
