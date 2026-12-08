"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { Avatar } from "@/components/shared/Avatar";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { getUserByUsername } from "@/lib/users";
import type { PostComment } from "@/types/post";

interface CommentSectionProps {
  comments: PostComment[];
  onAddComment: (text: string) => void;
}

export function CommentSection({
  comments,
  onAddComment,
}: CommentSectionProps) {
  const [value, setValue] = useState("");
  const inputId = useId();
  const { user } = useSession();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();

    if (!text) {
      return;
    }

    onAddComment(text);
    setValue("");
  }

  return (
    <div>
      {comments.length > 0 ? (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const author = getUserByUsername(comment.authorUsername);

            return (
              <li key={comment.id} className="flex items-start gap-2.5">
                <span aria-hidden="true">
                  <Avatar name={comment.authorName} size="xs" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-line text-sm leading-5 text-ink">
                    <span className="font-semibold">
                      {author ? (
                        <Link
                          href={`/u/${author.username}`}
                          className="transition-colors hover:text-primary-hover hover:underline"
                        >
                          {comment.authorName}
                        </Link>
                      ) : (
                        comment.authorName
                      )}
                    </span>{" "}
                    {comment.text}
                  </p>
                  <RelativeTime
                    isoDate={comment.createdAt}
                    className="mt-0.5 block text-xs text-muted"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">Be the first to comment.</p>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2.5">
          <span aria-hidden="true">
            <Avatar name={user.name} size="xs" />
          </span>
          <label htmlFor={inputId} className="sr-only">
            Add a comment
          </label>
          <input
            id={inputId}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Add a comment…"
            maxLength={280}
            className="h-9 min-w-0 flex-1 rounded-full border border-line bg-app px-3.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={value.trim().length === 0}
            className="h-9 shrink-0 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:text-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            Post
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">
          <Link href="/login" className="font-medium text-primary hover:text-primary-hover hover:underline">
            Log in
          </Link>{" "}
          to comment.
        </p>
      )}
    </div>
  );
}
