import Link from "next/link";
import { ScrollifyMark } from "@/components/shared/ScrollifyMark";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({ showWordmark = true, className }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
        className,
      )}
      aria-label="Scrollify home"
    >
      <ScrollifyMark className="h-8 w-auto shrink-0" />
      {showWordmark ? (
        <span className="text-xl font-semibold tracking-tight text-ink">
          Scrollify
        </span>
      ) : null}
    </Link>
  );
}
