import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostCardSkeleton } from "@/components/feed/PostCardSkeleton";
import { LocalPostDetail } from "@/components/posts/LocalPostDetail";
import { PostDetail } from "@/components/posts/PostDetail";
import { Skeleton } from "@/components/shared/Skeleton";
import { posts } from "@/data/posts";
import { getPostById } from "@/lib/posts";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return posts.map((post) => ({ id: post.id }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    return { title: id.startsWith("local-") ? "Your post" : "Post not found" };
  }

  const caption = post.caption.replace(/\s+/g, " ").trim();

  return {
    title: `Post by ${post.author.name}`,
    description:
      caption.length > 150 ? `${caption.slice(0, 147)}…` : caption,
  };
}

export default function PostPage({ params }: PostPageProps) {
  return (
    <Suspense fallback={<PostFallback />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: PostPageProps) {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    if (id.startsWith("local-")) {
      return <LocalPostDetail id={id} />;
    }

    notFound();
  }

  return <PostDetail post={post} />;
}

function PostFallback() {
  return (
    <div aria-busy="true" aria-label="Loading post" className="space-y-4">
      <Skeleton className="h-4 w-24" />
      <PostCardSkeleton />
    </div>
  );
}
