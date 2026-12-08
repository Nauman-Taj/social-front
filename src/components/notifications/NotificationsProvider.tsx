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
const emptyNotifications: AppNotification[] = [];
const emptyPreviews: Record<string, PostPreview> = {};

/**
 * Notification store shared by the navigation badge and notifications page.
 * Loads account notifications from the API when configured, otherwise uses
 * the local demo list. Read actions are optimistic and reconciled on failure.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const userId = user?.id;
  const [notificationState, setNotificationState] = useState<{
    accountId: string | null;
    notifications: AppNotification[];
    postPreviews: Record<string, PostPreview>;
  }>({
    accountId: isApiEnabled() ? null : "mock",
    notifications: seedNotifications,
    postPreviews: seedPreviews,
  });
  const accountId = isApiEnabled() ? userId ?? null : "mock";
  const notifications =
    notificationState.accountId === accountId
      ? notificationState.notifications
      : emptyNotifications;
  const postPreviews =
    notificationState.accountId === accountId
      ? notificationState.postPreviews
      : emptyPreviews;

  useEffect(() => {
    if (!isApiEnabled()) return;
    if (!userId) return;

    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiFetch<NotificationsResponse>("/notifications", {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setNotificationState({
          accountId: userId ?? null,
          notifications: data.notifications,
          postPreviews: getNotificationPostPreviews(data.notifications),
        });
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
  }, [userId]);

  const markRead = useCallback((id: string) => {
    const previous = notifications;
    setNotificationState((current) => current.accountId !== accountId
      ? current
      : {
          ...current,
          notifications: current.notifications.map((notification) =>
            notification.id === id && !notification.read
              ? { ...notification, read: true }
              : notification,
          ),
        });

    if (isApiEnabled() && user) {
      void apiFetch(`/notifications/${encodeURIComponent(id)}/read`, {
        method: "POST",
      }).catch((error) => {
        setNotificationState((current) =>
          current.accountId === accountId
            ? { ...current, notifications: previous }
            : current,
        );
        console.warn("[notifications] Could not mark notification as read.", error);
      });
    }
  }, [accountId, notifications, user]);

  const markAllRead = useCallback(() => {
    const previous = notifications;
    setNotificationState((current) => current.accountId !== accountId
      ? current
      : {
          ...current,
          notifications: current.notifications.some((notification) => !notification.read)
            ? current.notifications.map((notification) => ({ ...notification, read: true }))
            : current.notifications,
        });

    if (isApiEnabled() && user) {
      void apiFetch("/notifications/read-all", { method: "POST" }).catch(
        (error) => {
          setNotificationState((current) =>
            current.accountId === accountId
              ? { ...current, notifications: previous }
              : current,
          );
          console.warn("[notifications] Could not mark all notifications as read.", error);
        },
      );
    }
  }, [accountId, notifications, user]);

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
