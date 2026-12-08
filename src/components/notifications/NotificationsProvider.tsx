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
 * Loads from the API when configured, otherwise uses local mock data.
 * Read actions stay local until auth-integrated mutations are available.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState(seedNotifications);
  const [postPreviews, setPostPreviews] =
    useState<Record<string, PostPreview>>(seedPreviews);

  useEffect(() => {
    if (!isApiEnabled()) {
      return;
    }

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
          "[notifications] Could not load API notifications; using local mock data.",
          error,
        );
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id && !notification.read
          ? { ...notification, read: true }
          : notification,
      ),
    );

    if (isApiEnabled()) {
      void apiFetch(`/notifications/${encodeURIComponent(id)}/read`, {
        method: "POST",
      }).catch((error) => {
        console.warn("[notifications] Could not mark notification as read.", error);
      });
    }
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((current) =>
      current.some((notification) => !notification.read)
        ? current.map((notification) => ({ ...notification, read: true }))
        : current,
    );

    if (isApiEnabled()) {
      void apiFetch("/notifications/read-all", { method: "POST" }).catch(
        (error) => {
          console.warn("[notifications] Could not mark all notifications as read.", error);
        },
      );
    }
  }, []);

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
