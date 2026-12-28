'use client';

// Authentication via BetterAuth (Next.js /api/auth/* route handler).
// Sessions are cookie-backed; no JWT or auth token is stored in localStorage.

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authClient } from '@/lib/auth-client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [justRegistered, setJustRegistered] = useState(null);

  // Restore the BetterAuth session on mount so private routes survive reloads.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await authClient.getSession({ query: {}, fetchOptions: { credentials: 'include' } });
        if (!cancelled) setUser(data?.user || null);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data, error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message || 'Login failed');
    setUser(data.user);
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    const { data, error } = await authClient.signIn.social({
      provider: 'google',
      idToken: { token: idToken },
    });
    if (error) throw new Error(error.message || 'Google sign-in failed');
    const signedInUser = 'user' in (data || {}) ? (data as any).user : null;
    setUser(signedInUser || null);
    return signedInUser || null;
  }, []);

  const register = useCallback(async (body) => {
    const { data, error } = await authClient.signUp.email({
      name: body.name,
      email: body.email,
      password: body.password,
      image: body.photo,
      role: body.role || 'customer',
    });
    if (error) throw new Error(error.message || 'Registration failed');
    setJustRegistered(body.email);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut({ fetchOptions: { credentials: 'include' } });
    } catch {
      // ignore network errors on logout
    }
    setUser(null);
    setStore(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authClient.getSession({ query: {} });
      setUser(data?.user || null);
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
