import { useCallback, useEffect, useMemo, useState } from 'react';
import AuthContext from '../contexts/AuthContext.js';

const readResponse = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const restoreSession = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = await readResponse(response);
        if (!controller.signal.aborted) setUser(data.user ?? null);
      } catch {
        // A failed session check leaves the app in its logged-out state.
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    restoreSession();
    return () => controller.abort();
  }, []);

  const submitCredentials = useCallback(async (endpoint, credentials) => {
    const response = await fetch(`/api/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(credentials),
    });

    const data = await readResponse(response);
    if (!response.ok) {
      throw new Error(data.error || data.message || 'Authentication failed.');
    }

    setUser(data.user ?? null);
    return data.user;
  }, []);

  const login = useCallback(
    (email, password) => submitCredentials('login', { email, password }),
    [submitCredentials],
  );

  const register = useCallback(
    (email, password) => submitCredentials('register', { email, password }),
    [submitCredentials],
  );

  const logout = useCallback(async () => {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
    const data = await readResponse(response);

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Unable to log out.');
    }

    setUser(null);
  }, []);

  const clearUser = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout, clearUser }),
    [user, isLoading, login, register, logout, clearUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
