import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProfileView } from "@/components/profile/ProfileView";
import { currentUser as mockCurrentUser } from "@/data/users";
import { getServerSessionUser } from "@/lib/auth-server";
import { isServerApiEnabled } from "@/lib/api-server";
import { getPostsByUserForRequest } from "@/lib/users-server";
import { buttonStyles } from "@/components/shared/Button";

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

  const sessionUser = await getServerSessionUser();

  if (isServerApiEnabled() && !sessionUser) {
    return (
      <div className="mx-auto max-w-md rounded-card border border-line bg-card p-6 text-center shadow-card">
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Your profile
        </h1>
        <p className="mt-2 text-sm text-muted">
          Log in to see your profile and posts.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link href="/login" className={buttonStyles({ variant: "primary" })}>
            Log in
          </Link>
          <Link
            href="/register"
            className={buttonStyles({ variant: "secondary" })}
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const user = sessionUser ?? mockCurrentUser;
  const userPosts = await getPostsByUserForRequest(user.username);

  return (
    <ProfileView user={user} posts={userPosts} viewerId={sessionUser?.id} />
  );
}
