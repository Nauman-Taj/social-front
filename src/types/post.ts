export interface PostAuthor {
  id: string;
  name: string;
  username: string;
}

export interface PostImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  // credit?: string;
  // creditUrl?: string;
}

export interface PostVideo {
  src: string;
  poster: string;
  alt: string;
  width: number;
  height: number;
  // credit: string;
  // creditUrl: string;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorUsername: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  author: PostAuthor;
  caption: string;
  image?: PostImage;
  video?: PostVideo;
  location?: string;
  createdAt: string;
  likes: number;
  liked: boolean;
  shares: number;
  comments: PostComment[];
}

export interface PostPreview {
  src: string;
  alt: string;
}
