import type { Metadata } from "next";
import { InfiniteScroll } from "@/components/feed/InfiniteScroll";
import { Stories } from "@/components/feed/Stories";
import { getInitialFeedPage } from "@/lib/feed";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  return (
    <div className="space-y-5">
      <h1 className="sr-only">Home</h1>
      <Stories />
      <InfiniteScroll initialPage={getInitialFeedPage()} />
    </div>
  );
}
