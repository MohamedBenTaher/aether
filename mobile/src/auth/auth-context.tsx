"use client";

import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getMe } from "@/src/api/me";
import { setAuthToken, setOnUnauthorized } from "./auth-store";

const TOKEN_KEY = "aether_token";
const USER_KEY = "aether_user";

export type AuthUser = {
  id: string;
  email: string;
  tier: string;
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
};

type AuthContextValue = AuthState & {
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isLoading: true,
  });

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    setState({ token: null, user: null, isLoading: false });
  }, []);

  useEffect(() => {
    setOnUnauthorized(async () => {
      await clearSession();
      router.replace("/(auth)/welcome");
    });
    return () => setOnUnauthorized(null);
  }, [clearSession]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(USER_KEY),
        ]);
        if (cancelled) return;
        if (storedToken && storedUser) {
          setAuthToken(storedToken);
          setState({ token: storedToken, user: JSON.parse(storedUser) as AuthUser, isLoading: false });
        } else {
          setState((s) => ({ ...s, isLoading: false }));
        }
      } catch {
        if (!cancelled) setState((s) => ({ ...s, isLoading: false }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setSession = useCallback(async (token: string, user: AuthUser) => {
    setAuthToken(token);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    setState({ token, user, isLoading: false });
  }, []);

  const refreshUser = useCallback(async () => {
    const token = state.token;
    if (!token) return;
    try {
      const user = await getMe();
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
      setState((s) => ({ ...s, user }));
    } catch {
      // Ignore (e.g. network or 401)
    }
  }, [state.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      setSession,
      clearSession,
      refreshUser,
      isAuthenticated: !!state.token,
    }),
    [state, setSession, clearSession, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
