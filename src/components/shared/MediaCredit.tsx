import Link from "next/link";
import { cn } from "@/lib/utils";

interface MediaCreditProps {
  credit: string;
  creditUrl: string;
  className?: string;
}

/** Small attribution chip shown over licensed feed media. */
export function MediaCredit({ credit, creditUrl, className }: MediaCreditProps) {
  return (
    <Link
      href={creditUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "rounded-full bg-ink/55 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-ink/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80",
        className,
      )}
    >
      {credit}
    </Link>
  );
}
