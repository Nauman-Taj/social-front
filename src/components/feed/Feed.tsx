"use client";

import { PostCard } from "@/components/feed/PostCard";
import { useFollow } from "@/components/shared/FollowProvider";
import type { Post } from "@/types/post";

interface FeedProps {
  posts: Post[];
}

export function Feed({ posts }: FeedProps) {
  const { isFollowing, toggleFollow } = useFollow();

  return (
    <section aria-label="Feed" className="space-y-5">
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          priority={index === 0}
          following={isFollowing(post.author.username)}
          onToggleFollow={() => toggleFollow(post.author.username)}
        />
      ))}
    </section>
  );
}
