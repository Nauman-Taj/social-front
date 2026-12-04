"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface FollowContextValue {
  isFollowing: (username: string) => boolean;
  toggleFollow: (username: string) => void;
}

const FollowContext = createContext<FollowContextValue | null>(null);

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

/**
 * Local follow store shared by the feed, profiles, search results and the
 * discover sidebar. It resets on refresh until a backend is approved.
 */
export function FollowProvider({ children }: { children: ReactNode }) {
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  const isFollowing = useCallback(
    (username: string) => Boolean(following[normalizeUsername(username)]),
    [following],
  );

  const toggleFollow = useCallback((username: string) => {
    const key = normalizeUsername(username);

    setFollowing((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }, []);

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
