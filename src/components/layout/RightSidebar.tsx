"use client";

import Link from "next/link";
import { SearchForm } from "@/components/shared/SearchForm";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { suggestedUsers } from "@/data/users";
import { trendingTopics } from "@/data/topics";
import { useState } from "react";

export function RightSidebar() {
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  function toggleFollow(username: string) {
    setFollowing((current) => ({
      ...current,
      [username]: !current[username],
    }));
  }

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
            {suggestedUsers.map((user) => (
              <li key={user.id} className="flex items-center gap-3 px-1">
                <Avatar name={user.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    @{user.username}
                  </p>
                </div>
                <FollowButton
                  name={user.name}
                  following={Boolean(following[user.username])}
                  onToggle={() => toggleFollow(user.username)}
                />
              </li>
            ))}
          </ul>
        </section>

        <p className="px-2 text-xs leading-5 text-muted">
          Scrollify is a calmer place to share photos, thoughts and everyday life.
        </p>
      </div>
    </aside>
  );
}
