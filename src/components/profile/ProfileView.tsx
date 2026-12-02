"use client";

import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfilePosts } from "@/components/profile/ProfilePosts";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { currentUser } from "@/data/users";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

interface ProfileViewProps {
  user: User;
  posts: Post[];
}

/**
 * Renders a profile with posts created in this session prepended for the
 * signed-in user. Server data stays the source of truth for everyone else.
 */
export function ProfileView({ user, posts }: ProfileViewProps) {
  const { createdPosts } = useCreatedPosts();
  const allPosts =
    user.id === currentUser.id ? [...createdPosts, ...posts] : posts;

  return (
    <div className="space-y-6">
      <ProfileHeader user={user} postsCount={allPosts.length} />
      <ProfilePosts user={user} posts={allPosts} />
    </div>
  );
}
