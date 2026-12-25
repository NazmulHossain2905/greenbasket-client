'use client';

// Authentication context: stores the logged-in user and restores the session
// on mount via GET /api/auth/me using the httpOnly gb_token cookie.
// Note: the JWT is currently also written to localStorage as gb_token but is
// never read or sent as an Authorization header; remove that write during the
// auth hardening described in docs/STATUS.md.

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authAPI } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null); // manager's assigned store
  const [loading, setLoading] = useState(true); // initial restore
  const [justRegistered, setJustRegistered] = useState(null); // email after register -> login

  // restore session on mount (keeps private routes working after reload)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authAPI.me();
        if (!cancelled) {
          setUser(res.data.user);
          setStore(res.data.store || null);
          if (res.data.token) localStorage.setItem('gb_token', res.data.token);
        }
      } catch {
        localStorage.removeItem('gb_token');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('gb_token', res.data.token);
    setUser(res.data.user);
    if (res.data.store) setStore(res.data.store);
    return res.data.user;
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    const res = await authAPI.googleLogin(idToken);
    localStorage.setItem('gb_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (body) => {
    const res = await authAPI.register(body);
    setJustRegistered(body.email);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // ignore network errors on logout
    }
    localStorage.removeItem('gb_token');
    setUser(null);
    setStore(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.me();
      setUser(res.data.user);
      setStore(res.data.store || null);
    } catch {
      // ignore
    }
  }, []);

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'storeManager'
        ? '/dashboard/manager'
        : '/dashboard/customer';

  const value = {
    user,
    store,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
    refreshUser,
    dashboardPath,
    justRegistered,
    clearJustRegistered: () => setJustRegistered(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
