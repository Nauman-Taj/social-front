/**
 * Browser-side API client.
 *
 * Requests use the same-origin `/api` prefix configured through
 * `NEXT_PUBLIC_API_URL`. next.config.ts rewrites that prefix to the backend
 * (see API_URL), so cookies and the eventual auth session stay same-origin.
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export function isApiEnabled(): boolean {
  return API_BASE.length > 0;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function responseMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      message?: string | string[];
    };
    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : body.message;

    if (message) {
      return message;
    }
  } catch {
    // The response was not JSON; fall through to the status text.
  }

  return response.statusText || `Request failed with status ${response.status}`;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    throw new ApiError(await responseMessage(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
