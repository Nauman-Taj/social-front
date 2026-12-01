import type { Metadata } from "next";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfilePosts } from "@/components/profile/ProfilePosts";
import { currentUser } from "@/data/users";
import { getPostsByAuthor } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  const userPosts = getPostsByAuthor(currentUser.username);

  return (
    <div className="space-y-6">
      <ProfileHeader user={currentUser} postsCount={userPosts.length} />
      <ProfilePosts user={currentUser} posts={userPosts} />
    </div>
  );
}
