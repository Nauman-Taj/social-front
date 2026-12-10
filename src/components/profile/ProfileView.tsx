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

  // The session user carries the freshest profile fields after an edit, so
  // the signed-in profile reflects a save immediately (mock mode never
  // re-reads the server data on refresh).
  const displayUser: User =
    isCurrentUser && sessionUser
      ? {
          ...user,
          name: sessionUser.name,
          bio: sessionUser.bio,
          location: sessionUser.location,
          status: sessionUser.status,
        }
      : user;

  return (
    <div className="space-y-6">
      <ProfileHeader
        user={displayUser}
        postsCount={allPosts.length}
        isCurrentUser={isCurrentUser}
      />
      <ProfilePosts user={displayUser} posts={allPosts} isCurrentUser={isCurrentUser} />
    </div>
  );
}
