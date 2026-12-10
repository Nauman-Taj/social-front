"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { currentUser as mockCurrentUser } from "@/data/users";
import { apiFetch, isApiEnabled } from "@/lib/api";
import { unwrapUser, type SessionUser } from "@/lib/auth";

interface SessionContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  isMock: boolean;
  refresh: () => Promise<void>;
  updateUser: (user: SessionUser) => void;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: {
    name: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

const mockSessionUser: SessionUser = { ...mockCurrentUser };

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(
    isApiEnabled() ? null : mockSessionUser,
  );
  const [isLoading, setIsLoading] = useState(isApiEnabled());
  const isMock = !isApiEnabled();

  const refresh = useCallback(async () => {
    if (!isApiEnabled()) {
      setUser(mockSessionUser);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiFetch<unknown>("/auth/me");
      setUser(unwrapUser(data));
    } catch {
      // No session (401) or API unavailable: treat as signed out.
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isApiEnabled()) {
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const data = await apiFetch<unknown>("/auth/me");
        if (cancelled) return;
        setUser(unwrapUser(data));
      } catch {
        if (cancelled) return;
        setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  // Replaces the session user in place, e.g. after a profile update.
  const updateUser = useCallback((next: SessionUser) => {
    setUser(next);
  }, []);

  const login = useCallback(
    async (identifier: string, password: string) => {
      if (!isApiEnabled()) {
        setUser(mockSessionUser);
        return;
      }
      const data = await apiFetch<unknown>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      setUser(unwrapUser(data));
      router.refresh();
    },
    [router],
  );

  const register = useCallback(
    async (input: {
      name: string;
      username: string;
      email: string;
      password: string;
    }) => {
      if (!isApiEnabled()) {
        setUser({
          ...mockSessionUser,
          name: input.name.trim() || mockSessionUser.name,
          username: input.username.trim() || mockSessionUser.username,
          email: input.email.trim() || undefined,
        });
        return;
      }
      const data = await apiFetch<unknown>("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      setUser(unwrapUser(data));
      router.refresh();
    },
    [router],
  );

  const logout = useCallback(async () => {
    if (isApiEnabled()) {
      try {
        await apiFetch("/auth/logout", { method: "POST" });
      } catch {
        // Clear local session even if the request fails.
      }
    }
    setUser(isApiEnabled() ? null : mockSessionUser);
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ user, isLoading, isMock, refresh, updateUser, login, register, logout }),
    [user, isLoading, isMock, refresh, updateUser, login, register, logout],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return context;
}
