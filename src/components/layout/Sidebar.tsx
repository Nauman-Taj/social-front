"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { useSidebar } from "@/components/layout/SidebarProvider";
import { useNotifications } from "@/components/notifications/NotificationsProvider";
import { Avatar } from "@/components/shared/Avatar";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { isActiveRoute, sidebarNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  const { collapsed, toggle } = useSidebar();
  const { user, isLoading } = useSession();

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-card py-6 transition-[width,padding] duration-200 ease-out lg:flex",
        collapsed ? "w-20 px-2" : "w-64 px-4",
      )}
    >
      <div
        className={cn(
          "flex gap-2",
          collapsed ? "flex-col items-center" : "items-center justify-between",
        )}
      >
        <BrandLogo
          showWordmark={!collapsed}
          className={cn(collapsed ? "justify-center" : "px-2")}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-app hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-5" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav aria-label="Primary" className="mt-8 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {sidebarNav.map((item) => {
            const active = isActiveRoute(pathname, item.href);
            const Icon = item.icon;
            const showUnread =
              item.href === "/notifications" && unreadCount > 0;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  aria-label={
                    showUnread
                      ? `${item.label}, ${unreadCount} unread`
                      : collapsed
                        ? item.label
                        : undefined
                  }
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex h-11 items-center rounded-xl text-sm font-medium transition-colors",
                    collapsed ? "justify-center" : "gap-3 px-3",
                    active
                      ? "bg-soft-teal text-primary"
                      : "text-ink hover:bg-app hover:text-primary-hover",
                  )}
                >
                  <span className="relative flex items-center justify-center">
                    <Icon
                      className={item.href === "/create" ? "size-6" : "size-5"}
                      aria-hidden="true"
                    />
                    {showUnread && collapsed ? (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 -top-1.5 size-2 rounded-full bg-like ring-2 ring-card"
                      />
                    ) : null}
                  </span>
                  {collapsed ? null : item.label}
                  {showUnread && !collapsed ? (
                    <span
                      aria-hidden="true"
                      className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-like px-1.5 text-[11px] font-semibold leading-none text-white"
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line pt-4">
        {user ? (
          <Link
            href="/profile"
            aria-label={collapsed ? `${user.name}, view profile` : undefined}
            title={collapsed ? `${user.name} — view profile` : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              collapsed && "justify-center",
            )}
          >
            <span aria-hidden="true">
              <Avatar name={user.name} size="sm" />
            </span>
            {collapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">
                  {user.name}
                </span>
                <span className="block truncate text-xs text-muted">
                  @{user.username}
                </span>
              </span>
            )}
          </Link>
        ) : (
          <Link
            href="/login"
            aria-label={collapsed ? "Log in" : undefined}
            title={collapsed ? "Log in" : undefined}
            className={cn(
              "flex h-11 items-center rounded-xl text-sm font-medium text-ink transition-colors hover:bg-app hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              collapsed ? "justify-center" : "gap-3 px-3",
            )}
          >
            {collapsed ? "In" : isLoading ? "Checking session..." : "Log in"}
          </Link>
        )}
      </div>
    </aside>
  );
}
