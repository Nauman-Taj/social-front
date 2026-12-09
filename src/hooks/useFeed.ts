"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchFeedPage, type FeedPage } from "@/lib/feed";
import { persistFeedCount } from "@/lib/feed-session";
import type { Post } from "@/types/post";

export type FeedStatus = "idle" | "loading" | "error" | "done";

/**
 * Owns the paged feed state. A single in-flight request and an id set guard
 * against duplicate requests and duplicate posts when the observer fires
 * more than once during a fast scroll.
 */
export function useFeed(initialPage: FeedPage) {
  const [items, setItems] = useState<Post[]>(initialPage.posts);
  const [cursor, setCursor] = useState<number | null>(initialPage.nextCursor);
  const [status, setStatus] = useState<FeedStatus>(
    initialPage.nextCursor === null ? "done" : "idle",
  );
  const inFlightRef = useRef(false);
  const seenIdsRef = useRef(
    new Set(initialPage.posts.map((post) => post.id)),
  );

  // Keep the session cookie in sync so a refresh re-renders this many posts
  // and the browser can restore the exact scroll offset.
  useEffect(() => {
    persistFeedCount(items.length);
  }, [items.length]);

  useEffect(() => {
    function handlePostDeleted(event: Event) {
      const id = (event as CustomEvent<string>).detail;
      if (!id) return;
      seenIdsRef.current.delete(id);
      setItems((current) => current.filter((post) => post.id !== id));
      setCursor((current) => current === null ? null : Math.max(0, current - 1));
    }
    window.addEventListener("scrollify:post-deleted", handlePostDeleted);
    return () => window.removeEventListener("scrollify:post-deleted", handlePostDeleted);
  }, []);

  const loadMore = useCallback(async () => {
    if (inFlightRef.current || cursor === null) {
      return;
    }

    inFlightRef.current = true;
    setStatus("loading");

    try {
      const page = await fetchFeedPage(cursor);
      const freshPosts = page.posts.filter(
        (post) => !seenIdsRef.current.has(post.id),
      );

      for (const post of freshPosts) {
        seenIdsRef.current.add(post.id);
      }

      if (freshPosts.length > 0) {
        setItems((current) => [...current, ...freshPosts]);
      }

      const nextCursor = freshPosts.length === 0 ? null : page.nextCursor;
      setCursor(nextCursor);
      setStatus(nextCursor === null ? "done" : "idle");
    } catch {
      setStatus("error");
    } finally {
      inFlightRef.current = false;
    }
  }, [cursor]);

  return {
    posts: items,
    status,
    hasMore: cursor !== null,
    loadMore,
  };
}
