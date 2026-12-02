"use client";

import { FileQuestion } from "lucide-react";
import Link from "next/link";
import { PostDetail } from "@/components/posts/PostDetail";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";

interface LocalPostDetailProps {
  id: string;
}

/**
 * Resolves posts created in the current session. A refresh clears the local
 * store, so a stale local URL falls back to a clear empty state.
 */
export function LocalPostDetail({ id }: LocalPostDetailProps) {
  const { createdPosts } = useCreatedPosts();
  const post = createdPosts.find((candidate) => candidate.id === id);

  if (!post) {
    return (
      <div>
        <h1 className="sr-only">Post not available</h1>
        <EmptyState
          icon={FileQuestion}
          title="Post not available"
          description="This post was created in this browser session. Local demo posts reset when the page reloads."
        >
          <Link href="/create" className={buttonStyles({ size: "sm" })}>
            Create a post
          </Link>
          <Link
            href="/profile"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            Your profile
          </Link>
        </EmptyState>
      </div>
    );
  }

  return <PostDetail post={post} />;
}
