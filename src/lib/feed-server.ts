import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import {
  FEED_PAGE_SIZE,
  getInitialFeedPage,
  type FeedPage,
} from "@/lib/feed";

// The backend caps a single feed page at 20 posts.
const API_PAGE_LIMIT = 20;

/**
 * Loads the first feed page for a server render.
 *
 * The home feed renders one page for a cold load and enough posts to restore a
 * refreshed scroll position otherwise. Because the API caps pages at 20, larger
 * counts are fetched in a few sequential requests. If the API is not configured
 * or a read fails, the identical local mock page is used as a fallback so the
 * app still renders.
 */
export async function getInitialFeedPageForRequest(
  count?: number,
): Promise<FeedPage> {
  const desired = Math.max(
    FEED_PAGE_SIZE,
    Number.isInteger(count) ? (count as number) : FEED_PAGE_SIZE,
  );

  if (!isServerApiEnabled()) {
    return getInitialFeedPage(desired);
  }

  try {
    const first = await serverApiFetch<FeedPage>(
      `/feed?cursor=0&limit=${Math.min(desired, API_PAGE_LIMIT)}`,
    );

    const loaded = [...first.posts];
    const seen = new Set(loaded.map((post) => post.id));
    let nextCursor = first.nextCursor;
    let total = first.total;

    while (nextCursor !== null && loaded.length < desired) {
      const next = await serverApiFetch<FeedPage>(
        `/feed?cursor=${nextCursor}&limit=${API_PAGE_LIMIT}`,
      );

      for (const post of next.posts) {
        if (!seen.has(post.id)) {
          seen.add(post.id);
          loaded.push(post);
        }
      }

      nextCursor = next.posts.length === 0 ? null : next.nextCursor;
      total = next.total;
    }

    return {
      posts: loaded,
      nextCursor,
      total,
    };
  } catch (error) {
    console.warn(
      "[feed] Could not load the API feed; using local mock data.",
      error,
    );

    return getInitialFeedPage(desired);
  }
}
