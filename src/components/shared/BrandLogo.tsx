import Link from "next/link";
import { Waves } from "lucide-react";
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
      aria-label="Ripple home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
        <Waves className="size-5" aria-hidden="true" />
      </span>
      {showWordmark ? (
        <span className="text-lg font-semibold tracking-tight text-ink">
          Ripple
        </span>
      ) : null}
    </Link>
  );
}
