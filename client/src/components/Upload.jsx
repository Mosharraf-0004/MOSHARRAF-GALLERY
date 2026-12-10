import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FALLBACK_IMAGE } from './PhotoCard';

export default function Upload({ currentUser, addPhoto }) {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Science',
    yearLabel: '',
    location: '',
    imageUrl: '',
    description: '',
  });
  const navigate = useNavigate();

  if (currentUser?.role !== 'admin') {
    return (
      <div className="center-container">
        <div className="form-card access-denied-card">
          <h2>🔒 Access Restricted</h2>
          <p>
            You are currently logged in as a standard <strong>User</strong>.
            Only an <strong>Admin</strong> can upload new historical archives.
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title && formData.imageUrl) {
      const parsedYear = parseInt(formData.yearLabel, 10);
      addPhoto({
        ...formData,
        year: Number.isNaN(parsedYear) ? new Date().getFullYear() : parsedYear,
      });
      navigate('/dashboard');
    }
  };

  const previewImage = formData.imageUrl.trim() || FALLBACK_IMAGE;
  const categorySlug = (formData.category || 'science')
    .toLowerCase()
    .replace(/\s+/g, '-');

  return (
    <div className="page-padding">
      <div className="upload-studio">
        <form onSubmit={handleSubmit} className="form-card upload-card">
          <h2>Upload Historical Event</h2>
          <div className="tab-description admin">
            Logged in as <strong>Admin</strong>: You have permission to publish
            new historical records to the archive.
          </div>

          <label className="field-label" htmlFor="upload-title">
            Event Title
          </label>
          <input
            id="upload-title"
            name="title"
            placeholder="Event Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <div className="upload-two-col">
            <div>
              <label className="field-label" htmlFor="upload-category">
                Category
              </label>
              <select
                id="upload-category"
                name="category"
                onChange={handleChange}
                value={formData.category}
              >
                <option value="Science">Science</option>
                <option value="Politics">Politics</option>
                <option value="Culture">Culture</option>
                <option value="Islamic History">Islamic History</option>
                <option value="Indian History">Indian History</option>
                <option value="Nature">Nature</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="upload-year">
                Year / Date
              </label>
              <input
                id="upload-year"
                name="yearLabel"
                placeholder="e.g. 1969 or July 1969"
                value={formData.yearLabel}
                onChange={handleChange}
              />
            </div>
          </div>

          <label className="field-label" htmlFor="upload-location">
            Location (optional)
          </label>
          <input
            id="upload-location"
            name="location"
            placeholder="e.g. Paris, France"
            value={formData.location}
            onChange={handleChange}
          />

          <label className="field-label" htmlFor="upload-image">
            Direct Image URL
          </label>
          <input
            id="upload-image"
            name="imageUrl"
            placeholder="Direct Image URL (e.g. https://...)"
            value={formData.imageUrl}
            onChange={handleChange}
            required
          />

          <label className="field-label" htmlFor="upload-description">
            Description
          </label>
          <textarea
            id="upload-description"
            name="description"
            placeholder="Description of the event..."
            value={formData.description}
            onChange={handleChange}
            rows="3"
            required
          />

          <button type="submit" className="primary-btn admin-btn">
            Publish to Archive
          </button>
        </form>

        <aside className="upload-preview-pane" aria-label="Live card preview">
          <span className="eyebrow-pill">👁️ Live Card Preview</span>
          <div className="photo-card preview-card">
            <div className="card-media">
              <img
                src={previewImage}
                alt={formData.title || 'Preview'}
                className="loaded"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <div className="media-overlay">
                {formData.yearLabel && (
                  <span className="year-pill">{formData.yearLabel}</span>
                )}
              </div>
            </div>
            <div className="card-content">
              <div className="card-meta-row">
                <span className={`category-tag cat-${categorySlug}`}>
                  {formData.category}
                </span>
                {formData.location && (
                  <span className="location-meta">📍 {formData.location}</span>
                )}
              </div>
              <h3>{formData.title || 'Your Event Title'}</h3>
              <p>
                {formData.description ||
                  'Your historical event summary will appear here in the gallery grid.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
