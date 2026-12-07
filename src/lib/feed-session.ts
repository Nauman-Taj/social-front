/**
 * Remembers how many feed posts were loaded in this browser session.
 *
 * On a full page refresh the browser can only restore a scroll position that
 * fits inside the rendered document. The home feed starts with one page, so a
 * deep position used to clamp to the end of that first page. The loaded count
 * is kept in a session cookie and read on the server to render the same number
 * of posts before the browser restores the scroll offset.
 */
export const FEED_COUNT_COOKIE = "scrollify-feed-count";

export function parseFeedCount(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }

  const value = Number.parseInt(raw, 10);

  return Number.isInteger(value) && value > 0 ? value : null;
}

export function persistFeedCount(count: number): void {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${FEED_COUNT_COOKIE}=${count}; path=/; samesite=lax`;
}
