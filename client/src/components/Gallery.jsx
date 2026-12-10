import React, { useEffect, useMemo, useState } from 'react';
import PhotoCard from './PhotoCard';
import LightboxModal from './LightboxModal';

const CATEGORIES = [
  'All',
  'Science',
  'Politics',
  'Culture',
  'Islamic History',
  'Indian History',
  'Nature',
];

export default function Gallery({
  photos,
  currentUser,
  toggleFavorite,
  deletePhoto,
  onNotify,
  resetSignal = 0,
}) {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);

  useEffect(() => {
    if (resetSignal > 0) {
      setFilter('All');
      setSearchQuery('');
      setSelectedPhotoId(null);
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [resetSignal]);

  const categoryCounts = useMemo(() => {
    const counts = { All: photos.length, Favorites: 0 };
    CATEGORIES.forEach((cat) => {
      if (cat !== 'All') counts[cat] = 0;
    });
    photos.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category] += 1;
      }
      if (p.isFavorite) {
        counts.Favorites += 1;
      }
    });
    return counts;
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = photos.filter((photo) => {
      const matchesCategory =
        filter === 'All'
          ? true
          : filter === 'Favorites'
            ? photo.isFavorite
            : photo.category === filter;

      const matchesSearch =
        !query ||
        photo.title.toLowerCase().includes(query) ||
        photo.description.toLowerCase().includes(query) ||
        (photo.location && photo.location.toLowerCase().includes(query)) ||
        (photo.yearLabel && photo.yearLabel.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });

    const sorted = [...matches];
    if (viewMode === 'timeline' || sortBy === 'oldest') {
      sorted.sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [photos, filter, searchQuery, sortBy, viewMode]);

  const selectedPhoto = useMemo(
    () => filteredPhotos.find((p) => p.id === selectedPhotoId) || null,
    [filteredPhotos, selectedPhotoId]
  );

  const handleNavigateLightbox = (direction) => {
    if (!selectedPhoto || filteredPhotos.length <= 1) return;
    const idx = filteredPhotos.findIndex((p) => p.id === selectedPhoto.id);
    const nextIdx = (idx + direction + filteredPhotos.length) % filteredPhotos.length;
    setSelectedPhotoId(filteredPhotos[nextIdx].id);
  };

  const handleSurpriseMe = () => {
    const pool = filteredPhotos.length > 0 ? filteredPhotos : photos;
    if (pool.length === 0) return;
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    setSelectedPhotoId(randomItem.id);
  };

  const handleDownload = (photo) => {
    window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
    if (onNotify) {
      onNotify(`Opened "${photo.title}" image in a new tab.`);
    }
  };

  return (
    <main className="page-padding">
      <section className="gallery-hero">
        <div className="hero-content">
          <span className="eyebrow-pill">🏛️ Digital Exhibition</span>
          <h1>Curated Historical Gallery</h1>
          <p>
            Discover pivotal breakthroughs, revolutions, and cultural milestones.
            Click any card to inspect it in the interactive archive viewer.
          </p>
        </div>

        <div className="hero-stats-panel">
          <button
            type="button"
            className={`stat-box stat-btn ${filter === 'All' ? 'active' : ''}`}
            onClick={() => setFilter('All')}
            aria-pressed={filter === 'All'}
          >
            <strong>{photos.length}</strong>
            <span>Artifacts</span>
          </button>
          <button
            type="button"
            className={`stat-box stat-btn ${filter === 'Favorites' ? 'active' : ''}`}
            onClick={() =>
              setFilter((prev) => (prev === 'Favorites' ? 'All' : 'Favorites'))
            }
            aria-pressed={filter === 'Favorites'}
          >
            <strong>{categoryCounts.Favorites}</strong>
            <span>Favorites</span>
          </button>
          <button
            type="button"
            className="surprise-btn"
            onClick={handleSurpriseMe}
            disabled={photos.length === 0}
          >
            🎲 Surprise Me
          </button>
        </div>
      </section>

      <section className="gallery-toolbar" aria-label="Gallery controls">
        <div className="search-box-container">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Search historical events by title or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="toolbar-right">
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort artifacts"
          >
            <option value="default">Sort: Featured Order</option>
            <option value="oldest">Chronological: Oldest First</option>
            <option value="newest">Chronological: Newest First</option>
            <option value="title">Title: A → Z</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
            >
              ⊞ Grid
            </button>
            <button
              type="button"
              className={viewMode === 'timeline' ? 'active' : ''}
              onClick={() => setViewMode('timeline')}
            >
              ⏳ Timeline
            </button>
          </div>
        </div>
      </section>

      <div className="filters" role="tablist" aria-label="Category filters">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={filter === cat ? 'active' : ''}
          >
            <span>{cat}</span>
            <span className="filter-count">{categoryCounts[cat] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="results-summary">
        Showing <strong>{filteredPhotos.length}</strong>{' '}
        {filteredPhotos.length === 1 ? 'artifact' : 'artifacts'}
        {filter !== 'All' ? ` in ${filter}` : ''}
        {searchQuery ? ` matching "${searchQuery}"` : ''}
      </div>

      {filteredPhotos.length === 0 ? (
        <div className="empty-state-card">
          <p className="empty-message">No historical events found.</p>
          {(searchQuery || filter !== 'All') && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setSearchQuery('');
                setFilter('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div
          className={
            viewMode === 'timeline' ? 'timeline-list' : 'photo-grid'
          }
        >
          {filteredPhotos.map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              currentUser={currentUser}
              toggleFavorite={toggleFavorite}
              deletePhoto={deletePhoto}
              onSelect={(item) => setSelectedPhotoId(item.id)}
              onDownload={handleDownload}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}

      <LightboxModal
        photo={selectedPhoto}
        photos={filteredPhotos}
        onClose={() => setSelectedPhotoId(null)}
        onNavigate={handleNavigateLightbox}
        toggleFavorite={toggleFavorite}
        onDownload={handleDownload}
      />
    </main>
  );
}
