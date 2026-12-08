"use client";

import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Heart,
  MessageCircle,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { useNotifications } from "@/components/notifications/NotificationsProvider";
import { Button, buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
import { isApiEnabled } from "@/lib/api";
import type { AppNotification, NotificationType } from "@/types/notification";
import type { PostPreview } from "@/types/post";

type NotificationFilter = "all" | NotificationType;

const filters: Array<{ value: NotificationFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "like", label: "Likes" },
  { value: "comment", label: "Comments" },
  { value: "follow", label: "Follows" },
];

const emptyStates: Record<
  NotificationFilter,
  { icon: LucideIcon; title: string; description: string }
> = {
  all: {
    icon: Bell,
    title: "No notifications yet",
    description: "Likes, comments and new followers will show up here.",
  },
  like: {
    icon: Heart,
    title: "No like notifications",
    description: "When someone likes your comment, you'll see it here.",
  },
  comment: {
    icon: MessageCircle,
    title: "No comment notifications",
    description: "Replies to your comments will show up here.",
  },
  follow: {
    icon: UserPlus,
    title: "No new followers",
    description: "When someone follows you, you'll see it here.",
  },
};

export function NotificationsList() {
  const { user } = useSession();
  const { notifications, postPreviews, unreadCount, markRead, markAllRead } =
    useNotifications();
  const [filter, setFilter] = useState<NotificationFilter>("all");

  if (isApiEnabled() && !user) {
    return (
      <EmptyState
        icon={Bell}
        title="Log in to see notifications"
        description="Your likes, comments and new followers will appear here."
      >
        <Link href="/login" className={buttonStyles({ variant: "primary", size: "sm" })}>
          Log in
        </Link>
      </EmptyState>
    );
  }

  const filteredNotifications =
    filter === "all"
      ? notifications
      : notifications.filter((notification) => notification.type === filter);
  const unread = filteredNotifications.filter(
    (notification) => !notification.read,
  );
  const earlier = filteredNotifications.filter(
    (notification) => notification.read,
  );
  const emptyState = emptyStates[filter];

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div
          role="group"
          aria-label="Filter notifications"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5"
        >
          {filters.map((option) => {
            const active = filter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-card text-ink hover:border-primary/30 hover:bg-soft-teal hover:text-primary-hover",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-muted"
          >
            {unreadCount > 0 ? (
              <>
                <span
                  className="size-2 rounded-full bg-primary"
                  aria-hidden="true"
                />
                {unreadCount} unread
              </>
            ) : (
              "You're all caught up"
            )}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all as read
          </Button>
        </div>
      </div>

      {filteredNotifications.length > 0 ? (
        <div className="space-y-6">
          {unread.length > 0 ? (
            <NotificationGroup
              id="new-notifications"
              title="New"
              notifications={unread}
              postPreviews={postPreviews}
              onRead={markRead}
            />
          ) : null}

          {earlier.length > 0 ? (
            <NotificationGroup
              id="earlier-notifications"
              title="Earlier"
              notifications={earlier}
              postPreviews={postPreviews}
              onRead={markRead}
            />
          ) : null}
        </div>
      ) : (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          description={emptyState.description}
        >
          {filter === "all" ? (
            <Link
              href="/explore"
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              Explore posts
            </Link>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFilter("all")}
            >
              Show all notifications
            </Button>
          )}
        </EmptyState>
      )}
    </div>
  );
}

interface NotificationGroupProps {
  id: string;
  title: string;
  notifications: AppNotification[];
  postPreviews: Record<string, PostPreview>;
  onRead: (id: string) => void;
}

function NotificationGroup({
  id,
  title,
  notifications,
  postPreviews,
  onRead,
}: NotificationGroupProps) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className="text-xs font-semibold uppercase tracking-wide text-muted"
      >
        {title}
      </h2>
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-card shadow-card">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            preview={
              notification.postId
                ? postPreviews[notification.postId]
                : undefined
            }
            onRead={onRead}
          />
        ))}
      </ul>
    </section>
  );
}
