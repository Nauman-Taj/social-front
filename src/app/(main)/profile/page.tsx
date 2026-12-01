import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { currentUser } from "@/data/users";

export const metadata: Metadata = {
  title: "Profile",
};

const stats = [
  { label: "Posts", value: currentUser.posts },
  { label: "Followers", value: currentUser.followers },
  { label: "Following", value: currentUser.following },
];

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <header className="rounded-card border border-line bg-card p-6 shadow-card">
        <div className="flex items-start gap-5">
          <Avatar name={currentUser.name} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold tracking-tight text-ink">
              {currentUser.name}
            </h1>
            <p className="text-sm text-muted">@{currentUser.username}</p>
            <p className="text-xs text-muted">{currentUser.location}</p>
            <p className="mt-3 text-sm leading-6 text-ink">
              {currentUser.bio}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 divide-x divide-line rounded-xl bg-app py-3 text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="px-2">
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="mt-0.5 text-base font-semibold text-ink">
                {stat.value.toLocaleString("en-US")}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-label="Your posts">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
          Posts
        </h2>
        <EmptyState
          icon={ImageIcon}
          title="No posts yet"
          description="Photos, thoughts and moments you share will be collected here."
        />
      </section>
    </div>
  );
}
