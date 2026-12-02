import type { Metadata } from "next";
import { NotificationsList } from "@/components/notifications/NotificationsList";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage() {
  return (
    <div>
      <h1 className="sr-only">Notifications</h1>
      <NotificationsList />
    </div>
  );
}
