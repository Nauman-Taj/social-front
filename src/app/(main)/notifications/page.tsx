import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <header className="hidden md:block">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-muted">
          Likes, comments and new followers will show up here.
        </p>
      </header>

      <EmptyState
        icon={Bell}
        title="You&rsquo;re all caught up"
        description="When someone likes your post, comments or follows you, you&rsquo;ll see it here."
      >
        <Link
          href="/explore"
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          Explore posts
        </Link>
      </EmptyState>
    </div>
  );
}
