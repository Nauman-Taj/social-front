import { posts } from "@/data/posts";
import type { Post } from "@/types/post";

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
