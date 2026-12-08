import { cookies } from "next/headers";
import { ApiError } from "@/lib/api";

/**
 * Server-side API client for server components and route handlers.
 *
 * `API_URL` must be an absolute backend URL including `/api`. The incoming
 * request cookies are forwarded so viewer-aware reads (liked, isFollowing,
 * notifications) work once authentication is integrated.
 */
const API_URL = process.env.API_URL ?? "";

export function isServerApiEnabled(): boolean {
  return API_URL.length > 0;
}

export async function serverApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error("API_URL is not configured.");
  }

  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    let message = response.statusText || `Request failed with status ${response.status}`;

    try {
      const body = (await response.json()) as {
        message?: string | string[];
      };
      message = Array.isArray(body.message)
        ? body.message.join(", ")
        : (body.message ?? message);
    } catch {
      // Keep the status text when the body is not JSON.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
