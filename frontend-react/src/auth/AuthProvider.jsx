import { useCallback, useEffect, useState } from "react";
import { authApi } from "../api/api";
import { AuthContext } from "./auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  const refresh = useCallback(async (signal) => {
    setLoading(true);
    setSessionError("");

    try {
      const currentUser = await authApi.me(signal);

      if (!signal?.aborted) {
        setUser(currentUser);
      }
    } catch (error) {
      if (!signal?.aborted) {
        setUser(null);
        setSessionError(error.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    return () => {
      controller.abort();
    };
  }, [refresh]);

  async function login(values) {
    const currentUser = await authApi.login(values);

    setUser(currentUser);
    setSessionError("");
  }

  async function logout() {
    try {
      await authApi.logout();
    } catch (error) {
      if (error.status !== 401) {
        throw error;
      }
    }

    setUser(null);
    setSessionError("");
  }

  const canManage = Boolean(
    user?.roles?.some(
      (role) => role === "Editor" || role === "Admin",
    ),
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        canManage,
        login,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}