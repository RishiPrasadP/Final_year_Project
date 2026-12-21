'use client';

import { create } from 'zustand';
import { apiClient, getStoredTokens, setStoredTokens } from '@/lib/api';
import type { AuthResponse, AuthUser, TokenPair } from '@/types';

const USER_STORAGE_KEY = 'nyayasetu_user';

function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function setStoredUser(user: AuthUser | null): void {
  if (typeof window === 'undefined') return;
  if (!user) {
    localStorage.removeItem(USER_STORAGE_KEY);
    return;
  }
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

interface AuthState {
  user: AuthUser | null;
  tokens: TokenPair | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  hydrate: () => Promise<void>;
  setSession: (auth: AuthResponse) => void;
  loginWithPassword: (identifier: string, password: string) => Promise<AuthResponse>;
  verifyOtpLogin: (identifier: string, otp: string) => Promise<AuthResponse>;
  refreshProfile: () => Promise<AuthUser | null>;
  updateProfile: (payload: { name?: string; mobile?: string; address?: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isHydrating: true,

  hydrate: async () => {
    const tokens = getStoredTokens();
    const cachedUser = getStoredUser();

    if (!tokens?.access_token) {
      set({ user: null, tokens: null, isAuthenticated: false, isHydrating: false });
      return;
    }

    if (cachedUser) {
      set({ user: cachedUser, tokens, isAuthenticated: true, isHydrating: true });
    }

    try {
      const me = await apiClient.users.getMe();
      setStoredUser(me);
      set({ user: me, tokens: getStoredTokens(), isAuthenticated: true, isHydrating: false });
    } catch {
      setStoredTokens(null);
      setStoredUser(null);
      set({ user: null, tokens: null, isAuthenticated: false, isHydrating: false });
    }
  },

  setSession: (auth) => {
    setStoredTokens(auth.tokens);
    setStoredUser(auth.user);
    set({
      user: auth.user,
      tokens: auth.tokens,
      isAuthenticated: true,
      isHydrating: false,
    });
  },

  loginWithPassword: async (identifier, password) => {
    const auth = await apiClient.auth.login({ identifier, password });
    get().setSession(auth);
    try {
      const me = await apiClient.users.getMe();
      setStoredUser(me);
      set({ user: me });
    } catch {
      // Keep auth.user if /users/me fails transiently
    }
    return auth;
  },

  verifyOtpLogin: async (identifier, otp) => {
    const auth = await apiClient.auth.verifyOtp({ identifier, otp });
    get().setSession(auth);
    try {
      const me = await apiClient.users.getMe();
      setStoredUser(me);
      set({ user: me });
    } catch {
      // Keep auth.user
    }
    return auth;
  },

  refreshProfile: async () => {
    try {
      const me = await apiClient.users.getMe();
      setStoredUser(me);
      set({ user: me, isAuthenticated: true });
      return me;
    } catch {
      return null;
    }
  },

  updateProfile: async (payload) => {
    const updated = await apiClient.users.updateMe(payload);
    setStoredUser(updated);
    set({ user: updated });
    return updated;
  },

  logout: async () => {
    try {
      if (getStoredTokens()?.access_token) {
        await apiClient.auth.logout();
      }
    } catch {
      // Always clear local session even if backend revoke fails
    } finally {
      setStoredTokens(null);
      setStoredUser(null);
      set({ user: null, tokens: null, isAuthenticated: false, isHydrating: false });
    }
  },
}));
