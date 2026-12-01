import { cn } from "@/lib/utils";

type FollowButtonSize = "sm" | "md";

interface FollowButtonProps {
  name: string;
  following: boolean;
  onToggle: () => void;
  size?: FollowButtonSize;
  className?: string;
}

const sizeClasses: Record<FollowButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
};

export function FollowButton({
  name,
  following,
  onToggle,
  size = "sm",
  className,
}: FollowButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={following}
      aria-label={following ? `Unfollow ${name}` : `Follow ${name}`}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
        sizeClasses[size],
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
