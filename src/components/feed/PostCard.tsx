"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/components/auth/SessionProvider";
import { CommentSection } from "@/components/posts/CommentSection";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { PostActions } from "@/components/posts/PostActions";
import { VideoPlayer } from "@/components/posts/VideoPlayer";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { OwnerActionsMenu } from "@/components/shared/OwnerActionsMenu";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { ApiError, apiFetch, isApiEnabled } from "@/lib/api";
import { cn, copyToClipboard } from "@/lib/utils";
import type { Post, PostComment } from "@/types/post";

interface PostCardProps {
  post: Post;
  following: boolean;
  onToggleFollow: () => void;
  priority?: boolean;
  initialCommentsOpen?: boolean;
}

type ShareStatus = "idle" | "copied" | "error";

function CaptionText({ text }: { text: string }) {
  const parts = text.split(/(#[A-Za-z][A-Za-z0-9_]*)/g);

  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("#") ? (
          <Link
            key={`${part}-${index}`}
            href={`/explore?q=${encodeURIComponent(part.slice(1))}`}
            className="font-medium text-primary hover:underline"
          >
            {part}
          </Link>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function AuthorCaption({ post }: { post: Post }) {
  const hasMedia = Boolean(post.image || post.video);

  return (
    <p
      className={cn(
        "whitespace-pre-line text-sm leading-6 text-ink",
        !hasMedia && "text-[15px] leading-7",
      )}
    >
      <span className="font-semibold">
        <Link
          href={`/u/${post.author.username}`}
          className="transition-colors hover:text-primary-hover hover:underline"
        >
          {post.author.username}
        </Link>
      </span>{" "}
      <CaptionText text={post.caption} />
    </p>
  );
}

export function PostCard({
  post,
  following,
  onToggleFollow,
  priority = false,
  initialCommentsOpen = false,
}: PostCardProps) {
  const [liked, setLiked] = useState(post.liked);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [comments, setComments] = useState<PostComment[]>(post.comments);
  const [caption, setCaption] = useState(post.caption);
  const [location, setLocation] = useState(post.location ?? "");
  const [commentsOpen, setCommentsOpen] = useState(initialCommentsOpen);
  const [editingPost, setEditingPost] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [postPending, setPostPending] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const [shareCount, setShareCount] = useState(post.shares);
  const [likeError, setLikeError] = useState<string | null>(null);
  const { user } = useSession();
  const { updatePost: updateLocalPost, removePost: removeLocalPost } = useCreatedPosts();
  const router = useRouter();
  const pathname = usePathname();
  const likePending = useRef(false);
  const shareTimer = useRef<number | null>(null);
  const editBaseline = useRef({ caption: post.caption, location: post.location ?? "" });

  useEffect(() => {
    return () => {
      if (shareTimer.current !== null) {
        window.clearTimeout(shareTimer.current);
      }
    };
  }, []);

  async function handleLike() {
    if (likePending.current) return;
    setLikeError(null);

    if (!user) {
      setLikeError("Log in to like posts.");
      return;
    }

    const nextLiked = !liked;
    setLiked(nextLiked);
    const previousCount = likeCount;
    setLikeCount(Math.max(0, previousCount + (nextLiked ? 1 : -1)));

    if (!isApiEnabled() || post.id.startsWith("local-")) return;

    likePending.current = true;
    try {
      const result = await apiFetch<{ liked: boolean; likes: number }>(
        `/posts/${encodeURIComponent(post.id)}/like`,
        { method: "POST" },
      );
      setLiked(result.liked);
      setLikeCount(result.likes);
    } catch (error) {
      setLiked(!nextLiked);
      setLikeCount(previousCount);
      setLikeError(
        error instanceof ApiError && error.status === 401
          ? "Your session expired. Log in again to like posts."
          : "Could not update your like. Please try again.",
      );
    } finally {
      likePending.current = false;
    }
  }

  function handleToggleComments() {
    setCommentsOpen((open) => !open);
  }

  async function handleAddComment(text: string) {
    if (!user) throw new Error("Log in to comment.");
    const localComment: PostComment = {
      id: `comment-${post.id}-${Date.now()}`,
      authorName: user.name,
      authorUsername: user.username,
      text,
      createdAt: new Date().toISOString(),
    };

    if (!isApiEnabled() || post.id.startsWith("local-")) {
      setComments((current) => [...current, localComment]);
      return;
    }

    const result = await apiFetch<{ comment: PostComment }>(
      `/posts/${encodeURIComponent(post.id)}/comments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      },
    );
    setComments((current) => [...current, result.comment]);
  }

  async function handleEditComment(id: string, text: string) {
    if (isApiEnabled() && !post.id.startsWith("local-")) {
      const result = await apiFetch<{ comment: PostComment }>(
        `/posts/${encodeURIComponent(post.id)}/comments/${encodeURIComponent(id)}`,
        { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) },
      );
      setComments((current) => current.map((comment) => comment.id === id ? result.comment : comment));
      return;
    }
    setComments((current) => current.map((comment) => comment.id === id ? { ...comment, text } : comment));
  }

  async function handleDeleteComment(id: string) {
    if (isApiEnabled() && !post.id.startsWith("local-")) {
      await apiFetch<{ ok: boolean }>(
        `/posts/${encodeURIComponent(post.id)}/comments/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
    }
    setComments((current) => current.filter((comment) => comment.id !== id));
  }

  async function handleSavePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextCaption = caption.trim();
    if (!nextCaption) {
      setPostError("A post needs a caption.");
      return;
    }
    setPostPending(true);
    setPostError(null);
    try {
      const nextLocation = location.trim();
      if (isApiEnabled() && !post.id.startsWith("local-")) {
        const result = await apiFetch<{ post: Post }>(`/posts/${encodeURIComponent(post.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caption: nextCaption, location: nextLocation }),
        });
        setCaption(result.post.caption);
        setLocation(result.post.location ?? "");
      } else {
        setCaption(nextCaption);
        setLocation(nextLocation);
      }
      if (post.id.startsWith("local-")) updateLocalPost(post.id, { caption: nextCaption, location: nextLocation || undefined });
      editBaseline.current = { caption: nextCaption, location: nextLocation };
      setEditingPost(false);
      router.refresh();
    } catch (error) {
      setPostError(error instanceof Error ? error.message : "Could not save your post.");
    } finally {
      setPostPending(false);
    }
  }

  function openPostEditor() {
    editBaseline.current = { caption, location };
    setPostError(null);
    setEditingPost(true);
  }

  function cancelPostEditor() {
    setCaption(editBaseline.current.caption);
    setLocation(editBaseline.current.location);
    setEditingPost(false);
  }

  async function handleDeletePost() {
    setPostPending(true);
    setPostError(null);
    try {
      if (isApiEnabled() && !post.id.startsWith("local-")) {
        await apiFetch<{ ok: boolean }>(`/posts/${encodeURIComponent(post.id)}`, { method: "DELETE" });
      }
      if (post.id.startsWith("local-")) removeLocalPost(post.id);
      window.dispatchEvent(new CustomEvent("scrollify:post-deleted", { detail: post.id }));
      if (pathname === `/post/${post.id}`) router.replace("/");
      else router.refresh();
    } catch (error) {
      setPostError(error instanceof Error ? error.message : "Could not delete your post.");
      setConfirmDelete(false);
      setPostPending(false);
    }
  }

  async function handleShare() {
    const url = `${window.location.origin}/post/${post.id}`;
    const copied = await copyToClipboard(url);

    setShareStatus(copied ? "copied" : "error");

    if (shareTimer.current !== null) {
      window.clearTimeout(shareTimer.current);
    }

    shareTimer.current = window.setTimeout(() => {
      setShareStatus("idle");
    }, 2200);

    // The link is already copied, so the share count is best effort and
    // never changes the visible copy feedback.
    if (!copied || !user) return;

    if (!isApiEnabled() || post.id.startsWith("local-")) {
      setShareCount((current) => current + 1);
      return;
    }

    try {
      const result = await apiFetch<{ shares: number }>(
        `/posts/${encodeURIComponent(post.id)}/share`,
        { method: "POST" },
      );
      setShareCount(result.shares);
    } catch {
      // Keep the copied state; a failed count increment is not user-visible.
    }
  }

  const isOwnPost = user ? post.author.id === user.id : false;
  const hasMedia = Boolean(post.image || post.video);
  const visiblePost: Post = { ...post, caption, location: location || undefined, comments };

  return (
    <article
      id={post.id}
      aria-label={`Post by ${post.author.name}`}
      className="scroll-mt-20 overflow-hidden rounded-card border border-line bg-card shadow-card"
    >
      <header className="flex items-center gap-3 px-4 py-3.5">
        <Link
          href={`/u/${post.author.username}`}
          className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">
            <Avatar name={post.author.name} size="sm" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink transition-colors group-hover:text-primary-hover">
              {post.author.name}
            </p>
            <p className="truncate text-xs text-muted">
              {location ? `${location} · ` : null}
              <RelativeTime isoDate={post.createdAt} />
            </p>
          </div>
        </Link>
        {isOwnPost ? null : (
          <FollowButton
            name={post.author.name}
            following={following}
            onToggle={onToggleFollow}
          />
        )}
        {isOwnPost ? <OwnerActionsMenu label="post" onEdit={openPostEditor} onDelete={() => { setPostError(null); setConfirmDelete(true); }} /> : null}
      </header>

      {confirmDelete ? (
        <div role="alertdialog" aria-label="Delete post" aria-modal="true" className="mx-4 mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 sm:mx-5">
          <p className="text-sm font-semibold text-ink">Delete this post?</p>
          <p className="mt-1 text-xs leading-5 text-muted">This will permanently remove the post, its comments and likes.</p>
          {postError ? <p role="alert" className="mt-2 text-xs text-like">{postError}</p> : null}
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" disabled={postPending} onClick={() => setConfirmDelete(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-white">Cancel</button>
            <button type="button" disabled={postPending} onClick={() => void handleDeletePost()} className="rounded-lg bg-like px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50">{postPending ? "Deleting…" : "Delete post"}</button>
          </div>
        </div>
      ) : null}

      {post.video ? (
        <VideoPlayer
          video={post.video}
          authorName={post.author.name}
          eager={priority}
        />
      ) : post.image ? (
        <div className="relative bg-app">
          <Image
            src={post.image.src}
            alt={post.image.alt}
            width={post.image.width}
            height={post.image.height}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            sizes="(max-width: 1024px) 100vw, 640px"
            className="h-auto w-full object-cover"
          />
        </div>
      ) : (
        <div className="px-4 pt-2">
          <AuthorCaption post={visiblePost} />
        </div>
      )}

      <div className="px-4 pt-1">
        <PostActions
          authorName={post.author.name}
          liked={liked}
          likeCount={likeCount}
          commentCount={comments.length}
          commentsOpen={commentsOpen}
          shareStatus={shareStatus}
          shareCount={shareCount}
          onLike={handleLike}
          onToggleComments={handleToggleComments}
          onShare={handleShare}
        />
        {likeError ? (
          <p role="status" className="mt-1 text-xs text-muted">
            {likeError.includes("Log in") || likeError.includes("session expired") ? (
              <>
                {likeError}{" "}
                <Link
                  href="/login"
                  className="font-medium text-primary hover:text-primary-hover hover:underline"
                >
                  Go to login
                </Link>
              </>
            ) : (
              likeError
            )}
          </p>
        ) : null}
      </div>

      <div className="px-4 pb-4 pt-1">
        {hasMedia ? <AuthorCaption post={visiblePost} /> : null}

        {comments.length > 0 && !commentsOpen ? (
          <button
            type="button"
            onClick={handleToggleComments}
            className="mt-1.5 rounded text-sm text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            View all {comments.length}{" "}
            {comments.length === 1 ? "comment" : "comments"}
          </button>
        ) : null}

        {commentsOpen ? (
          <div className="mt-3 border-t border-line pt-3">
            <CommentSection comments={comments} onAddComment={handleAddComment} onEditComment={handleEditComment} onDeleteComment={handleDeleteComment} />
          </div>
        ) : null}
      </div>

      {editingPost ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) cancelPostEditor(); }}>
          <form onSubmit={handleSavePost} role="dialog" aria-modal="true" aria-labelledby={`edit-post-title-${post.id}`} className="w-full max-w-lg space-y-4 rounded-t-2xl border border-line bg-card p-5 shadow-xl sm:rounded-2xl">
            <div>
              <h2 id={`edit-post-title-${post.id}`} className="text-lg font-semibold text-ink">Edit post</h2>
              <p className="mt-1 text-sm text-muted">Update your caption or location.</p>
            </div>
            <label className="block space-y-1.5 text-sm font-medium text-ink" htmlFor={`edit-caption-${post.id}`}>
              Caption
              <textarea id={`edit-caption-${post.id}`} autoFocus value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={4} className="w-full resize-y rounded-xl border border-line bg-app px-3.5 py-3 text-sm font-normal leading-6 outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-ink" htmlFor={`edit-location-${post.id}`}>
              Location <span className="font-normal text-muted">(optional)</span>
              <input id={`edit-location-${post.id}`} value={location} onChange={(event) => setLocation(event.target.value)} maxLength={120} className="h-11 w-full rounded-xl border border-line bg-app px-3.5 text-sm font-normal outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20" />
            </label>
            {postError ? <p role="alert" className="text-sm text-like">{postError}</p> : null}
            <div className="flex justify-end gap-2 border-t border-line pt-3">
              <button type="button" disabled={postPending} onClick={cancelPostEditor} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted hover:bg-app">Cancel</button>
              <button type="submit" disabled={postPending || !caption.trim()} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{postPending ? "Saving…" : "Save changes"}</button>
            </div>
          </form>
        </div>
      ) : null}
    </article>
  );
}
