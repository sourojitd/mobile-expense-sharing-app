import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import type { AuthUser, AuthTokens } from '../types';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  preferredCurrency?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = useCallback(async () => {
    setUser(null);
    setTokens(null);
    await api.clearTokens();
  }, []);

  // Set up logout callback on the API client
  useEffect(() => {
    api.setLogoutCallback(() => {
      clearAuth();
    });
  }, [clearAuth]);

  // Load tokens on mount and validate
  useEffect(() => {
    (async () => {
      try {
        const storedTokens = await api.getTokens();
        if (!storedTokens?.accessToken) {
          setIsLoading(false);
          return;
        }
        setTokens(storedTokens);

        const res = await api.get<AuthUser>('/api/auth/me');
        if (res.success && res.data) {
          setUser(res.data);
        } else {
          await clearAuth();
        }
      } catch {
        await clearAuth();
      } finally {
        setIsLoading(false);
      }
    })();
  }, [clearAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ user: AuthUser; tokens: AuthTokens }>(
      '/api/auth/login',
      { email, password },
      { skipAuth: true }
    );
    if (!res.success || !res.data) {
      throw new Error(res.error || 'Login failed');
    }
    await api.setTokens(res.data.tokens);
    setTokens(res.data.tokens);
    setUser(res.data.user);
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const res = await api.post<{ user: AuthUser; tokens: AuthTokens }>(
      '/api/auth/register',
      data,
      { skipAuth: true }
    );
    if (!res.success || !res.data) {
      throw new Error(res.error || 'Registration failed');
    }
    await api.setTokens(res.data.tokens);
    setTokens(res.data.tokens);
    setUser(res.data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Ignore logout API errors
    }
    await clearAuth();
  }, [clearAuth]);

  const refreshToken = useCallback(async () => {
    const currentTokens = await api.getTokens();
    if (!currentTokens?.refreshToken) {
      throw new Error('No refresh token');
    }
    const res = await api.post<{ tokens: AuthTokens }>(
      '/api/auth/refresh',
      { refreshToken: currentTokens.refreshToken },
      { skipAuth: true }
    );
    if (!res.success || !res.data) {
      await clearAuth();
      throw new Error('Token refresh failed');
    }
    await api.setTokens(res.data.tokens);
    setTokens(res.data.tokens);
  }, [clearAuth]);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const res = await api.post('/api/auth/change-password', { currentPassword, newPassword });
    if (!res.success) {
      throw new Error(res.error || 'Failed to change password');
    }
  }, []);

  const updateUser = useCallback((data: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isLoading,
        isAuthenticated: !!user && !!tokens,
        login,
        register,
        logout,
        refreshToken,
        changePassword,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
