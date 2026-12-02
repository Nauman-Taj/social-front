import type { Metadata } from "next";
import { CreatePost } from "@/components/posts/CreatePost";

export const metadata: Metadata = {
  title: "Create post",
};

export default function CreatePostPage() {
  return (
    <div>
      <h1 className="sr-only">Create post</h1>
      <CreatePost />
    </div>
  );
}
