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
      <header className="hidden md:block">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Home</h1>
        <p className="mt-1 text-sm text-muted">
          Fresh posts from across Pakistan.
        </p>
      </header>

      <Stories />
      <InfiniteScroll initialPage={getInitialFeedPage()} />
    </div>
  );
}
