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
  updatePost: (id: string, changes: Partial<Post>) => void;
  removePost: (id: string) => void;
}

const CreatedPostsContext = createContext<CreatedPostsContextValue | null>(null);

/**
 * Session-created local posts are kept in memory for mock mode. API-backed
 * posts remain persisted by the backend; these helpers keep local composer
 * posts editable and removable during the current browser session.
 */
export function CreatedPostsProvider({ children }: { children: ReactNode }) {
  const [createdPosts, setCreatedPosts] = useState<Post[]>([]);

  const addPost = useCallback((post: Post) => {
    setCreatedPosts((current) => [post, ...current]);
  }, []);

  const updatePost = useCallback((id: string, changes: Partial<Post>) => {
    setCreatedPosts((current) => current.map((post) => post.id === id ? { ...post, ...changes } : post));
  }, []);

  const removePost = useCallback((id: string) => {
    setCreatedPosts((current) => current.filter((post) => post.id !== id));
  }, []);

  const value = useMemo(
    () => ({ createdPosts, addPost, updatePost, removePost }),
    [createdPosts, addPost, updatePost, removePost],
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
