"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CommentSection } from "@/components/posts/CommentSection";
import { PostActions } from "@/components/posts/PostActions";
import { VideoPlayer } from "@/components/posts/VideoPlayer";
import { Avatar } from "@/components/shared/Avatar";
import { FollowButton } from "@/components/shared/FollowButton";
import { MediaCredit } from "@/components/shared/MediaCredit";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { currentUser } from "@/data/users";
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
  const [commentsOpen, setCommentsOpen] = useState(initialCommentsOpen);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const shareTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimer.current !== null) {
        window.clearTimeout(shareTimer.current);
      }
    };
  }, []);

  function handleLike() {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((count) => count + (nextLiked ? 1 : -1));
  }

  function handleToggleComments() {
    setCommentsOpen((open) => !open);
  }

  function handleAddComment(text: string) {
    const comment: PostComment = {
      id: `comment-${post.id}-${Date.now()}`,
      authorName: currentUser.name,
      authorUsername: currentUser.username,
      text,
      createdAt: new Date().toISOString(),
    };

    setComments((current) => [...current, comment]);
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
  }

  const isOwnPost = post.author.id === currentUser.id;
  const hasMedia = Boolean(post.image || post.video);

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
              {post.location ? `${post.location} · ` : null}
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
      </header>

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
          {post.image.credit && post.image.creditUrl ? (
            <MediaCredit
              credit={post.image.credit}
              creditUrl={post.image.creditUrl}
              className="absolute bottom-2 right-2"
            />
          ) : null}
        </div>
      ) : (
        <div className="px-4 pt-2">
          <AuthorCaption post={post} />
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
          onLike={handleLike}
          onToggleComments={handleToggleComments}
          onShare={handleShare}
        />
      </div>

      <div className="px-4 pb-4 pt-1">
        {hasMedia ? <AuthorCaption post={post} /> : null}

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
            <CommentSection comments={comments} onAddComment={handleAddComment} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
