"use client";

import type { ReactNode } from "react";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { useSidebar } from "@/components/layout/SidebarProvider";
import { cn } from "@/lib/utils";

/** Offsets the content column to match the expanded or collapsed sidebar. */
export function AppShellContent({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <div
      className={cn(
        "transition-[padding] duration-200 ease-out",
        collapsed ? "lg:pl-20" : "lg:pl-64",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1200px] gap-8 px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full min-w-0 max-w-[640px] flex-1"
        >
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
}
