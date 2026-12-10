import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import loginBg from '../assets/login-bg.jpg';
import { api, isApiActive } from '../services/api';

export default function Login({ onLogin }) {
  const [activeTab, setActiveTab] = useState('user');
  const [userUsername, setUserUsername] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const completeLocalUserLogin = (cleanName) => {
    const fallbackEmail = `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}@historyarchive.com`;
    onLogin({
      username: cleanName,
      email: userEmail.trim() || fallbackEmail,
      role: 'user',
    });
    navigate('/gallery');
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();
    if (!userUsername.trim()) return;

    const cleanName = userUsername.trim();
    if (!isApiActive()) {
      completeLocalUserLogin(cleanName);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const data = await api.login({
        role: 'user',
        username: cleanName,
        email: userEmail.trim(),
      });
      onLogin(data.user, data.token);
      navigate('/gallery');
    } catch (err) {
      if (err.isOffline) {
        completeLocalUserLogin(cleanName);
      } else {
        setErrorMessage(err.message || 'Unable to sign in.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const completeLocalAdminLogin = () => {
    if (
      adminUsername.trim().toLowerCase() === 'admin' &&
      adminPassword === 'admin123'
    ) {
      onLogin({
        username: adminUsername.trim(),
        email: 'admin@historyarchive.com',
        role: 'admin',
      });
      navigate('/dashboard');
    } else {
      setErrorMessage(
        'Invalid admin credentials! Use demo credentials: admin / admin123'
      );
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isApiActive()) {
      completeLocalAdminLogin();
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.login({
        role: 'admin',
        username: adminUsername.trim(),
        password: adminPassword,
      });
      onLogin(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      if (err.isOffline) {
        completeLocalAdminLogin();
      } else {
        setErrorMessage(
          err.message ||
            'Invalid admin credentials! Use demo credentials: admin / admin123'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setAdminUsername('admin');
    setAdminPassword('admin123');
    setErrorMessage('');
  };

  const fillDemoUser = () => {
    setUserUsername('StudentUser');
    setUserEmail('student@historyarchive.com');
    setErrorMessage('');
  };

  return (
    <div className="center-container login-stage">
      <div
        className="login-bg-image"
        style={{ backgroundImage: `url(${loginBg})` }}
        aria-hidden="true"
      />
      <div className="login-bg-scrim" aria-hidden="true" />
      <div className="login-showcase">
        <div className="login-editorial-panel">
          <span className="eyebrow-pill">✨ Interactive Historical Archive</span>
          <h1 className="editorial-heading">
            Explore humanity&apos;s defining moments in high detail.
          </h1>
          <p className="editorial-copy">
            Curate favorites, inspect artifacts in an interactive lightbox, filter
            across eras and categories, or publish new archival records as an
            administrator.
          </p>
          <div className="feature-pills">
            <span>🔍 Instant Search</span>
            <span>🖼️ Lightbox Slideshow</span>
            <span>⏳ Timeline View</span>
            <span>⭐ Personal Favorites</span>
          </div>
        </div>

        <div className="form-card">
          <div className="form-card-header">
            <h2>History Archive Login</h2>
            <p className="login-subtitle">
              Please select your account type to proceed
            </p>
          </div>

          <div className="tab-container">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'user' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('user');
                setErrorMessage('');
              }}
            >
              👤 User Login
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('admin');
                setErrorMessage('');
              }}
            >
              🛡️ Admin Login
            </button>
          </div>

          {errorMessage && <div className="error-banner">{errorMessage}</div>}

          {activeTab === 'user' ? (
            <form onSubmit={handleUserLogin} className="login-form">
              <div className="tab-description">
                <strong>User Access:</strong> Browse gallery, search historical
                events, download images, and mark favorites.
              </div>

              <div className="field-stack">
                <label className="field-label" htmlFor="user-username">
                  Display Name
                </label>
                <input
                  id="user-username"
                  type="text"
                  placeholder="Enter Your Name / Username"
                  value={userUsername}
                  onChange={(e) => setUserUsername(e.target.value)}
                  required
                />
                <label className="field-label" htmlFor="user-email">
                  Email Address
                </label>
                <input
                  id="user-email"
                  type="email"
                  placeholder="Enter Your Email (e.g. you@example.com)"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                />
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSubmitting}
                >
                  Enter as User
                </button>
              </div>

              <div className="demo-credentials-box">
                <span>Quick test: Any username works for user access.</span>
                <button
                  type="button"
                  onClick={fillDemoUser}
                  className="demo-fill-btn"
                >
                  Fill Demo User
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="login-form">
              <div className="tab-description admin">
                <strong>Admin Access:</strong> Full administrative privileges
                including uploading new events and deleting entries.
              </div>

              <div className="field-stack">
                <label className="field-label" htmlFor="admin-username">
                  Admin Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  placeholder="Admin Username (admin)"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  required
                />

                <label className="field-label" htmlFor="admin-password">
                  Admin Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Admin Password (admin123)"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="primary-btn admin-btn"
                  disabled={isSubmitting}
                >
                  Enter as Administrator
                </button>
              </div>

              <div className="demo-credentials-box">
                <span>
                  <strong>Demo Admin Credentials:</strong> Username:{' '}
                  <code>admin</code> | Password: <code>admin123</code>
                </span>
                <button
                  type="button"
                  onClick={fillDemoAdmin}
                  className="demo-fill-btn"
                >
                  Auto-fill Admin Credentials
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
