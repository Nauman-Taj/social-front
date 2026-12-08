import { stories as mockStories } from "@/data/stories";
import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import type { Story } from "@/types/story";

/**
 * Loads stories for a server render.
 *
 * Falls back to the local mock stories when the API is not configured or the
 * read fails so the feed still renders without the backend.
 */
export async function getStoriesForRequest(): Promise<Story[]> {
  if (!isServerApiEnabled()) {
    return mockStories;
  }

  try {
    const data = await serverApiFetch<{ stories: Story[] }>("/stories");
    return data.stories;
  } catch (error) {
    console.warn(
      "[stories] Could not load the API stories; using local mock data.",
      error,
    );

    return mockStories;
  }
}
