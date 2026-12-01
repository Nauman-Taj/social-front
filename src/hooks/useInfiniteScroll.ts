"use client";

import { useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  onLoadMore: () => void;
  enabled?: boolean;
  rootMargin?: string;
}

/**
 * Observes a sentinel element and calls `onLoadMore` when it approaches the
 * viewport. The callback is kept in a ref so changing it does not recreate
 * the observer on every render.
 */
export function useInfiniteScroll<T extends Element>({
  onLoadMore,
  enabled = true,
  rootMargin = "0px 0px 600px 0px",
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<T>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !enabled || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return sentinelRef;
}
