import { cn } from "@/lib/utils";
import { useState } from "react";

type FollowButtonSize = "sm" | "md";

interface FollowButtonProps {
  name: string;
  following: boolean;
  onToggle: () => void | Promise<void>;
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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleToggle() {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      await onToggle();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <span className={cn("inline-flex flex-col items-end", className)}>
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-pressed={following}
        aria-label={following ? `Unfollow ${name}` : `Follow ${name}`}
        disabled={pending}
        className={cn(
          "inline-flex shrink-0 items-center rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60",
          sizeClasses[size],
          following
            ? "border border-line bg-card text-muted hover:border-line hover:bg-app hover:text-ink"
            : "bg-soft-teal text-primary hover:bg-primary hover:text-white",
        )}
      >
        {pending ? "Saving…" : following ? "Following" : "Follow"}
      </button>
      {error ? (
        <span role="status" className="mt-1 text-[10px] text-like">
          Try again
        </span>
      ) : null}
    </span>
  );
}
