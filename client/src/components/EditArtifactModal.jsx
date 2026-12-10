import React, { useEffect, useState } from 'react';
import { FALLBACK_IMAGE } from './PhotoCard';

export default function EditArtifactModal({ photo, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Science',
    yearLabel: '',
    location: '',
    imageUrl: '',
    description: '',
  });

  useEffect(() => {
    if (photo) {
      setFormData({
        title: photo.title || '',
        category: photo.category || 'Science',
        yearLabel: photo.yearLabel || '',
        location: photo.location || '',
        imageUrl: photo.imageUrl || '',
        description: photo.description || '',
      });
    }
  }, [photo]);

  useEffect(() => {
    if (!photo) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.imageUrl.trim()) return;
    const parsedYear = parseInt(formData.yearLabel, 10);
    onSave(photo.id, {
      ...formData,
      title: formData.title.trim(),
      imageUrl: formData.imageUrl.trim(),
      location: formData.location.trim(),
      yearLabel: formData.yearLabel.trim(),
      description: formData.description.trim(),
      year: Number.isNaN(parsedYear) ? photo.year : parsedYear,
    });
  };

  return (
    <div
      className="admin-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-artifact-title"
    >
      <div className="admin-modal-panel edit-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div>
            <h2 id="edit-artifact-title">✏️ Edit Artifact</h2>
            <p className="admin-modal-subtitle">
              Update details for Artifact #{photo.id}
            </p>
          </div>
          <button
            type="button"
            className="modal-x-btn"
            onClick={onClose}
            aria-label="Close edit modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-modal-form">
          <div className="edit-preview-strip">
            <img
              src={formData.imageUrl || FALLBACK_IMAGE}
              alt={formData.title || 'Preview'}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
            <div className="edit-preview-meta">
              <span className="eyebrow-pill">{formData.category}</span>
              <strong>{formData.title || 'Untitled Artifact'}</strong>
              <span>{formData.location || 'Location not specified'}</span>
            </div>
          </div>

          <label className="field-label" htmlFor="edit-title">
            Artifact Title
          </label>
          <input
            id="edit-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <div className="upload-two-col">
            <div>
              <label className="field-label" htmlFor="edit-category">
                Category
              </label>
              <select
                id="edit-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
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
              <label className="field-label" htmlFor="edit-year">
                Year / Date Label
              </label>
              <input
                id="edit-year"
                name="yearLabel"
                value={formData.yearLabel}
                onChange={handleChange}
                placeholder="e.g. 632–634 CE"
              />
            </div>
          </div>

          <label className="field-label" htmlFor="edit-location">
            Location
          </label>
          <input
            id="edit-location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Medina, Arabian Peninsula"
          />

          <label className="field-label" htmlFor="edit-image">
            Image URL
          </label>
          <input
            id="edit-image"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            required
          />

          <label className="field-label" htmlFor="edit-description">
            Description
          </label>
          <textarea
            id="edit-description"
            name="description"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <div className="admin-modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
