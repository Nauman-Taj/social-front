import { cn } from "@/lib/utils";

interface FollowButtonProps {
  name: string;
  following: boolean;
  onToggle: () => void;
  className?: string;
}

export function FollowButton({
  name,
  following,
  onToggle,
  className,
}: FollowButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={following}
      aria-label={following ? `Unfollow ${name}` : `Follow ${name}`}
      className={cn(
        "inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
        following
          ? "border border-line bg-card text-muted hover:border-line hover:bg-app hover:text-ink"
          : "bg-soft-teal text-primary hover:bg-primary hover:text-white",
        className,
      )}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
