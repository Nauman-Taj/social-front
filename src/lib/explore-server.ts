import { posts } from "@/data/posts";
import { trendingTopics as mockTopics } from "@/data/topics";
import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import { allUsers } from "@/lib/users";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

export interface SearchResult {
  query: string;
  posts: Post[];
  users: User[];
}

export async function getTopicsForRequest(): Promise<string[]> {
  if (!isServerApiEnabled()) {
    return mockTopics;
  }

  try {
    const data = await serverApiFetch<{ topics: string[] }>("/topics");
    return data.topics;
  } catch (error) {
    console.warn(
      "[explore] Could not load API topics; using local mock data.",
      error,
    );
    return mockTopics;
  }
}

export async function searchForRequest(query: string): Promise<SearchResult> {
  const normalized = query.trim();
  if (!normalized) {
    return { query: "", posts: [], users: [] };
  }

  if (!isServerApiEnabled()) {
    return localSearch(normalized);
  }

  try {
    return await serverApiFetch<SearchResult>(
      `/search?q=${encodeURIComponent(normalized)}`,
    );
  } catch (error) {
    console.warn(
      `[explore] Could not load API search for "${normalized}"; using local mock data.`,
      error,
    );
    return localSearch(normalized);
  }
}

function localSearch(query: string): SearchResult {
  const normalizedQuery = query.toLowerCase();

  const matchedPosts = posts.filter((post) =>
    [
      post.caption,
      post.location ?? "",
      post.author.name,
      post.author.username,
      post.image?.alt ?? "",
      post.video?.alt ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );

  const matchedUsers = allUsers.filter((user) =>
    [user.name, user.username, user.bio ?? "", user.location ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );

  return { query, posts: matchedPosts, users: matchedUsers };
}
