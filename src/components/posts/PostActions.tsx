"use client";

import { Heart, MessageCircle, Send } from "lucide-react";
import { cn, formatCount } from "@/lib/utils";

type ShareStatus = "idle" | "copied" | "error";

interface PostActionsProps {
  authorName: string;
  liked: boolean;
  likeCount: number;
  commentCount: number;
  commentsOpen: boolean;
  shareStatus: ShareStatus;
  shareCount: number;
  onLike: () => void;
  onToggleComments: () => void;
  onShare: () => void;
}

const actionButtonClasses =
  "group inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-ink transition-colors hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

export function PostActions({
  authorName,
  liked,
  likeCount,
  commentCount,
  commentsOpen,
  shareStatus,
  shareCount,
  onLike,
  onToggleComments,
  onShare,
}: PostActionsProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onLike}
        aria-pressed={liked}
        aria-label={
          liked ? `Unlike post by ${authorName}` : `Like post by ${authorName}`
        }
        className={actionButtonClasses}
      >
        <Heart
          className={cn(
            "size-6 transition-colors",
            liked ? "fill-like text-like" : "group-hover:text-muted",
          )}
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span className="tabular-nums">{formatCount(likeCount)}</span>
      </button>

      <button
        type="button"
        onClick={onToggleComments}
        aria-expanded={commentsOpen}
        aria-label={`Comments on post by ${authorName}`}
        className={actionButtonClasses}
      >
        <MessageCircle
          className="size-6"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span className="tabular-nums">{formatCount(commentCount)}</span>
      </button>

      <button
        type="button"
        onClick={onShare}
        aria-label={`Share post by ${authorName}`}
        className={actionButtonClasses}
      >
        <Send className="size-6" strokeWidth={1.8} aria-hidden="true" />
        <span>
          {shareStatus === "copied"
            ? "Copied"
            : shareStatus === "error"
              ? "Try again"
              : "Share"}
        </span>
        <span className="tabular-nums">{formatCount(shareCount)}</span>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {shareStatus === "copied"
          ? "Link copied to clipboard"
          : shareStatus === "error"
            ? "Could not copy the link"
            : ""}
      </span>
    </div>
  );
}
