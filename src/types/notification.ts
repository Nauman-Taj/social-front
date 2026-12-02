export type NotificationType = "like" | "comment" | "follow";

export interface NotificationActor {
  name: string;
  username: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  actor: NotificationActor;
  postId?: string;
  message?: string;
  createdAt: string;
  read: boolean;
}
