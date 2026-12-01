import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchFormProps {
  id: string;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export function SearchForm({
  id,
  defaultValue = "",
  placeholder = "Search people, posts, topics",
  className,
  autoFocus = false,
}: SearchFormProps) {
  return (
    <form action="/explore" role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        className="h-10 w-full rounded-full border border-line bg-app pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </form>
  );
}
