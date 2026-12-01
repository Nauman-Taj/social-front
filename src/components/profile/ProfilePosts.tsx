import { Heart, ImageIcon, MessageCircle, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { currentUser } from "@/data/users";
import { formatCount } from "@/lib/utils";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

interface ProfilePostsProps {
  user: User;
  posts: Post[];
}

function captionExcerpt(post: Post): string {
  const caption = post.caption.replace(/\s+/g, " ").trim();

  return caption.length > 90 ? `${caption.slice(0, 87)}…` : caption;
}

export function ProfilePosts({ user, posts }: ProfilePostsProps) {
  const isCurrentUser = user.id === currentUser.id;

  return (
    <section aria-label={`${user.name}'s posts`} className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
        Posts
      </h2>

      {posts.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {posts.map((post, index) => {
            const thumbnail = post.image?.src ?? post.video?.poster;

            return (
              <li key={post.id}>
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
                      <span className="text-left text-[10px] font-semibold uppercase tracking-wide text-primary/60">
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
    </section>
  );
}
