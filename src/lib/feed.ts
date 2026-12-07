import { posts } from "@/data/posts";
import type { Post } from "@/types/post";

/**
 * Temporary local data-access layer.
 *
 * This mirrors a cursor-paged feed so the UI can be built and tested without
 * assuming a backend. Replace `fetchFeedPage` with the approved API when one
 * exists; the cursor is simply the next index in the local mock array.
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
 * Builds the first feed page. `count` restores how many posts were already
 * loaded before a refresh so the document is tall enough for the browser to
 * restore the previous scroll position instead of clamping to the first page.
 */
export function getInitialFeedPage(count: number = FEED_PAGE_SIZE): FeedPage {
  const limit = Number.isInteger(count)
    ? Math.max(FEED_PAGE_SIZE, Math.min(count, posts.length))
    : FEED_PAGE_SIZE;

  return pageFromCursor(0, limit);
}

export async function fetchFeedPage(cursor: number): Promise<FeedPage> {
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > posts.length) {
    throw new Error(`Invalid feed cursor: ${cursor}`);
  }

  await new Promise<void>((resolve) => {
    setTimeout(resolve, MOCK_LATENCY_MS);
  });

  return pageFromCursor(cursor);
}
