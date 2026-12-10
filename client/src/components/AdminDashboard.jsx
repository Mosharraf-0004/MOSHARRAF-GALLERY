import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhotoCard, { FALLBACK_IMAGE } from './PhotoCard';
import LightboxModal from './LightboxModal';
import EditArtifactModal from './EditArtifactModal';
import UsersModal from './UsersModal';
import CollectionsModal from './CollectionsModal';

const CATEGORIES = [
  'All',
  'Science',
  'Politics',
  'Culture',
  'Islamic History',
  'Indian History',
  'Nature',
];

export default function AdminDashboard({
  photos,
  users,
  currentUser,
  deletePhoto,
  updatePhoto,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('table');
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [showCollectionsModal, setShowCollectionsModal] = useState(false);
  const navigate = useNavigate();

  const categoryCounts = useMemo(() => {
    const counts = { All: photos.length };
    CATEGORIES.forEach((c) => {
      if (c !== 'All') counts[c] = 0;
    });
    photos.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category] += 1;
      }
    });
    return counts;
  }, [photos]);

  const uniqueLocationsCount = useMemo(
    () => new Set(photos.map((p) => p.location).filter(Boolean)).size,
    [photos]
  );

  const activeCollectionsCount = useMemo(
    () => new Set(photos.map((p) => p.category)).size,
    [photos]
  );

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = photos.filter((photo) => {
      const matchesCat =
        categoryFilter === 'All' ? true : photo.category === categoryFilter;
      const matchesSearch =
        !q ||
        photo.title.toLowerCase().includes(q) ||
        photo.description.toLowerCase().includes(q) ||
        (photo.location && photo.location.toLowerCase().includes(q)) ||
        (photo.yearLabel && photo.yearLabel.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });

    const sorted = [...matches];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
    } else if (sortBy === 'oldest-year') {
      sorted.sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
    } else if (sortBy === 'newest-year') {
      sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [photos, searchQuery, categoryFilter, sortBy]);

  const selectedPhoto = useMemo(
    () => filteredPhotos.find((p) => p.id === selectedPhotoId) || null,
    [filteredPhotos, selectedPhotoId]
  );

  if (currentUser?.role !== 'admin') {
    return (
      <div className="center-container">
        <div className="form-card access-denied-card">
          <h2>🔒 Access Restricted</h2>
          <p>
            Only an <strong>Administrator</strong> can open the Admin Dashboard.
          </p>
          <button
            type="button"
            onClick={() => navigate('/gallery')}
            className="primary-btn"
          >
            Return to Gallery
          </button>
        </div>
      </div>
    );
  }

  const handleNavigateLightbox = (direction) => {
    if (!selectedPhoto || filteredPhotos.length <= 1) return;
    const idx = filteredPhotos.findIndex((p) => p.id === selectedPhoto.id);
    const nextIdx = (idx + direction + filteredPhotos.length) % filteredPhotos.length;
    setSelectedPhotoId(filteredPhotos[nextIdx].id);
  };

  const handleDownload = (photo) => {
    window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
    if (onNotify) {
      onNotify(`Opened "${photo.title}" image in a new tab.`);
    }
  };

  return (
    <main className="page-padding admin-dashboard-page">
      <div className="admin-dash-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="admin-dash-sub">
            Logged in as{' '}
            <span className="admin-dash-email">
              {currentUser.email || 'admin@historyarchive.com'}
            </span>
          </p>
        </div>

        <Link to="/upload" className="admin-add-btn">
          + Add New Artifact
        </Link>
      </div>

      <section className="admin-kpi-grid" aria-label="Archive statistics">
        <div className="admin-kpi-card">
          <span className="kpi-icon-box" aria-hidden="true">
            📜
          </span>
          <div className="kpi-meta">
            <strong>{photos.length}</strong>
            <span>Total Gallery Artifacts</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-kpi-card clickable"
          onClick={() => setShowUsersModal(true)}
        >
          <span className="kpi-icon-box" aria-hidden="true">
            👥
          </span>
          <div className="kpi-meta">
            <div className="kpi-value-row">
              <strong>{users.length}</strong>
              <span className="kpi-view-pill">View ↗</span>
            </div>
            <span>Our Users</span>
          </div>
        </button>

        <button
          type="button"
          className="admin-kpi-card clickable"
          onClick={() => setShowCollectionsModal(true)}
        >
          <span className="kpi-icon-box" aria-hidden="true">
            🗂️
          </span>
          <div className="kpi-meta">
            <div className="kpi-value-row">
              <strong>{activeCollectionsCount}</strong>
              <span className="kpi-view-pill">View ↗</span>
            </div>
            <span>Collections</span>
          </div>
        </button>

        <div className="admin-kpi-card">
          <span className="kpi-icon-box" aria-hidden="true">
            📍
          </span>
          <div className="kpi-meta">
            <strong>{uniqueLocationsCount}</strong>
            <span>Locations Covered</span>
          </div>
        </div>
      </section>

      <section className="manage-panel">
        <div className="manage-panel-header">
          <div>
            <h2>Manage Artifacts</h2>
            <p className="manage-sub">
              Showing {filteredPhotos.length} of {photos.length} total artifacts
            </p>
          </div>

          <div className="view-toggle" role="group" aria-label="Dashboard view mode">
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              📄 Table
            </button>
            <button
              type="button"
              className={viewMode === 'cards' ? 'active' : ''}
              onClick={() => setViewMode('cards')}
            >
              🗂️ Cards
            </button>
          </div>
        </div>

        <div className="manage-toolbar">
          <div className="manage-search-wrap">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 Search by title, era, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="manage-selects">
            <label className="select-group">
              <span>Category:</span>
              <select
                className="sort-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All'
                      ? `All Categories (${photos.length})`
                      : `${cat} (${categoryCounts[cat] ?? 0})`}
                  </option>
                ))}
              </select>
            </label>

            <label className="select-group">
              <span>Sort by:</span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort artifacts"
              >
                <option value="newest">Newest Added</option>
                <option value="oldest-year">Chronological: Oldest First</option>
                <option value="newest-year">Chronological: Newest First</option>
                <option value="title">Title: A → Z</option>
              </select>
            </label>
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="empty-state-card">
            <p className="empty-message">No matching artifacts found.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="admin-table-scroll">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>THUMBNAIL</th>
                  <th>TITLE</th>
                  <th>CATEGORY</th>
                  <th>ERA / YEAR</th>
                  <th>LOCATION</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredPhotos.map((photo) => {
                  const slug = (photo.category || 'general')
                    .toLowerCase()
                    .replace(/\s+/g, '-');
                  return (
                    <tr key={photo.id}>
                      <td>
                        <img
                          src={photo.imageUrl || FALLBACK_IMAGE}
                          alt={photo.title}
                          className="table-thumb"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </td>
                      <td>
                        <strong className="table-item-title">{photo.title}</strong>
                        <span className="table-item-id">Artifact ID: #{photo.id}</span>
                      </td>
                      <td>
                        <span className={`category-tag cat-${slug}`}>
                          {photo.category}
                        </span>
                      </td>
                      <td className="muted-cell">{photo.yearLabel || photo.year || '—'}</td>
                      <td className="muted-cell">{photo.location || '—'}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-action-btn view"
                            onClick={() => setSelectedPhotoId(photo.id)}
                          >
                            👁️ View
                          </button>
                          <button
                            type="button"
                            className="table-action-btn edit"
                            onClick={() => setEditingPhoto(photo)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            className="table-action-btn delete"
                            onClick={() => deletePhoto(photo.id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="photo-grid">
            {filteredPhotos.map((photo) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                currentUser={currentUser}
                deletePhoto={deletePhoto}
                onSelect={(item) => setSelectedPhotoId(item.id)}
                onDownload={handleDownload}
                onEdit={(item) => setEditingPhoto(item)}
                showFavorite={false}
              />
            ))}
          </div>
        )}
      </section>

      <LightboxModal
        photo={selectedPhoto}
        photos={filteredPhotos}
        onClose={() => setSelectedPhotoId(null)}
        onNavigate={handleNavigateLightbox}
        onDownload={handleDownload}
        showFavorite={false}
      />

      <EditArtifactModal
        photo={editingPhoto}
        onClose={() => setEditingPhoto(null)}
        onSave={(id, updates) => {
          updatePhoto(id, updates);
          setEditingPhoto(null);
        }}
      />

      <UsersModal
        isOpen={showUsersModal}
        users={users}
        onClose={() => setShowUsersModal(false)}
      />

      <CollectionsModal
        isOpen={showCollectionsModal}
        photos={photos}
        onClose={() => setShowCollectionsModal(false)}
        onSelectCategory={(cat) => setCategoryFilter(cat)}
      />
    </main>
  );
}
