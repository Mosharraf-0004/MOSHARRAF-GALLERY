import React, { useEffect, useMemo, useState } from 'react';

export default function UsersModal({ isOpen, users, onClose }) {
  const [emailQuery, setEmailQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredUsers = useMemo(() => {
    const q = emailQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q))
    );
  }, [users, emailQuery]);

  if (!isOpen) return null;

  return (
    <div
      className="admin-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="users-modal-title"
    >
      <div className="admin-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div className="modal-title-group">
            <span className="modal-badge-icon" aria-hidden="true">
              👥
            </span>
            <div>
              <h2 id="users-modal-title">Our Users</h2>
              <p className="admin-modal-subtitle">
                Registered users who logged in and use History Archive ({users.length})
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-x-btn"
            onClick={onClose}
            aria-label="Close users modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-search-wrap">
          <input
            type="text"
            className="modal-search-input"
            placeholder="🔍 Filter users by email or name..."
            value={emailQuery}
            onChange={(e) => setEmailQuery(e.target.value)}
          />
        </div>

        <div className="users-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>USER ACCOUNT</th>
                <th>ROLE</th>
                <th>LAST ACTIVE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="table-empty-cell">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id || user.email}>
                    <td>
                      <div className="user-cell">
                        <span className="user-cell-avatar" aria-hidden="true">
                          {(user.username || user.email || 'U').charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <strong className="user-cell-email">{user.email}</strong>
                          <span className="user-cell-sub">
                            {user.username} • ID: {user.id}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`table-role-pill ${user.role}`}>
                        {user.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="muted-cell">{user.lastActive || 'Just now'}</td>
                    <td>
                      <span className="status-active-pill">● {user.status || 'Active'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-modal-footer between">
          <span className="footer-count-note">
            Total {users.length} registered {users.length === 1 ? 'user' : 'users'} recorded
          </span>
          <button type="button" className="primary-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
