import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type AuthState = {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  email?: string | null;
};

type AuthContextType = {
  isAuthenticated: boolean;
  email: string | null | undefined;
  accessToken: string | null | undefined;
  refreshToken: string | null | undefined;
  requestMagicLink: (email: string) => Promise<void>;
  verifyMagicToken: (token: string, email?: string | null) => Promise<void>;
  completeWithTokens: (accessToken: string, refreshToken: string, email?: string | null) => void;
  logout: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_TOKEN_KEY = "auth_access_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";
const EMAIL_KEY = "auth_email";

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL ?? "http://localhost:3000/api/v1";
const EMPLOYEE_ID = (import.meta as any).env?.VITE_EMPLOYEE_ID as string | undefined;

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(() => {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const email = localStorage.getItem(EMAIL_KEY);
    return {
      isAuthenticated: Boolean(accessToken && refreshToken),
      accessToken,
      refreshToken,
      email,
    };
  });

  const requestMagicLink = useCallback(async (email: string) => {
    const body: any = { email };
    if (EMPLOYEE_ID) body.employeeId = EMPLOYEE_ID;

    const res = await fetch(`${API_BASE_URL}/auth/request-magic`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`request-magic failed: ${res.status}`);

    // Optional: if backend returns a link, you could choose to redirect automatically in dev
    // const data = await res.json(); // { link }
    // if (data?.link && import.meta.env.MODE === 'development') window.location.href = data.link;
  }, []);

  const setTokens = useCallback((accessToken: string, refreshToken: string, email?: string | null) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (email) localStorage.setItem(EMAIL_KEY, email);
    setState({ isAuthenticated: true, accessToken, refreshToken, email: email ?? state.email ?? localStorage.getItem(EMAIL_KEY) });
  }, [state.email]);

  const verifyMagicToken = useCallback(async (token: string, email?: string | null) => {
    // Backend expects POST /auth/verify-magic with body { token }
    const res = await fetch(`${API_BASE_URL}/auth/verify-magic`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) throw new Error(`verify-magic failed: ${res.status}`);
    const data = await res.json();
    if (!data?.accessToken || !data?.refreshToken) throw new Error("invalid verify response");
    setTokens(data.accessToken, data.refreshToken, email ?? undefined);
  }, [setTokens]);

  const completeWithTokens = useCallback((accessToken: string, refreshToken: string, email?: string | null) => {
    setTokens(accessToken, refreshToken, email);
  }, [setTokens]);

  const refresh = useCallback(async () => {
    if (!state.refreshToken) throw new Error("no refresh token");
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: state.refreshToken }),
    });
    if (!res.ok) throw new Error(`refresh failed: ${res.status}`);
    const data = await res.json();
    if (!data?.accessToken || !data?.refreshToken) throw new Error("invalid refresh response");
    setTokens(data.accessToken, data.refreshToken);
  }, [state.refreshToken, setTokens]);

  const authFetch = useCallback(async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers || {});
    if (state.accessToken) headers.set("Authorization", `Bearer ${state.accessToken}`);
    let res = await fetch(input, { ...init, headers });
    if (res.status === 401) {
      try {
        await refresh();
        const retryHeaders = new Headers(init?.headers || {});
        const newAccess = localStorage.getItem(ACCESS_TOKEN_KEY);
        if (newAccess) retryHeaders.set("Authorization", `Bearer ${newAccess}`);
        res = await fetch(input, { ...init, headers: retryHeaders });
      } catch (_) {
        // Refresh failed; fall through
      }
    }
    return res;
  }, [state.accessToken, refresh]);

  const logout = useCallback(async () => {
    try {
      if (state.accessToken) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.accessToken}` },
        });
      }
    } finally {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(EMAIL_KEY);
      setState({ isAuthenticated: false, accessToken: null, refreshToken: null, email: null });
    }
  }, [state.accessToken]);

  const value = useMemo(
    () => ({
      isAuthenticated: state.isAuthenticated,
      email: state.email,
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
      requestMagicLink,
      verifyMagicToken,
      completeWithTokens,
      logout,
      authFetch,
    }),
    [state.isAuthenticated, state.email, state.accessToken, state.refreshToken, requestMagicLink, verifyMagicToken, completeWithTokens, logout, authFetch]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
