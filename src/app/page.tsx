import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { InfiniteScroll } from "@/components/feed/InfiniteScroll";
import { Stories } from "@/components/feed/Stories";
import { getInitialFeedPageForRequest } from "@/lib/feed-server";
import { FEED_COUNT_COOKIE, parseFeedCount } from "@/lib/feed-session";
import { getStoriesForRequest } from "@/lib/stories-server";

export const metadata: Metadata = {
  title: "Home",
};

// The home feed reads the loaded-page cookie so a refresh renders the same
// number of posts. Allow this route to wait for request data rather than
// streaming a short fallback that breaks scroll restoration.
export const instant = false;

export default async function HomePage() {
  // The feed fetch must run for a real request, not during the cache-components
  // shell prerender, otherwise the pending fetch is aborted and the page falls
  // back to mock data.
  await connection();

  const cookieStore = await cookies();
  const loadedCount = parseFeedCount(
    cookieStore.get(FEED_COUNT_COOKIE)?.value,
  );
  const [initialPage, stories] = await Promise.all([
    getInitialFeedPageForRequest(loadedCount ?? undefined),
    getStoriesForRequest(),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Home</h1>
      <Stories stories={stories} />
      <InfiniteScroll initialPage={initialPage} />
    </div>
  );
}
