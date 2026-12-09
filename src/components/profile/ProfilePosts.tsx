"use client";

import { Heart, ImageIcon, MessageCircle, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/shared/Button";
import { OwnerActionsMenu } from "@/components/shared/OwnerActionsMenu";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { apiFetch, isApiEnabled } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCount } from "@/lib/utils";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

interface ProfilePostsProps {
  user: User;
  posts: Post[];
  isCurrentUser: boolean;
}
function captionExcerpt(post: Post): string {
  const caption = post.caption.replace(/\s+/g, " ").trim();

  return caption.length > 90 ? `${caption.slice(0, 87)}…` : caption;
}

export function ProfilePosts({
  user,
  posts,
  isCurrentUser,
}: ProfilePostsProps) {
  const router = useRouter();
  const { updatePost: updateLocalPost, removePost: removeLocalPost } = useCreatedPosts();
  const [overrides, setOverrides] = useState<Record<string, Post>>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [editing, setEditing] = useState<Post | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const visiblePosts = posts.filter((post) => !removed.includes(post.id)).map((post) => overrides[post.id] ?? post);

  function startEditing(post: Post) {
    setEditing(post);
    setCaption(post.caption);
    setLocation(post.location ?? "");
    setError(null);
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextCaption = caption.trim();
    if (!editing || !nextCaption) return;
    setPending(true);
    setError(null);
    try {
      const nextLocation = location.trim();
      if (isApiEnabled() && !editing.id.startsWith("local-")) {
        await apiFetch<{ post: Post }>(`/posts/${encodeURIComponent(editing.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caption: nextCaption, location: nextLocation }),
        });
      }
      const updated = { ...editing, caption: nextCaption, location: nextLocation || undefined };
      setOverrides((current) => ({ ...current, [editing.id]: updated }));
      if (editing.id.startsWith("local-")) updateLocalPost(editing.id, { caption: nextCaption, location: nextLocation || undefined });
      setEditing(null);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your post.");
    } finally {
      setPending(false);
    }
  }

  async function deletePost(post: Post) {
    setPending(true);
    setError(null);
    try {
      if (isApiEnabled() && !post.id.startsWith("local-")) {
        await apiFetch<{ ok: boolean }>(`/posts/${encodeURIComponent(post.id)}`, { method: "DELETE" });
      }
      setRemoved((current) => [...current, post.id]);
      if (post.id.startsWith("local-")) removeLocalPost(post.id);
      window.dispatchEvent(new CustomEvent("scrollify:post-deleted", { detail: post.id }));
      setConfirmDeleteId(null);
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete your post.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-label={`${user.name}'s posts`} className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
        Posts
      </h2>

      {visiblePosts.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {visiblePosts.map((post, index) => {
            const thumbnail = post.image?.src ?? post.video?.poster;

            return (
              <li key={post.id} className="group relative">
                <Link
                  href={`/post/${post.id}`}
                  aria-label={`View ${user.name}'s post: ${captionExcerpt(post)}`}
                  className="group relative block aspect-square overflow-hidden rounded-lg bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
                >
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt=""
                      width={600}
                      height={600}
                      sizes="(max-width: 640px) 33vw, 200px"
                      loading={index === 0 ? "eager" : "lazy"}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="flex size-full flex-col justify-between bg-soft-teal p-3">
                      <span className="line-clamp-5 text-left text-xs font-medium leading-5 text-primary">
                        {post.caption}
                      </span>
                      <span className="text-left text-[10px] font-semibold uppercase tracking-wide text-primary">
                        Text post
                      </span>
                    </span>
                  )}

                  {post.video ? (
                    <span className="absolute right-2 top-2 rounded-full bg-ink/55 p-1 text-white">
                      <Play
                        className="size-3 fill-current"
                        aria-hidden="true"
                      />
                    </span>
                  ) : null}

                  <span className="absolute inset-0 flex items-center justify-center gap-4 bg-ink/45 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="size-4" aria-hidden="true" />
                      {formatCount(post.likes)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="size-4" aria-hidden="true" />
                      {formatCount(post.comments.length)}
                    </span>
                  </span>
                </Link>
                {isCurrentUser ? (
                  <div className="absolute right-1.5 top-1.5 z-10 rounded-full bg-card/95 shadow-sm sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <OwnerActionsMenu label="post" onEdit={() => startEditing(post)} onDelete={() => { setError(null); setConfirmDeleteId(post.id); }} />
                  </div>
                ) : null}
                {confirmDeleteId === post.id ? (
                  <div role="alertdialog" aria-label="Delete post" aria-modal="true" className="absolute inset-1 z-20 flex flex-col justify-center rounded-lg bg-card/95 p-3 text-center shadow-lg backdrop-blur-sm">
                    <p className="text-xs font-semibold text-ink">Delete this post?</p>
                    {error ? <p role="alert" className="mt-1 text-[10px] text-like">{error}</p> : null}
                    <div className="mt-2 flex justify-center gap-1.5">
                      <button type="button" disabled={pending} onClick={() => setConfirmDeleteId(null)} className="rounded-md px-2 py-1 text-[10px] font-semibold text-muted hover:bg-app">Cancel</button>
                      <button type="button" disabled={pending} onClick={() => void deletePost(post)} className="rounded-md bg-like px-2 py-1 text-[10px] font-semibold text-white disabled:opacity-50">{pending ? "Deleting…" : "Delete"}</button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={ImageIcon}
          title="No posts yet"
          description={
            isCurrentUser
              ? "Photos, thoughts and moments you share will be collected here."
              : `${user.name} hasn't shared a post yet. Check back soon.`
          }
        >
          <Link
            href="/explore"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            Explore posts
          </Link>
        </EmptyState>
      )}

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
          <form onSubmit={saveEdit} role="dialog" aria-modal="true" aria-labelledby="profile-edit-post-title" className="w-full max-w-lg space-y-4 rounded-t-2xl border border-line bg-card p-5 shadow-xl sm:rounded-2xl">
            <div><h2 id="profile-edit-post-title" className="text-lg font-semibold text-ink">Edit post</h2><p className="mt-1 text-sm text-muted">Update your caption or location.</p></div>
            <label className="block space-y-1.5 text-sm font-medium text-ink" htmlFor="profile-edit-caption">Caption<textarea id="profile-edit-caption" autoFocus value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={4} className="w-full resize-y rounded-xl border border-line bg-app px-3.5 py-3 text-sm font-normal leading-6 outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20" /></label>
            <label className="block space-y-1.5 text-sm font-medium text-ink" htmlFor="profile-edit-location">Location <span className="font-normal text-muted">(optional)</span><input id="profile-edit-location" value={location} onChange={(event) => setLocation(event.target.value)} maxLength={120} className="h-11 w-full rounded-xl border border-line bg-app px-3.5 text-sm font-normal outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20" /></label>
            {error ? <p role="alert" className="text-sm text-like">{error}</p> : null}
            <div className="flex justify-end gap-2 border-t border-line pt-3"><button type="button" disabled={pending} onClick={() => setEditing(null)} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted hover:bg-app">Cancel</button><button type="submit" disabled={pending || !caption.trim()} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{pending ? "Saving…" : "Save changes"}</button></div>
          </form>
        </div>
      ) : null}
    </section>
  );
}

