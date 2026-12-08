"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { SearchForm } from "@/components/shared/SearchForm";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { useFollow } from "@/components/shared/FollowProvider";
import { suggestedUsers as mockSuggestedUsers } from "@/data/users";
import { trendingTopics } from "@/data/topics";
import { apiFetch, isApiEnabled } from "@/lib/api";
import type { User } from "@/types/user";

export function RightSidebar() {
  const pathname = usePathname();
  const { user } = useSession();
  const { isFollowing, toggleFollow } = useFollow();
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>(mockSuggestedUsers);

  useEffect(() => {
    if (!isApiEnabled()) {
      return;
    }

    let cancelled = false;

    async function loadSuggestions() {
      try {
        const data = await apiFetch<{ users: User[] }>("/users/suggestions");
        if (!cancelled) {
          setSuggestedUsers(data.users);
        }
      } catch (error) {
        console.warn(
          "[suggestions] Could not load API suggestions; using local mock data.",
          error,
        );
      }
    }

    void loadSuggestions();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const viewedUsername = pathname.startsWith("/u/")
    ? pathname.slice(3).toLowerCase()
    : null;
  const discoverableUsers = suggestedUsers.filter(
    (user) => user.username.toLowerCase() !== viewedUsername,
  );

  return (
    <aside
      aria-label="Discover"
      className="sticky top-8 hidden w-[320px] shrink-0 self-start xl:block"
    >
      <div className="space-y-4">
        <section className="rounded-card border border-line bg-card p-4 shadow-card">
          <SearchForm id="aside-search" />

          <h2 className="mt-5 px-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Trending topics
          </h2>
          <ul className="mt-2 space-y-0.5">
            {trendingTopics.map((topic) => (
              <li key={topic}>
                <Link
                  href={`/explore?q=${encodeURIComponent(topic)}`}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-app"
                >
                  <span className="font-medium text-ink">#{topic}</span>
                  <span className="text-xs text-muted">Explore</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-line bg-card p-4 shadow-card">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
            People to discover
          </h2>
          <ul className="mt-3 space-y-3">
            {discoverableUsers.map((user) => (
              <li key={user.id} className="flex items-center gap-3 px-1">
                <Link
                  href={`/u/${user.username}`}
                  className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
                >
                  <span aria-hidden="true">
                    <Avatar name={user.name} size="sm" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-primary-hover">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      @{user.username}
                    </p>
                  </div>
                </Link>
                <FollowButton
                  name={user.name}
                  following={isFollowing(user.username, user.isFollowing)}
                  onToggle={() => toggleFollow(user.username, user.isFollowing)}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
