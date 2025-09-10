import { createContext, useCallback, useEffect, useMemo, useState } from "react";

type UserProfile = {
  id?: number;
  email: string;
  employeeId?: string;
  role?: string;
  company?: string;
  bu?: string;
  pg?: string;
  firstName?: string | null;
  lastName?: string | null;
};

type AuthState = {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  email?: string | null;
  user?: UserProfile | null;
};

type AuthContextType = {
  isAuthenticated: boolean;
  email: string | null | undefined;
  accessToken: string | null | undefined;
  refreshToken: string | null | undefined;
  user: UserProfile | null | undefined;
  displayName: string | null;
  requestMagicLink: (email: string) => Promise<void>;
  verifyMagicToken: (token: string, email?: string | null) => Promise<void>;
  completeWithTokens: (accessToken: string, refreshToken: string, email?: string | null) => void;
  logout: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  refreshUserFromMe: () => Promise<UserProfile | null>;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_TOKEN_KEY = "auth_access_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";
const EMAIL_KEY = "auth_email";
const USER_KEY = "auth_user";

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL ?? "http://localhost:3000/api/v1";
const EMPLOYEE_ID = (import.meta as any).env?.VITE_EMPLOYEE_ID as string | undefined;

function decodeJwt<T = any>(token?: string | null): T | null {
  try {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(payload);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(() => {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const email = localStorage.getItem(EMAIL_KEY);
    const userRaw = localStorage.getItem(USER_KEY);
    const user = userRaw ? (JSON.parse(userRaw) as UserProfile) : null;
    return {
      isAuthenticated: Boolean(accessToken && refreshToken),
      accessToken,
      refreshToken,
      email,
      user,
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

  const setTokens = useCallback((accessToken: string, refreshToken: string, email?: string | null, user?: UserProfile | null) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (email) localStorage.setItem(EMAIL_KEY, email);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    setState({
      isAuthenticated: true,
      accessToken,
      refreshToken,
      email: email ?? state.email ?? localStorage.getItem(EMAIL_KEY),
      user: user ?? state.user ?? (localStorage.getItem(USER_KEY) ? JSON.parse(localStorage.getItem(USER_KEY)!) : null),
    });
  }, [state.email, state.user]);

  

  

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

  const refreshUserFromMe = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const res = await authFetch(`${API_BASE_URL}/users/me`);
      if (!res.ok) return null;
      const data = await res.json();
      const user: UserProfile | null = data?.user ?? null;
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        if (user.email) localStorage.setItem(EMAIL_KEY, user.email);
        setState((prev) => ({ ...prev, user, email: prev.email ?? user.email ?? null }));
      }
      return user;
    } catch {
      return null;
    }
  }, [authFetch]);

  // Auto-load profile on boot if tokens exist but profile names are missing
  useEffect(() => {
    if (state.isAuthenticated) {
      const needsProfile = !state.user || (!state.user.firstName && !state.user.lastName);
      if (needsProfile) {
        void refreshUserFromMe();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isAuthenticated]);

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
    const user: UserProfile | null = data?.user ?? null;
    const effectiveEmail = email ?? user?.email ?? undefined;
    setTokens(data.accessToken, data.refreshToken, effectiveEmail, user);
    // Ensure profile completeness via /users/me if names are missing
    if (!user?.firstName && !user?.lastName) {
      await refreshUserFromMe();
    }
  }, [setTokens, refreshUserFromMe]);

  const completeWithTokens = useCallback((accessToken: string, refreshToken: string, email?: string | null) => {
    const payload = decodeJwt<{ email?: string; employeeId?: string; role?: string; company?: string; bu?: string; pg?: string }>(accessToken);
    const effectiveEmail = email ?? payload?.email ?? undefined;
    const user: UserProfile | null = effectiveEmail ? {
      email: effectiveEmail,
      employeeId: payload?.employeeId,
      role: payload?.role,
      company: payload?.company,
      bu: payload?.bu,
      pg: payload?.pg,
    } : null;
    setTokens(accessToken, refreshToken, effectiveEmail, user);
    // After redirect with tokens only, fetch profile
    void refreshUserFromMe();
  }, [setTokens, refreshUserFromMe]);

  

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
      localStorage.removeItem(USER_KEY);
      setState({ isAuthenticated: false, accessToken: null, refreshToken: null, email: null, user: null });
    }
  }, [state.accessToken]);

  const value = useMemo(() => {
    const displayName = state.user?.firstName || state.user?.lastName
      ? `${state.user?.firstName ?? ""} ${state.user?.lastName ?? ""}`.trim()
      : (state.email ?? state.user?.email ?? null);
    return {
      isAuthenticated: state.isAuthenticated,
      email: state.email,
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
      user: state.user ?? null,
      displayName,
      requestMagicLink,
      verifyMagicToken,
      completeWithTokens,
      logout,
      authFetch,
      refreshUserFromMe,
    } as AuthContextType;
  }, [state.isAuthenticated, state.email, state.accessToken, state.refreshToken, state.user, requestMagicLink, verifyMagicToken, completeWithTokens, logout, authFetch, refreshUserFromMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Moved the useAuth hook to src/hooks/use-auth.ts to satisfy Vite React SWC Fast Refresh
