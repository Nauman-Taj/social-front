"use client";

import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfilePosts } from "@/components/profile/ProfilePosts";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { useSession } from "@/components/auth/SessionProvider";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

interface ProfileViewProps {
  user: User;
  posts: Post[];
  viewerId?: string;
}

/**
 * Renders a profile with posts created in this session prepended for the
 * signed-in user. Server data stays the source of truth for everyone else.
 */
export function ProfileView({ user, posts, viewerId }: ProfileViewProps) {
  const { createdPosts } = useCreatedPosts();
  const { user: sessionUser } = useSession();
  const activeViewerId = viewerId ?? sessionUser?.id;
  const isCurrentUser = activeViewerId ? user.id === activeViewerId : false;
  const allPosts = isCurrentUser ? [...createdPosts, ...posts] : posts;

  return (
    <div className="space-y-6">
      <ProfileHeader
        user={user}
        postsCount={allPosts.length}
        isCurrentUser={isCurrentUser}
      />
      <ProfilePosts user={user} posts={allPosts} isCurrentUser={isCurrentUser} />
    </div>
  );
}
