import type { ReactNode } from "react";
import { AppShellContent } from "@/components/layout/AppShellContent";
import { BottomNav } from "@/components/layout/BottomNav";
import { MobileTopbar } from "@/components/layout/MobileTopbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/components/layout/SidebarProvider";
import { NotificationsProvider } from "@/components/notifications/NotificationsProvider";
import { CreatedPostsProvider } from "@/components/posts/CreatedPostsProvider";
import { FollowProvider } from "@/components/shared/FollowProvider";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <FollowProvider>
      <CreatedPostsProvider>
        <NotificationsProvider>
          <SidebarProvider>
            <div id="app-shell" className="min-h-dvh">
              <a
                href="#main-content"
                className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
              >
                Skip to content
              </a>

              <Sidebar />
              <MobileTopbar />

              <AppShellContent>{children}</AppShellContent>

              <BottomNav />
            </div>
          </SidebarProvider>
        </NotificationsProvider>
      </CreatedPostsProvider>
    </FollowProvider>
  );
}
