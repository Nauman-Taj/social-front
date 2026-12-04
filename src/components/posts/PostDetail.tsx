"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/feed/PostCard";
import { useFollow } from "@/components/shared/FollowProvider";
import type { Post } from "@/types/post";

interface PostDetailProps {
  post: Post;
}

export function PostDetail({ post }: PostDetailProps) {
  const { isFollowing, toggleFollow } = useFollow();

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Post by {post.author.name}</h1>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to feed
      </Link>

      <PostCard
        post={post}
        following={isFollowing(post.author.username)}
        onToggleFollow={() => toggleFollow(post.author.username)}
        initialCommentsOpen
        priority
      />
    </div>
  );
}
