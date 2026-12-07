"use client";

import Link from "next/link";
import { Check, RefreshCw, TriangleAlert } from "lucide-react";
import { Feed } from "@/components/feed/Feed";
import { PostCardSkeleton } from "@/components/feed/PostCardSkeleton";
import { Button, buttonStyles } from "@/components/shared/Button";
import { useFeed } from "@/hooks/useFeed";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { FeedPage } from "@/lib/feed";

interface InfiniteScrollProps {
  initialPage: FeedPage;
}

export function InfiniteScroll({ initialPage }: InfiniteScrollProps) {
  const { posts, status, hasMore, loadMore } = useFeed(initialPage);
  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    onLoadMore: loadMore,
    enabled: hasMore && status === "idle",
  });

  return (
    <div className="space-y-5">
      <Feed posts={posts} />

      {status === "loading" ? (
        <div role="status" aria-busy="true" className="space-y-5">
          <span className="sr-only">Loading more posts</span>
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="rounded-card border border-line bg-card px-6 py-8 text-center shadow-card"
        >
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-soft-teal text-primary">
            <TriangleAlert className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">
            We couldn&apos;t load more posts
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">
            Something went wrong while fetching the next page. Your place is
            saved — try again.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={loadMore}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : null}

      {status === "done" ? (
        <div
          role="status"
          className="flex flex-col items-center rounded-card border border-dashed border-line bg-card px-6 py-8 text-center"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-soft-teal text-primary">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">
            You&apos;re all caught up
          </h2>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted">
            You&apos;ve seen every post in your feed for now.
          </p>
          <Link
            href="/explore"
            className={buttonStyles({
              variant: "secondary",
              size: "sm",
              className: "mt-4",
            })}
          >
            Explore more
          </Link>
        </div>
      ) : null}

      <div ref={sentinelRef} aria-hidden="true" className="h-px" />

      {status === "idle" && hasMore ? (
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" onClick={loadMore}>
            Load more posts
          </Button>
        </div>
      ) : null}
    </div>
  );
}
