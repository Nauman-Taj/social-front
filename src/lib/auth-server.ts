import "server-only";

import { ApiError } from "@/lib/api";
import { isServerApiEnabled, serverApiFetch } from "@/lib/api-server";
import { normalizeSessionUser, type SessionUser } from "@/lib/auth";

/**
 * Loads the signed-in user for a server render.
 * Returns null when there is no valid session (401) or when API is disabled.
 */
export async function getServerSessionUser(): Promise<SessionUser | null> {
  if (!isServerApiEnabled()) {
    return null;
  }

  try {
    const data = await serverApiFetch<{ user: unknown }>("/me");
    return normalizeSessionUser(data.user);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return null;
    }
    console.warn("[auth] Could not load session user.", error);
    return null;
  }
}
