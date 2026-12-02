import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <EmptyState
      icon={MessageCircle}
      title="No messages yet"
      description="Conversations will appear here once messaging is available on your account."
    />
  );
}
