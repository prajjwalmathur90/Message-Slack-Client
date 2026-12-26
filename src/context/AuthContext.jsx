import { useCallback, useEffect, useMemo, useState } from "react";

import { setSessionExpiredHandler } from "../services/api";
import {
  fetchCurrentUser,
  logout as logoutApi,
  signIn as signInApi,
  signUp as signUpApi,
} from "../services/authService";
import { disconnectSocket } from "../services/socket";
import { AuthContext } from "./contexts";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [initialWorkspaces, setInitialWorkspaces] = useState(null);

  const clearSession = useCallback(() => {
    disconnectSocket();
    setUser(null);
    setIsAuthenticated(false);
    setInitialWorkspaces(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  // Verify the HTTP-only cookie directly against GET /api/v1/users/me so
  // the active user profile can never drift out of sync across browser tabs.
  const syncSessionUser = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      if (!currentUser?.id) {
        clearSession();
        return null;
      }
      setUser((prev) => {
        if (prev?.id && prev.id !== currentUser.id) {
          disconnectSocket();
        }
        return currentUser;
      });
      setIsAuthenticated(true);
      return currentUser;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    async function verifyOnMount() {
      try {
        const currentUser = await fetchCurrentUser();
        if (!active) return;
        if (currentUser?.id) {
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch {
        if (!active) return;
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    verifyOnMount();

    return () => {
      active = false;
    };
  }, []);

  // Re-sync cookie owner when returning to a tab so logging into a different
  // account in another tab immediately updates role checks and senderId here.
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        syncSessionUser();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [isAuthenticated, syncSessionUser]);

  const signIn = useCallback(async ({ email, password }) => {
    const profile = await signInApi({ email, password });
    setUser(profile);
    setInitialWorkspaces(null);
    setIsAuthenticated(true);
    return profile;
  }, []);

  const signUp = useCallback(async ({ username, email, password }) => {
    const profile = await signUpApi({ username, email, password });
    setUser(profile);
    setInitialWorkspaces(null);
    setIsAuthenticated(true);
    return profile;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session state regardless of network/server errors
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const consumeInitialWorkspaces = useCallback(() => {
    setInitialWorkspaces(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isInitializing,
      initialWorkspaces,
      consumeInitialWorkspaces,
      signIn,
      signUp,
      logout,
      clearSession,
      syncSessionUser,
    }),
    [
      user,
      isAuthenticated,
      isInitializing,
      initialWorkspaces,
      consumeInitialWorkspaces,
      signIn,
      signUp,
      logout,
      clearSession,
      syncSessionUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
