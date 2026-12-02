import type { Metadata } from "next";
import { CreatePost } from "@/components/posts/CreatePost";

export const metadata: Metadata = {
  title: "Create post",
};

export default function CreatePostPage() {
  return <CreatePost />;
}
