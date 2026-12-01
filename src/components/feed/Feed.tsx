"use client";

import { useState } from "react";
import { PostCard } from "@/components/feed/PostCard";
import type { Post } from "@/types/post";

interface FeedProps {
  posts: Post[];
}

export function Feed({ posts }: FeedProps) {
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  function toggleFollow(username: string) {
    setFollowing((current) => ({
      ...current,
      [username]: !current[username],
    }));
  }

  return (
    <section aria-label="Feed" className="space-y-5">
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          priority={index === 0}
          following={Boolean(following[post.author.username])}
          onToggleFollow={() => toggleFollow(post.author.username)}
        />
      ))}
    </section>
  );
}
