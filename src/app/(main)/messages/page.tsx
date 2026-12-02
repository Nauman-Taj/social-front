import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <div>
      <h1 className="sr-only">Messages</h1>
      <EmptyState
        icon={MessageCircle}
        title="No messages yet"
        description="Conversations will appear here once messaging is available on your account."
      />
    </div>
  );
}
