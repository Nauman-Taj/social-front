"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { Avatar } from "@/components/shared/Avatar";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { ApiError } from "@/lib/api";
import { OwnerActionsMenu } from "@/components/shared/OwnerActionsMenu";
import { getUserByUsername } from "@/lib/users";
import type { PostComment } from "@/types/post";

interface CommentSectionProps {
  comments: PostComment[];
  onAddComment: (text: string) => void | Promise<void>;
  onEditComment: (id: string, text: string) => Promise<void>;
  onDeleteComment: (id: string) => Promise<void>;
}

function CommentItem({ comment, canManage, onEdit, onDelete }: {
  comment: PostComment;
  canManage: boolean;
  onEdit: (text: string) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [value, setValue] = useState(comment.text);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const author = getUserByUsername(comment.authorUsername);

  async function save() {
    if (!value.trim()) return;
    setPending(true);
    setError(null);
    try {
      await onEdit(value.trim());
      setEditing(false);
    } catch {
      setError("Could not save your changes. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    setPending(true);
    setError(null);
    try {
      await onDelete();
    } catch {
      setError("Could not delete this comment. Please try again.");
      setPending(false);
    }
  }

  return (
    <li className="flex items-start gap-2.5">
      <span aria-hidden="true"><Avatar name={comment.authorName} size="xs" /></span>
      <div className="min-w-0 flex-1">
        {editing ? (
          <div className="space-y-2">
            <label className="sr-only" htmlFor={`edit-${comment.id}`}>Edit comment</label>
            <textarea id={`edit-${comment.id}`} value={value} onChange={(event) => setValue(event.target.value)} maxLength={500} rows={2} className="w-full resize-y rounded-xl border border-line bg-app px-3 py-2 text-sm leading-5 text-ink outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setEditing(false); setValue(comment.text); }} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted hover:bg-app">Cancel</button>
              <button type="button" disabled={!value.trim() || pending} onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{pending ? "Saving…" : "Save"}</button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-1">
              <p className="min-w-0 flex-1 whitespace-pre-line text-sm leading-5 text-ink">
                <span className="font-semibold">{author ? <Link href={`/u/${author.username}`} className="transition-colors hover:text-primary-hover hover:underline">{comment.authorName}</Link> : comment.authorName}</span>{" "}{comment.text}
              </p>
              {canManage ? <OwnerActionsMenu label="comment" onEdit={() => { setValue(comment.text); setEditing(true); }} onDelete={() => setConfirmDelete(true)} /> : null}
            </div>
            <RelativeTime isoDate={comment.createdAt} className="mt-0.5 block text-xs text-muted" />
          </>
        )}
        {confirmDelete ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 px-3 py-2">
            <span className="text-xs text-ink">Delete this comment?</span>
            <span className="flex gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-md px-2 py-1 text-xs font-semibold text-muted hover:bg-white">Keep</button>
              <button type="button" disabled={pending} onClick={() => void remove()} className="rounded-md bg-like px-2 py-1 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50">{pending ? "Deleting…" : "Delete"}</button>
            </span>
          </div>
        ) : null}
        {error ? <p role="alert" className="mt-1 text-xs text-like">{error}</p> : null}
      </div>
    </li>
  );
}

export function CommentSection({
  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
}: CommentSectionProps) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const { user } = useSession();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();

    if (!text) {
      return;
    }

    setError(null);
    setPending(true);
    try {
      await onAddComment(text);
      setValue("");
    } catch (submitError) {
      setError(
        submitError instanceof ApiError && submitError.status === 401
          ? "Your session expired. Log in again to comment."
          : "Could not post your comment. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      {comments.length > 0 ? (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              canManage={Boolean(user && user.username === comment.authorUsername)}
              onEdit={(text) => onEditComment(comment.id, text)}
              onDelete={() => onDeleteComment(comment.id)}
            />
          ))}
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
            maxLength={500}
            className="h-9 min-w-0 flex-1 rounded-full border border-line bg-app px-3.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={value.trim().length === 0 || pending}
            className="h-9 shrink-0 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:text-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Posting…" : "Post"}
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
      {error ? (
        <p role="alert" className="mt-2 text-xs text-like">
          {error}{" "}
          {error.includes("Log in") ? (
            <Link href="/login" className="font-medium underline">
              Go to login
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
