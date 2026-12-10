import React, { useEffect, useState } from 'react';
import { FALLBACK_IMAGE } from './PhotoCard';

export default function LightboxModal({
  photo,
  photos,
  onClose,
  onNavigate,
  toggleFavorite,
  onDownload,
  showFavorite = true,
}) {
  const [imgSrc, setImgSrc] = useState(photo?.imageUrl || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(photo?.imageUrl || FALLBACK_IMAGE);
  }, [photo]);

  useEffect(() => {
    if (!photo) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        onNavigate(1);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        onNavigate(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, photos.length, onClose, onNavigate]);

  if (!photo) return null;

  const currentIndex = photos.findIndex((item) => item.id === photo.id);
  const categorySlug = (photo.category || 'general')
    .toLowerCase()
    .replace(/\s+/g, '-');

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
    >
      <div
        className="lightbox-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        <div className="lightbox-media-pane">
          <img
            src={imgSrc}
            alt={photo.title}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
          />

          {photos.length > 1 && (
            <div className="lightbox-nav-controls">
              <button
                type="button"
                className="lightbox-arrow"
                onClick={() => onNavigate(-1)}
                aria-label="Previous artifact"
              >
                ← Prev
              </button>
              <span className="lightbox-counter">
                {currentIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                className="lightbox-arrow"
                onClick={() => onNavigate(1)}
                aria-label="Next artifact"
              >
                Next →
              </button>
            </div>
          )}
        </div>

        <div className="lightbox-info-pane">
          <div className="card-meta-row">
            <span className={`category-tag cat-${categorySlug}`}>
              {photo.category}
            </span>
            {photo.yearLabel && (
              <span className="year-pill inline">{photo.yearLabel}</span>
            )}
          </div>

          <h2 id="lightbox-title">{photo.title}</h2>

          {photo.location && (
            <p className="lightbox-location">📍 {photo.location}</p>
          )}

          <p className="lightbox-description">{photo.description}</p>

          <div className="lightbox-actions">
            {showFavorite && (
              <button
                type="button"
                onClick={() => toggleFavorite(photo.id)}
                className={`fav-btn ${photo.isFavorite ? 'favorited' : ''}`}
              >
                {photo.isFavorite ? '★ Favorited' : '☆ Add to Favorites'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onDownload(photo)}
              className="download-btn"
            >
              ⬇ Open / Download
            </button>
          </div>

          <p className="lightbox-hint">
            Tip: Use ← / → arrow keys to browse artifacts, Esc to close.
          </p>
        </div>
      </div>
    </div>
  );
}
