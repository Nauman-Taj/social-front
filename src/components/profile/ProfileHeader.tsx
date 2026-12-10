"use client";

import { useState } from "react";
import { MapPin, LogOut, Pencil } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { ProfileEditDialog } from "@/components/profile/ProfileEditDialog";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { useFollow } from "@/components/shared/FollowProvider";
import type { User } from "@/types/user";

interface ProfileHeaderProps {
  user: User;
  postsCount: number;
  isCurrentUser: boolean;
}

export function ProfileHeader({
  user,
  postsCount,
  isCurrentUser,
}: ProfileHeaderProps) {
  const { isFollowing: isFollowingUser, toggleFollow } = useFollow();
  const { logout, isMock } = useSession();
  const [editing, setEditing] = useState(false);
  const following = isFollowingUser(user.username, user.isFollowing);

  const stats = [
    { label: "Posts", value: String(postsCount) },
    {
      label: "Followers",
      value: (
        user.followers +
        (following === Boolean(user.isFollowing) ? 0 : following ? 1 : -1)
      ).toLocaleString("en-US"),
    },
    { label: "Following", value: user.following.toLocaleString("en-US") },
  ];

  return (
    <header className="rounded-card border border-line bg-card p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-4 sm:gap-5">
        <span aria-hidden="true">
          <Avatar name={user.name} size="lg" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0 flex-1 basis-32">
              <h1 className="break-words text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {user.name}
              </h1>
              <p className="truncate text-sm text-muted">@{user.username}</p>
              {user.location ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{user.location}</span>
                </p>
              ) : null}
            </div>

            {isCurrentUser ? (
              <div className="ml-auto flex max-w-full shrink-0 flex-nowrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-primary/30 hover:bg-soft-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <Pencil className="size-4 shrink-0" aria-hidden="true" />
                  <span>Edit profile</span>
                </button>
                {isMock ? null : (
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-primary/30 hover:bg-soft-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 sm:gap-2 sm:px-4 sm:text-sm"
                  >
                    <LogOut className="size-4 shrink-0" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                )}
              </div>
            ) : (
              <FollowButton
                name={user.name}
                following={following}
                onToggle={() => toggleFollow(user.username, user.isFollowing)}
                size="md"
                className="ml-auto"
              />
            )}
          </div>
        </div>
      </div>

      {user.bio ? (
        <p className="mt-4 text-sm leading-6 text-ink">{user.bio}</p>
      ) : null}

      {user.status ? (
        <p className="mt-3 flex w-fit max-w-full items-center gap-1.5 rounded-full bg-soft-teal px-2.5 py-1 text-xs font-medium text-primary">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-primary"
          />
          <span className="sr-only">Status: </span>
          <span className="truncate">{user.status}</span>
        </p>
      ) : null}

      <dl className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl bg-app py-3 text-center">
        {stats.map((stat) => (
          <div key={stat.label} className="px-2">
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd className="mt-0.5 text-base font-semibold text-ink">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {editing ? (
        <ProfileEditDialog user={user} onClose={() => setEditing(false)} />
      ) : null}
    </header>
  );
}
