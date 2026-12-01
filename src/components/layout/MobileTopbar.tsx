import { BrandLogo } from "@/components/shared/BrandLogo";
import { SearchForm } from "@/components/shared/SearchForm";

export function MobileTopbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur lg:hidden">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <BrandLogo />
        <SearchForm
          id="topbar-search"
          className="ml-auto w-full max-w-[200px]"
          placeholder="Search"
        />
      </div>
    </header>
  );
}
