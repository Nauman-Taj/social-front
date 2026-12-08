"use client";

import Link from "next/link";
import { useSession } from "@/components/auth/SessionProvider";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { useFollow } from "@/components/shared/FollowProvider";
import { formatCount } from "@/lib/utils";
import type { User } from "@/types/user";

interface PeopleResultsProps {
  users: User[];
}

export function PeopleResults({ users }: PeopleResultsProps) {
  const { isFollowing: isFollowingUser, toggleFollow } = useFollow();
  const { user: sessionUser } = useSession();

  return (
    <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-card shadow-card">
      {users.map((user) => {
        const isCurrentUser = sessionUser ? user.id === sessionUser.id : false;
        const isFollowing = isFollowingUser(user.username, user.isFollowing);

        return (
          <li
            key={user.id}
            className="flex items-center gap-3 px-4 py-3 sm:px-5"
          >
            <Link
              href={`/u/${user.username}`}
              className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">
                <Avatar name={user.name} size="md" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="truncate transition-colors group-hover:text-primary-hover">
                    {user.name}
                  </span>
                  {isCurrentUser ? (
                    <span className="shrink-0 rounded-full bg-soft-teal px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                      You
                    </span>
                  ) : null}
                </p>
                <p className="truncate text-xs text-muted">
                  @{user.username} ·{" "}
                  {formatCount(user.followers + (isFollowing ? 1 : 0))} followers
                </p>
                {user.bio ? (
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                    {user.bio}
                  </p>
                ) : null}
              </div>
            </Link>

            {isCurrentUser ? null : (
              <FollowButton
                name={user.name}
                following={isFollowing}
                onToggle={() => toggleFollow(user.username, user.isFollowing)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
