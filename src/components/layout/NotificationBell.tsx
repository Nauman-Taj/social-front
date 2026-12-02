"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { useNotifications } from "@/components/notifications/NotificationsProvider";
import { isActiveRoute } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** Bell entry for the mobile top bar with a live unread count. */
export function NotificationBell() {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  const active = isActiveRoute(pathname, "/notifications");
  const label =
    unreadCount > 0
      ? `Notifications, ${unreadCount} unread`
      : "Notifications";

  return (
    <Link
      href="/notifications"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        active
          ? "bg-soft-teal text-primary"
          : "text-ink hover:bg-app hover:text-primary-hover",
      )}
    >
      <Bell className="size-5" aria-hidden="true" />
      {unreadCount > 0 ? (
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-like px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-card"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      ) : null}
    </Link>
  );
}
