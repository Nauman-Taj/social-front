import type { Metadata } from "next";
import { Feed } from "@/components/feed/Feed";
import { Stories } from "@/components/feed/Stories";
import { posts } from "@/data/posts";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Home</h1>
        <p className="mt-1 text-sm text-muted">
          Fresh posts from across Pakistan.
        </p>
      </header>

      <Stories />
      <Feed posts={posts} />
    </div>
  );
}
