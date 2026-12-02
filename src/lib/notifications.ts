import { getPostPreview } from "@/lib/posts";
import type { AppNotification } from "@/types/notification";
import type { PostPreview } from "@/types/post";

/** Resolves the thumbnail shown beside each notification. */
export function getNotificationPostPreviews(
  notifications: AppNotification[],
): Record<string, PostPreview> {
  return notifications.reduce<Record<string, PostPreview>>(
    (previews, notification) => {
      if (!notification.postId) {
        return previews;
      }

      const preview = getPostPreview(notification.postId);

      if (preview) {
        previews[notification.postId] = preview;
      }

      return previews;
    },
    {},
  );
}
