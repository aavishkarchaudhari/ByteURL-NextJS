"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  fetchCurrentUser,
  login as authLogin,
  logout as authLogout,
  logoutAll as authLogoutAll,
  signup as authSignup,
} from "./authService";
import {
  clearStoredSession,
  getStoredSession,
  subscribeSession,
} from "./sessionStore";

const AuthContext = createContext(null);

function getServerSnapshot() {
  return null;
}

export function AuthProvider({ children }) {
  const session = useSyncExternalStore(
    subscribeSession,
    getStoredSession,
    getServerSnapshot
  );
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isActive = true;
    const stored = getStoredSession();

    const task =
      stored?.refreshToken || stored?.accessToken
        ? fetchCurrentUser().catch((error) => {
            if (error?.status === 401) {
              clearStoredSession();
            }
          })
        : Promise.resolve();

    task.finally(() => {
      if (isActive) {
        setIsChecking(false);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    return authLogin(credentials);
  }, []);

  const signup = useCallback(async (data) => {
    return authSignup(data);
  }, []);

  const logout = useCallback(async () => {
    await authLogout();
  }, []);

  const logoutAll = useCallback(async () => {
    await authLogoutAll();
  }, []);

  const refreshUser = useCallback(async () => {
    return fetchCurrentUser();
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.accessToken),
      isLoading: isChecking,
      login,
      signup,
      logout,
      logoutAll,
      refreshUser,
    }),
    [session, isChecking, login, signup, logout, logoutAll, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
