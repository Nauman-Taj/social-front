"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Post } from "@/types/post";

interface CreatedPostsContextValue {
  createdPosts: Post[];
  addPost: (post: Post) => void;
}

const CreatedPostsContext = createContext<CreatedPostsContextValue | null>(null);

/**
 * In-memory posts created from the composer. They live for the current
 * browser session only and reset on refresh until a backend is approved.
 */
export function CreatedPostsProvider({ children }: { children: ReactNode }) {
  const [createdPosts, setCreatedPosts] = useState<Post[]>([]);

  const addPost = useCallback((post: Post) => {
    setCreatedPosts((current) => [post, ...current]);
  }, []);

  const value = useMemo(
    () => ({ createdPosts, addPost }),
    [createdPosts, addPost],
  );

  return (
    <CreatedPostsContext.Provider value={value}>
      {children}
    </CreatedPostsContext.Provider>
  );
}

export function useCreatedPosts(): CreatedPostsContextValue {
  const context = useContext(CreatedPostsContext);

  if (!context) {
    throw new Error(
      "useCreatedPosts must be used within CreatedPostsProvider",
    );
  }

  return context;
}
