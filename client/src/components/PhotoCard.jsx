import React, { useState } from 'react';

export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%231e293b'/><stop offset='100%25' stop-color='%230f172a'/></linearGradient></defs><rect width='800' height='500' fill='url(%23g)'/><text x='50%25' y='46%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-family='sans-serif' font-size='26' font-weight='600'>Archive Image Unavailable</text><text x='50%25' y='56%25' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='sans-serif' font-size='16'>Click Inspect to view artifact details</text></svg>";

export default function PhotoCard({
  photo,
  currentUser,
  toggleFavorite,
  deletePhoto,
  onSelect,
  onDownload,
  onEdit,
  showFavorite = true,
  viewMode = 'grid',
}) {
  const [imgSrc, setImgSrc] = useState(photo.imageUrl || FALLBACK_IMAGE);
  const [imgLoaded, setImgLoaded] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const categorySlug = (photo.category || 'general')
    .toLowerCase()
    .replace(/\s+/g, '-');

  const handleDownload = (e) => {
    e.stopPropagation();
    if (onDownload) {
      onDownload(photo);
    } else {
      window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <article
      className={`photo-card ${viewMode === 'timeline' ? 'timeline-card' : ''}`}
    >
      <div
        className="card-media"
        onClick={() => onSelect && onSelect(photo)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && onSelect) {
            e.preventDefault();
            onSelect(photo);
          }
        }}
        aria-label={`Inspect ${photo.title}`}
      >
        <img
          src={imgSrc}
          alt={photo.title}
          loading="lazy"
          className={imgLoaded ? 'loaded' : ''}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgSrc(FALLBACK_IMAGE);
            setImgLoaded(true);
          }}
        />
        <div className="media-overlay">
          {photo.yearLabel && (
            <span className="year-pill">{photo.yearLabel}</span>
          )}
          <span className="inspect-chip">🔍 Quick View</span>
        </div>
      </div>

      <div className="card-content">
        <div className="card-meta-row">
          <span className={`category-tag cat-${categorySlug}`}>
            {photo.category}
          </span>
          {photo.location && (
            <span className="location-meta" title={photo.location}>
              📍 {photo.location}
            </span>
          )}
        </div>

        <h3
          className="card-title-clickable"
          onClick={() => onSelect && onSelect(photo)}
        >
          {photo.title}
        </h3>

        <p>{photo.description}</p>

        <div className="card-actions">
          {showFavorite && (
            <button
              type="button"
              onClick={() => toggleFavorite(photo.id)}
              className={`fav-btn ${photo.isFavorite ? 'favorited' : ''}`}
              title="Add to favorites"
            >
              {photo.isFavorite ? '★ Favorited' : '☆ Favorite'}
            </button>
          )}

          {onEdit && isAdmin && (
            <button
              type="button"
              onClick={() => onEdit(photo)}
              className="download-btn"
              title="Edit artifact"
            >
              ✏️ Edit
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="download-btn"
            title="Download image"
          >
            ⬇ Download
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => deletePhoto(photo.id)}
              className="delete-btn"
              title="Admin only: Delete photo"
            >
              ✖ Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
