"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PostCard } from "@/components/feed/PostCard";
import type { Post } from "@/types/post";

interface PostDetailProps {
  post: Post;
}

export function PostDetail({ post }: PostDetailProps) {
  const [following, setFollowing] = useState(false);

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
        following={following}
        onToggleFollow={() => setFollowing((value) => !value)}
        initialCommentsOpen
        priority
      />
    </div>
  );
}
