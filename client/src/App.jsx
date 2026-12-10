import React, { useState, useEffect, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import './App.css';
import initialPhotos from './data/initialPhotos';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Gallery from './components/Gallery';
import Upload from './components/Upload';
import AdminDashboard from './components/AdminDashboard';
import Toast from './components/Toast';
import { api, isApiActive } from './services/api';

export { Login, Gallery, Upload, AdminDashboard };

const SEED_VERSION = '3';

function hydrateStoredPhotos(rawPhotos) {
  if (!Array.isArray(rawPhotos)) return initialPhotos;
  const byId = new Map(initialPhotos.map((item) => [item.id, item]));
  const merged = rawPhotos.map((item) => {
    const base = byId.get(item.id);
    return base ? { ...base, ...item } : item;
  });

  if (localStorage.getItem('history_archive_seed_version') !== SEED_VERSION) {
    const existingIds = new Set(merged.map((item) => item.id));
    const missingSeeds = initialPhotos.filter((item) => !existingIds.has(item.id));
    localStorage.setItem('history_archive_seed_version', SEED_VERSION);
    return [...merged, ...missingSeeds];
  }

  return merged;
}

export default function App() {
  const [photos, setPhotos] = useState(() => {
    const saved = localStorage.getItem('history_archive_photos');
    if (!saved) {
      localStorage.setItem('history_archive_seed_version', SEED_VERSION);
      return initialPhotos;
    }
    try {
      return hydrateStoredPhotos(JSON.parse(saved));
    } catch {
      return initialPhotos;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('history_archive_user');
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('history_archive_theme') || 'dark';
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const savedUsers = localStorage.getItem('history_archive_users');
    if (!savedUsers) return [];
    try {
      const parsed = JSON.parse(savedUsers);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [authToken, setAuthToken] = useState(() => {
    return localStorage.getItem('history_archive_token') || '';
  });

  const [galleryResetSignal, setGalleryResetSignal] = useState(0);
  const [toast, setToast] = useState(null);
  const lastDeletedRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('history_archive_photos', JSON.stringify(photos));
  }, [photos]);

  useEffect(() => {
    localStorage.setItem('history_archive_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('history_archive_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isApiActive()) return undefined;
    let cancelled = false;

    api
      .fetchArtifacts()
      .then((data) => {
        if (!cancelled && Array.isArray(data.artifacts)) {
          setPhotos(data.artifacts);
        }
      })
      .catch(() => {
        // Fallback to localStorage / initialPhotos when backend isn't running
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isApiActive()) return undefined;
    if (currentUser?.role !== 'admin' || !authToken) return undefined;
    let cancelled = false;

    api
      .fetchUsers(authToken)
      .then((data) => {
        if (!cancelled && Array.isArray(data.users)) {
          setRegisteredUsers(data.users);
        }
      })
      .catch(() => {
        // Fallback to localStorage users list when backend isn't running
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser, authToken]);

  const showToast = (message, options = {}) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, ...options });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleLogin = (userData, token = '') => {
    setCurrentUser(userData);
    localStorage.setItem('history_archive_user', JSON.stringify(userData));
    if (token) {
      setAuthToken(token);
      localStorage.setItem('history_archive_token', token);
    }

    if (userData.role === 'user') {
      setRegisteredUsers((prev) => {
        const emailLower = (userData.email || '').toLowerCase();
        const existing = prev.find(
          (u) => (u.email || '').toLowerCase() === emailLower
        );
        if (existing) {
          return prev.map((u) =>
            (u.email || '').toLowerCase() === emailLower
              ? { ...u, username: userData.username, lastActive: 'Just now', status: 'Active' }
              : u
          );
        }
        return [
          {
            id: userData.id || `user_${101 + prev.length}`,
            username: userData.username,
            email: userData.email,
            role: userData.role,
            lastActive: 'Just now',
            status: 'Active',
          },
          ...prev,
        ];
      });
    }

    showToast(`Welcome back, ${userData.username}!`, { type: 'success' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken('');
    localStorage.removeItem('history_archive_user');
    localStorage.removeItem('history_archive_token');
    showToast('Signed out of History Archive.');
  };

  const addPhoto = (newPhoto) => {
    const tempId = Date.now();
    const localRecord = { ...newPhoto, id: tempId, isFavorite: false };
    setPhotos((prev) => [localRecord, ...prev]);
    showToast(`Published "${newPhoto.title}" to the archive.`, {
      type: 'success',
    });

    if (isApiActive() && authToken) {
      api
        .createArtifact(localRecord, authToken)
        .then((data) => {
          if (data?.artifact) {
            setPhotos((prev) =>
              prev.map((p) => (p.id === tempId ? data.artifact : p))
            );
          }
        })
        .catch(() => {});
    }
  };

  const updatePhoto = (id, updates) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    showToast(`Updated "${updates.title}".`, { type: 'success' });

    if (isApiActive() && authToken) {
      api.updateArtifact(id, updates, authToken).catch(() => {});
    }
  };

  const toggleFavorite = (id) => {
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextFav = !p.isFavorite;
        showToast(
          nextFav
            ? `Added "${p.title}" to Favorites.`
            : `Removed "${p.title}" from Favorites.`
        );
        return { ...p, isFavorite: nextFav };
      })
    );

    if (isApiActive()) {
      api.toggleFavorite(id).catch(() => {});
    }
  };

  const deletePhoto = (id) => {
    setPhotos((prev) => {
      const targetIndex = prev.findIndex((p) => p.id === id);
      if (targetIndex === -1) return prev;
      lastDeletedRef.current = {
        photo: prev[targetIndex],
        index: targetIndex,
      };
      showToast(`Deleted "${prev[targetIndex].title}".`, {
        type: 'warning',
        canUndo: true,
      });
      return prev.filter((p) => p.id !== id);
    });

    if (isApiActive() && authToken) {
      api.deleteArtifact(id, authToken).catch(() => {});
    }
  };

  const handleUndoDelete = () => {
    if (!lastDeletedRef.current) return;
    const { photo, index } = lastDeletedRef.current;
    lastDeletedRef.current = null;
    setPhotos((prev) => {
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, photo);
      return next;
    });
    showToast(`Restored "${photo.title}".`, { type: 'success' });

    if (isApiActive() && authToken) {
      api.createArtifact(photo, authToken).catch(() => {});
    }
  };

  return (
    <Router>
      <div className={`app-layout theme-${theme}`}>
        <Navbar
          currentUser={currentUser}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={() =>
            setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
          }
          onBrandClick={() => setGalleryResetSignal((n) => n + 1)}
        />

        <Routes>
          <Route
            path="/"
            element={
              currentUser ? (
                <Navigate
                  to={currentUser.role === 'admin' ? '/dashboard' : '/gallery'}
                  replace
                />
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              <AdminDashboard
                photos={photos}
                users={registeredUsers}
                currentUser={currentUser}
                deletePhoto={deletePhoto}
                updatePhoto={updatePhoto}
                onNotify={(msg) => showToast(msg)}
              />
            }
          />
          <Route
            path="/gallery"
            element={
              currentUser ? (
                <Gallery
                  photos={photos}
                  currentUser={currentUser}
                  toggleFavorite={toggleFavorite}
                  deletePhoto={deletePhoto}
                  onNotify={(msg) => showToast(msg)}
                  resetSignal={galleryResetSignal}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/upload"
            element={<Upload currentUser={currentUser} addPhoto={addPhoto} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toast
          toast={toast}
          onDismiss={() => setToast(null)}
          onUndo={handleUndoDelete}
        />
      </div>
    </Router>
  );
}
