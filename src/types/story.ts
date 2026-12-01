export type StoryDirection = "next" | "prev";

export interface Story {
  id: string;
  name: string;
  username: string;
  image: string;
  alt: string;
  createdAt: string;
}
