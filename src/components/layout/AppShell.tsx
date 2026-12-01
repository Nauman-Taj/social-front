import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { MobileTopbar } from "@/components/layout/MobileTopbar";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>

      <Sidebar />
      <MobileTopbar />

      <div className="lg:pl-64">
        <div className="mx-auto flex w-full max-w-[1200px] gap-8 px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <main
            id="main-content"
            className="mx-auto w-full min-w-0 max-w-[640px] flex-1"
          >
            {children}
          </main>
          <RightSidebar />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
