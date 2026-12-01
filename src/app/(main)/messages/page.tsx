import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <header className="hidden md:block">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Messages
        </h1>
        <p className="mt-1 text-sm text-muted">
          Private conversations with people you follow.
        </p>
      </header>

      <EmptyState
        icon={MessageCircle}
        title="No messages yet"
        description="Conversations will appear here once messaging is available on your account."
      />
    </div>
  );
}
