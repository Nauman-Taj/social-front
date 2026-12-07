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

function pageFromCursor(cursor: number): FeedPage {
  const safeCursor = Math.max(0, Math.min(cursor, posts.length));
  const page = posts.slice(safeCursor, safeCursor + FEED_PAGE_SIZE);
  const nextCursor = safeCursor + page.length;

  return {
    posts: page,
    nextCursor: nextCursor < posts.length ? nextCursor : null,
    total: posts.length,
  };
}

export function getInitialFeedPage(): FeedPage {
  return pageFromCursor(0);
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
