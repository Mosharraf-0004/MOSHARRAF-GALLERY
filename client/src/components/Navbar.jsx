import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function UserAvatarIcon({ isAdmin, username }) {
  const initial = (username || (isAdmin ? 'A' : 'U')).charAt(0).toUpperCase();
  return (
    <span className={`user-avatar ${isAdmin ? 'admin' : 'user'}`} aria-hidden="true">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isAdmin ? (
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        ) : (
          <>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </>
        )}
      </svg>
      <span className="user-avatar-initial">{initial}</span>
    </span>
  );
}

export default function Navbar({
  currentUser,
  onLogout,
  theme,
  onToggleTheme,
  onBrandClick,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentUser, location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={currentUser ? (isAdmin ? '/dashboard' : '/gallery') : '/'}
          className="nav-brand"
          onClick={() => {
            if (currentUser && !isAdmin && onBrandClick) onBrandClick();
          }}
        >
          <span className="brand-emblem" aria-hidden="true">
            📜
          </span>
          <div className="brand-text">
            <h2>History Archive</h2>
            <span className="brand-tagline">Curated Visual Timeline</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {currentUser ? (
            <>
              {isAdmin && (
                <Link
                  to="/dashboard"
                  className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                >
                  ⚙️ Dashboard
                </Link>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                className="icon-btn"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>

              <div className="user-menu-wrapper" ref={menuRef}>
                <button
                  type="button"
                  className={`user-logo-btn ${isAdmin ? 'admin' : 'user'} ${menuOpen ? 'open' : ''}`}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Open account menu"
                  title={currentUser.username}
                >
                  <UserAvatarIcon isAdmin={isAdmin} username={currentUser.username} />
                </button>

                {menuOpen && (
                  <div className="user-dropdown" role="menu">
                    <div className="user-dropdown-header">
                      <span className="dropdown-name">
                        {isAdmin ? `Admin: ${currentUser.username}` : `User: ${currentUser.username}`}
                      </span>
                      <span className="dropdown-email">
                        {currentUser.email ||
                          `${(currentUser.username || 'user').toLowerCase().replace(/[^a-z0-9]/g, '')}@historyarchive.com`}
                      </span>
                      <span className="dropdown-role">
                        {isAdmin ? 'Administrator Access' : 'Standard User'}
                      </span>
                    </div>
                    <div className="user-dropdown-divider" />
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-logout-btn"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                        navigate('/');
                      }}
                    >
                      <span>🚪</span>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleTheme}
                className="icon-btn"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              <Link to="/" className="nav-link active">
                Login
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
