import { ApiError } from "@/lib/api";
import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import { getPostById } from "@/lib/posts";
import type { Post } from "@/types/post";

/**
 * Loads one post for a server render.
 *
 * Local session posts (`local-*`) never exist in the API and are handled by the
 * page's LocalPostDetail component, so they are not fetched here. Other API
 * errors fall back to mock data so development still works without the backend.
 */
export async function getPostForRequest(id: string): Promise<Post | undefined> {
  if (id.startsWith("local-")) {
    return undefined;
  }

  const mock = getPostById(id);

  if (!isServerApiEnabled()) {
    return mock;
  }

  try {
    return await serverApiFetch<Post>(`/posts/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return undefined;
    }

    console.warn(
      `[post] Could not load API post ${id}; using local mock data.`,
      error,
    );

    return mock;
  }
}
