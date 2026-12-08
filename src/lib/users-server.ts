import { getUserByUsername } from "@/lib/users";
import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import { ApiError } from "@/lib/api";
import type { Post } from "@/types/post";
import type { User } from "@/types/user";

export type ApiUser = User & { isFollowing?: boolean };

/**
 * Loads a public profile for a server render.
 *
 * Falls back to local mock data when the API is not configured. If the API is
 * configured and returns 404, the profile is truly missing. Other API errors
 * fall back to mock so the app remains usable during local development.
 */
export async function getUserByUsernameForRequest(
  username: string,
): Promise<ApiUser | undefined> {
  const mock = getUserByUsername(username);

  if (!isServerApiEnabled()) {
    return mock;
  }

  try {
    return await serverApiFetch<ApiUser>(`/users/${encodeURIComponent(username)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return undefined;
    }

    console.warn(
      `[profile] Could not load API user ${username}; using local mock data.`,
      error,
    );

    return mock;
  }
}

/**
 * Loads a user's posts for a server render. Preserves mock fallback.
 */
export async function getPostsByUserForRequest(
  username: string,
): Promise<Post[]> {
  const { getPostsByAuthor } = await import("@/lib/posts");
  const mock = getPostsByAuthor(username);

  if (!isServerApiEnabled()) {
    return mock;
  }

  try {
    const data = await serverApiFetch<{ posts: Post[] }>(
      `/users/${encodeURIComponent(username)}/posts`,
    );
    return data.posts;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }

    console.warn(
      `[profile] Could not load API posts for ${username}; using local mock data.`,
      error,
    );

    return mock;
  }
}
