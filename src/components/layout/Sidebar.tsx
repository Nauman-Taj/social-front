"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/shared/Avatar";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { currentUser } from "@/data/users";
import { isActiveRoute, mainNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-card px-4 py-6 lg:flex">
      <BrandLogo className="px-2" />

      <nav aria-label="Primary" className="mt-8 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {mainNav.map((item) => {
            const active = isActiveRoute(pathname, item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-soft-teal text-primary"
                      : "text-ink hover:bg-app hover:text-primary-hover",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line pt-4">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span aria-hidden="true">
            <Avatar name={currentUser.name} size="sm" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-ink">
              {currentUser.name}
            </span>
            <span className="block truncate text-xs text-muted">
              @{currentUser.username}
            </span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
