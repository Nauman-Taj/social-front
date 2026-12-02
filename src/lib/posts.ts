import { posts } from "@/data/posts";
import type { Post, PostPreview } from "@/types/post";

/** Local posts belonging to one profile, newest first. */
export function getPostsByAuthor(username: string): Post[] {
  const normalized = username.trim().toLowerCase();

  return posts
    .filter((post) => post.author.username.toLowerCase() === normalized)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function getPostById(id: string): Post | undefined {
  return posts.find((post) => post.id === id);
}

/** Resolves the image or video poster used as a compact post preview. */
export function getPostPreview(postId: string): PostPreview | undefined {
  const post = getPostById(postId);

  if (post?.image) {
    return { src: post.image.src, alt: post.image.alt };
  }

  if (post?.video) {
    return { src: post.video.poster, alt: post.video.alt };
  }

  return undefined;
}
