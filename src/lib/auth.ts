import type { User } from "@/types/user";

export type SessionUser = User & {
  email?: string | null;
  avatarUrl?: string | null;
};

type AnyUser = Record<string, unknown>;

/**
 * Normalizes user payloads from auth endpoints (`followerCount` style) and
 * social endpoints (`followers` style) into the frontend User shape.
 */
export function normalizeSessionUser(value: unknown): SessionUser {
  const u = (value ?? {}) as AnyUser;
  return {
    id: String(u.id ?? ""),
    name: String(u.name ?? ""),
    username: String(u.username ?? ""),
    bio: (u.bio as string | null | undefined) ?? undefined,
    location: (u.location as string | null | undefined) ?? undefined,
    status: (u.status as string | null | undefined) ?? undefined,
    followers: Number(u.followers ?? u.followerCount ?? 0),
    following: Number(u.following ?? u.followingCount ?? 0),
    posts: Number(u.posts ?? u.postCount ?? 0),
    email: (u.email as string | null | undefined) ?? undefined,
    avatarUrl: (u.avatarUrl as string | null | undefined) ?? undefined,
  };
}

export function unwrapUser(payload: unknown): SessionUser | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as AnyUser;
  const raw = record.user ?? record;
  if (!raw || typeof raw !== "object") return null;
  const user = normalizeSessionUser(raw);
  if (!user.id || !user.username) return null;
  return user;
}
