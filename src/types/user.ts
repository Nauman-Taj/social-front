export interface User {
  id: string;
  name: string;
  username: string;
  bio?: string;
  location?: string;
  status?: string;
  followers: number;
  following: number;
  posts: number;
  isFollowing?: boolean;
}
