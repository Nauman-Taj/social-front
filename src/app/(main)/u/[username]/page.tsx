import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProfileView } from "@/components/profile/ProfileView";
import { Skeleton } from "@/components/shared/Skeleton";
import { isServerApiEnabled } from "@/lib/api-server";
import { getPostsByUserForRequest, getUserByUsernameForRequest } from "@/lib/users-server";
import { allUsers, getUserByUsername } from "@/lib/users";

interface UserProfilePageProps {
  params: Promise<{ username: string }>;
}

export function generateStaticParams() {
  return allUsers.map((user) => ({ username: user.username }));
}

export async function generateMetadata({
  params,
}: UserProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  // Metadata uses the local mock dataset so builds don't depend on a running API.
  const user = getUserByUsername(username);

  if (!user) {
    return { title: "Profile not found" };
  }

  return {
    title: `${user.name} (@${user.username})`,
    description:
      user.bio ?? `See ${user.name}'s posts and follow them on Scrollify.`,
  };
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <UserProfile params={params} />
    </Suspense>
  );
}

async function UserProfile({ params }: UserProfilePageProps) {
  const { username } = await params;

  // Exclude the API fetch from the cache-components shell prerender when
  // integration mode is active; otherwise keep the mock/static path.
  if (isServerApiEnabled()) {
    await connection();
  }

  const [user, userPosts] = await Promise.all([
    getUserByUsernameForRequest(username),
    getPostsByUserForRequest(username),
  ]);

  if (!user) {
    notFound();
  }

  return <ProfileView user={user} posts={userPosts} />;
}

function ProfileFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading profile"
      className="space-y-6"
    >
      <div className="rounded-card border border-line bg-card p-5 shadow-card sm:p-6">
        <div className="flex items-start gap-4 sm:gap-5">
          <Skeleton className="size-20 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-5 h-[4.5rem] w-full rounded-xl" />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="aspect-square rounded-lg" />
        ))}
      </div>
    </div>
  );
}
