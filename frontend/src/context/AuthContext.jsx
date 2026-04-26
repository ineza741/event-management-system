import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, clearAuthSession, persistAuthSession, readStoredUser } from '../lib/api';

const AuthContext = createContext(null);
const DEMO_PASSWORD = 'password123';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = readStoredUser();
    return stored ? JSON.parse(stored) : null;
  });
  const [rememberSession, setRememberSession] = useState(() => localStorage.getItem('ems-remember') === 'true');

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ems-remember', String(rememberSession));
    }
  }, [currentUser, rememberSession]);

  const login = async ({ email, password, remember }) => {
    const payload = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, remember })
    });
    persistAuthSession({ user: payload.user, token: payload.token, remember: Boolean(remember) });
    setRememberSession(Boolean(remember));
    setCurrentUser(payload.user);
    return payload.user;
  };

  const register = async ({ firstName, lastName, email, phone, username, role, password }) => {
    const payload = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ firstName, lastName, email, phone, username, role, password })
    });
    persistAuthSession({ user: payload.user, token: payload.token, remember: true });
    setRememberSession(true);
    setCurrentUser(payload.user);
    return payload.user;
  };

  const logout = () => {
    clearAuthSession();
    setCurrentUser(null);
  };

  const value = useMemo(() => ({ currentUser, login, register, logout, demoPassword: DEMO_PASSWORD }), [currentUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
