"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/auth/SessionProvider";
import { apiFetch, isApiEnabled } from "@/lib/api";

interface FollowContextValue {
  isFollowing: (username: string, initialFollowing?: boolean) => boolean;
  toggleFollow: (username: string, initialFollowing?: boolean) => Promise<void>;
}

const FollowContext = createContext<FollowContextValue | null>(null);

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

function followKey(userId: string | undefined, username: string): string {
  return `${userId ?? "guest"}:${normalizeUsername(username)}`;
}

/**
 * Follow state shared across the feed, profiles, search results and discovery.
 * API-backed state is reconciled with the authenticated toggle response.
 */
export function FollowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user } = useSession();
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const pendingKeys = useRef(new Set<string>());

  const isFollowing = useCallback(
    (username: string, initialFollowing = false) =>
      following[followKey(user?.id, username)] ?? initialFollowing,
    [following, user?.id],
  );

  const toggleFollow = useCallback(
    async (username: string, initialFollowing = false) => {
      if (!user) {
        router.push("/login");
        return;
      }

      const usernameKey = normalizeUsername(username);
      const key = followKey(user.id, usernameKey);
      if (pendingKeys.current.has(key)) return;
      const previous = following[key] ?? initialFollowing;
      const next = !previous;
      setFollowing((current) => ({ ...current, [key]: next }));

      if (!isApiEnabled()) return;

      pendingKeys.current.add(key);
      try {
        const result = await apiFetch<{
          following: boolean;
          followerCount: number;
        }>(`/users/${encodeURIComponent(usernameKey)}/follow`, { method: "POST" });
        setFollowing((current) => ({ ...current, [key]: result.following }));
      } catch (error) {
        setFollowing((current) => ({ ...current, [key]: previous }));
        console.warn(`[follow] Could not update follow for ${usernameKey}.`, error);
        throw error;
      } finally {
        pendingKeys.current.delete(key);
      }
    },
    [following, router, user],
  );

  const value = useMemo(
    () => ({ isFollowing, toggleFollow }),
    [isFollowing, toggleFollow],
  );

  return (
    <FollowContext.Provider value={value}>{children}</FollowContext.Provider>
  );
}

export function useFollow(): FollowContextValue {
  const context = useContext(FollowContext);

  if (!context) {
    throw new Error("useFollow must be used within FollowProvider");
  }

  return context;
}
