"use client";

import { useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  onLoadMore: () => void;
  enabled?: boolean;
  rootMargin?: string;
}

function bottomMarginPx(rootMargin: string): number {
  const parts = rootMargin.trim().split(/\s+/);
  const bottom = parts[2] ?? parts[0] ?? "0px";
  const value = Number.parseFloat(bottom);

  return Number.isFinite(value) ? value : 0;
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

    // Safety net: request the next page if the sentinel is already inside the
    // trigger margin but the observer callback has not fired yet (for example
    // after a cached page restore or a fast scroll).
    const rect = sentinel.getBoundingClientRect();
    const triggerLine = window.innerHeight + bottomMarginPx(rootMargin);

    if (rect.top <= triggerLine) {
      onLoadMoreRef.current();
    }

    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return sentinelRef;
}
