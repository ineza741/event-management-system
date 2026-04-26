export const API_BASE_URL = 'http://localhost:5085/api';

export const readStoredUser = () => {
  const local = localStorage.getItem('ems-user');
  const session = sessionStorage.getItem('ems-user');
  return local || session;
};

export const readStoredToken = () => {
  const local = localStorage.getItem('ems-token');
  const session = sessionStorage.getItem('ems-token');
  return local || session;
};

export const persistAuthSession = ({ user, token, remember }) => {
  localStorage.removeItem('ems-user');
  sessionStorage.removeItem('ems-user');
  localStorage.removeItem('ems-token');
  sessionStorage.removeItem('ems-token');

  if (remember) {
    localStorage.setItem('ems-user', JSON.stringify(user));
    localStorage.setItem('ems-token', token);
    localStorage.setItem('ems-remember', 'true');
  } else {
    sessionStorage.setItem('ems-user', JSON.stringify(user));
    sessionStorage.setItem('ems-token', token);
    localStorage.setItem('ems-remember', 'false');
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem('ems-user');
  sessionStorage.removeItem('ems-user');
  localStorage.removeItem('ems-token');
  sessionStorage.removeItem('ems-token');
};

export async function apiFetch(path, options = {}) {
  const token = readStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = 'Request failed.';
    try {
      const payload = await response.json();
      message = payload.message || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}
