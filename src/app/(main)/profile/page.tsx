import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { currentUser } from "@/data/users";
import { getPostsByAuthor } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  const userPosts = getPostsByAuthor(currentUser.username);

  return <ProfileView user={currentUser} posts={userPosts} />;
}
