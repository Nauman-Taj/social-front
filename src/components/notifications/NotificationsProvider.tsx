"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { notifications as seedNotifications } from "@/data/notifications";
import { apiFetch, isApiEnabled } from "@/lib/api";
import { getNotificationPostPreviews } from "@/lib/notifications";
import type { AppNotification } from "@/types/notification";
import type { PostPreview } from "@/types/post";

interface NotificationsContextValue {
  notifications: AppNotification[];
  postPreviews: Record<string, PostPreview>;
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

interface NotificationsResponse {
  notifications: AppNotification[];
  unread: number;
}

const NotificationsContext =
  createContext<NotificationsContextValue | null>(null);

const seedPreviews = getNotificationPostPreviews(seedNotifications);

/**
 * Notification store shared by the navigation badge and notifications page.
 * Loads account notifications from the API when configured, otherwise uses
 * the local demo list. Read actions are optimistic and reconciled on failure.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [notifications, setNotifications] = useState(seedNotifications);
  const [postPreviews, setPostPreviews] =
    useState<Record<string, PostPreview>>(seedPreviews);

  useEffect(() => {
    if (!isApiEnabled()) return;
    if (!user) {
      setNotifications([]);
      setPostPreviews({});
      return;
    }
    setNotifications([]);
    setPostPreviews({});

    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiFetch<NotificationsResponse>("/notifications", {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setNotifications(data.notifications);
        setPostPreviews(getNotificationPostPreviews(data.notifications));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn(
          "[notifications] Could not load account notifications.",
          error,
        );
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [user]);

  const markRead = useCallback((id: string) => {
    const previous = notifications;
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id && !notification.read
          ? { ...notification, read: true }
          : notification,
      ),
    );

    if (isApiEnabled() && user) {
      void apiFetch(`/notifications/${encodeURIComponent(id)}/read`, {
        method: "POST",
      }).catch((error) => {
        setNotifications(previous);
        console.warn("[notifications] Could not mark notification as read.", error);
      });
    }
  }, [notifications, user]);

  const markAllRead = useCallback(() => {
    const previous = notifications;
    setNotifications((current) =>
      current.some((notification) => !notification.read)
        ? current.map((notification) => ({ ...notification, read: true }))
        : current,
    );

    if (isApiEnabled() && user) {
      void apiFetch("/notifications/read-all", { method: "POST" }).catch(
        (error) => {
          setNotifications(previous);
          console.warn("[notifications] Could not mark all notifications as read.", error);
        },
      );
    }
  }, [notifications, user]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const value = useMemo(
    () => ({
      notifications,
      postPreviews,
      unreadCount,
      markRead,
      markAllRead,
    }),
    [notifications, postPreviews, unreadCount, markRead, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationsProvider",
    );
  }

  return context;
}
