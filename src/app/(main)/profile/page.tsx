import type { Metadata } from "next";
import { connection } from "next/server";
import { ProfileView } from "@/components/profile/ProfileView";
import { currentUser } from "@/data/users";
import { isServerApiEnabled } from "@/lib/api-server";
import { getPostsByUserForRequest } from "@/lib/users-server";

export const metadata: Metadata = {
  title: "Profile",
};

// The profile posts fetch must run for a real request, not during the
// cache-components shell prerender.
export const instant = false;

export default async function ProfilePage() {
  if (isServerApiEnabled()) {
    await connection();
  }

  const userPosts = await getPostsByUserForRequest(currentUser.username);

  return <ProfileView user={currentUser} posts={userPosts} />;
}
