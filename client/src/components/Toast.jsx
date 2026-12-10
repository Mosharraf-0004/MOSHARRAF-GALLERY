import React from 'react';

export default function Toast({ toast, onDismiss, onUndo }) {
  if (!toast) return null;

  return (
    <div className={`toast-banner ${toast.type || 'info'}`} role="status" aria-live="polite">
      <span className="toast-message">{toast.message}</span>
      <div className="toast-actions">
        {toast.canUndo && onUndo && (
          <button type="button" className="toast-undo-btn" onClick={onUndo}>
            Undo
          </button>
        )}
        <button
          type="button"
          className="toast-close-btn"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
