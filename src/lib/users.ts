import { creators, currentUser } from "@/data/users";
import type { User } from "@/types/user";

/** Every user with a public profile in the local mock data. */
export const allUsers: User[] = [currentUser, ...creators];

/** Case-insensitive lookup so profile URLs stay forgiving. */
export function getUserByUsername(username: string): User | undefined {
  const normalized = username.trim().toLowerCase();

  return allUsers.find((user) => user.username.toLowerCase() === normalized);
}
