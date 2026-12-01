import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfilePosts } from "@/components/profile/ProfilePosts";
import { Skeleton } from "@/components/shared/Skeleton";
import { getPostsByAuthor } from "@/lib/posts";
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
  const user = getUserByUsername(username);

  if (!user) {
    notFound();
  }

  const userPosts = getPostsByAuthor(user.username);

  return (
    <div className="space-y-6">
      <ProfileHeader user={user} postsCount={userPosts.length} />
      <ProfilePosts user={user} posts={userPosts} />
    </div>
  );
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
