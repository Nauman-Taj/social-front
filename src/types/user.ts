export interface User {
  id: string;
  name: string;
  username: string;
  bio?: string;
  location?: string;
  followers: number;
  following: number;
  posts: number;
}
