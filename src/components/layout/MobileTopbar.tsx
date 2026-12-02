"use client";

import { Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { SearchForm } from "@/components/shared/SearchForm";

export function MobileTopbar() {
  const pathname = usePathname();

  return <MobileTopbarContent key={pathname} />;
}

function MobileTopbarContent() {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  function openSearch() {
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    window.requestAnimationFrame(() => searchButtonRef.current?.focus());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && searchOpen) {
      event.preventDefault();
      closeSearch();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur lg:hidden">
      <div
        className="flex h-14 items-center gap-2 px-4 sm:px-6"
        onKeyDown={handleKeyDown}
      >
        {searchOpen ? (
          <>
            <SearchForm
              id="topbar-search"
              className="min-w-0 flex-1"
              placeholder="Search Scrollify"
              autoFocus
            />
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-app hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <BrandLogo />
            <div className="ml-auto flex items-center gap-1">
              <NotificationBell />
              <button
                type="button"
                ref={searchButtonRef}
                onClick={openSearch}
                aria-label="Search Scrollify"
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-app hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Search className="size-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
