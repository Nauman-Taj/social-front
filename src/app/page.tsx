import type { Metadata } from "next";
import { cookies } from "next/headers";
import { InfiniteScroll } from "@/components/feed/InfiniteScroll";
import { Stories } from "@/components/feed/Stories";
import { getInitialFeedPage } from "@/lib/feed";
import { FEED_COUNT_COOKIE, parseFeedCount } from "@/lib/feed-session";

export const metadata: Metadata = {
  title: "Home",
};

// The home feed reads the loaded-page cookie so a refresh renders the same
// number of posts. Allow this route to wait for request data rather than
// streaming a short fallback that breaks scroll restoration.
export const instant = false;

export default async function HomePage() {
  const cookieStore = await cookies();
  const loadedCount = parseFeedCount(
    cookieStore.get(FEED_COUNT_COOKIE)?.value,
  );

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Home</h1>
      <Stories />
      <InfiniteScroll initialPage={getInitialFeedPage(loadedCount ?? undefined)} />
    </div>
  );
}
