import { posts } from "@/data/posts";
import { apiFetch, isApiEnabled } from "@/lib/api";
import type { Post } from "@/types/post";

/**
 * Home feed data layer.
 *
 * When the backend is configured (`NEXT_PUBLIC_API_URL`), pages come from
 * `GET /api/feed`; otherwise the local mock array is paged with the same
 * cursor contract. Components only depend on `useFeed`, so this stays the
 * single seam for the feed read.
 */
export const FEED_PAGE_SIZE = 4;

// Local mock data needs no artificial network delay. A very short pause keeps
// the loading state observable without making the feed feel stalled.
const MOCK_LATENCY_MS = 150;

export interface FeedPage {
  posts: Post[];
  nextCursor: number | null;
  total: number;
}

function pageFromCursor(cursor: number, limit = FEED_PAGE_SIZE): FeedPage {
  const safeCursor = Math.max(0, Math.min(cursor, posts.length));
  const safeLimit = Math.max(0, Math.min(limit, posts.length - safeCursor));
  const page = posts.slice(safeCursor, safeCursor + safeLimit);
  const nextCursor = safeCursor + page.length;

  return {
    posts: page,
    nextCursor: nextCursor < posts.length ? nextCursor : null,
    total: posts.length,
  };
}

/**
 * Builds the first feed page from the local mock data. `count` restores how
 * many posts were already loaded before a refresh so the document is tall
 * enough for the browser to restore the previous scroll position instead of
 * clamping to the first page. Used as the API fallback.
 */
export function getInitialFeedPage(count: number = FEED_PAGE_SIZE): FeedPage {
  const limit = Number.isInteger(count)
    ? Math.max(FEED_PAGE_SIZE, Math.min(count, posts.length))
    : FEED_PAGE_SIZE;

  return pageFromCursor(0, limit);
}

export async function fetchFeedPage(cursor: number): Promise<FeedPage> {
  if (isApiEnabled()) {
    return apiFetch<FeedPage>(
      `/feed?cursor=${cursor}&limit=${FEED_PAGE_SIZE}`,
    );
  }

  if (!Number.isInteger(cursor) || cursor < 0 || cursor > posts.length) {
    throw new Error(`Invalid feed cursor: ${cursor}`);
  }

  await new Promise<void>((resolve) => {
    setTimeout(resolve, MOCK_LATENCY_MS);
  });

  return pageFromCursor(cursor);
}
