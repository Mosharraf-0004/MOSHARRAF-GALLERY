const API_BASE = process.env.REACT_APP_API_URL || '/api';

export function isApiActive() {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return false;
  }
  if (process.env.NODE_ENV === 'test' && !window.__ENABLE_TEST_API__) {
    return false;
  }
  return true;
}

export class ApiRequestError extends Error {
  constructor(message, status, isOffline = false) {
    super(message);
    this.status = status;
    this.isOffline = isOffline;
  }
}

async function requestJson(path, options = {}) {
  if (!isApiActive()) {
    throw new ApiRequestError('Backend API disabled in offline test mode', 0, true);
  }

  const { token, headers = {}, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiRequestError('Backend server unreachable', 0, true);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiRequestError('Backend API unavailable', response.status, true);
  }

  const data = await response.json();
  if (!response.ok) {
    throw new ApiRequestError(
      data?.error || 'Request failed',
      response.status,
      false
    );
  }

  return data;
}

export const api = {
  login: (payload) =>
    requestJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  fetchUsers: (token) => requestJson('/auth/users', { token }),

  fetchArtifacts: () => requestJson('/artifacts'),

  createArtifact: (artifact, token) =>
    requestJson('/artifacts', {
      method: 'POST',
      token,
      body: JSON.stringify(artifact),
    }),

  updateArtifact: (id, updates, token) =>
    requestJson(`/artifacts/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(updates),
    }),

  toggleFavorite: (id) =>
    requestJson(`/artifacts/${id}/favorite`, {
      method: 'PATCH',
    }),

  deleteArtifact: (id, token) =>
    requestJson(`/artifacts/${id}`, {
      method: 'DELETE',
      token,
    }),
};
