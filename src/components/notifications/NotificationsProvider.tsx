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

function unreadCacheKey(userId: string) {
  return `scrollify:unread-count:${userId}`;
}

function readUnreadCache(userId: string): number | null {
  if (typeof window === "undefined") return null;
  const value = window.sessionStorage.getItem(unreadCacheKey(userId));
  if (value === null) return null;
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count : null;
}

function writeUnreadCache(userId: string, count: number | null) {
  if (typeof window === "undefined") return;
  const key = unreadCacheKey(userId);
  if (count === null) {
    window.sessionStorage.removeItem(key);
    return;
  }
  window.sessionStorage.setItem(key, String(count));
}

/**
 * Notification store shared by the navigation badge and notifications page.
 * Loads account notifications from the API when configured, otherwise uses
 * the local demo list. Read actions are optimistic and reconciled on failure.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useSession();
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
  const [cachedUnread, setCachedUnread] = useState<number | null>(() => readUnreadCache());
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
    if (isLoading) return;
    if (!userId) {
      // Clear stale badge cache when the signed-in session is gone.
      writeUnreadCache(null);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync badge cache with signed-out session state
      setCachedUnread(null);
      return;
    }
    // Keep the cached badge until the fresh notifications response arrives.
    setCachedUnread((current) => current ?? readUnreadCache());
  }, [isLoading, userId]);

  useEffect(() => {
    if (!isApiEnabled() || !userId) return;
    const uid = userId;

    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiFetch<NotificationsResponse>("/notifications", {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setNotificationState({
          accountId: uid,
          notifications: data.notifications,
          postPreviews: getNotificationPostPreviews(data.notifications),
        });
        setCachedUnread(data.unread);
        writeUnreadCache(data.unread);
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

    const target = previous.find((notification) => notification.id === id);
    if (userId && target && !target.read) {
      const nextCount = Math.max(0, (cachedUnread ?? 0) - 1);
      setCachedUnread(nextCount);
      writeUnreadCache(nextCount);
    }

    if (isApiEnabled() && user) {
      void apiFetch(`/notifications/${encodeURIComponent(id)}/read`, {
        method: "POST",
      }).catch((error) => {
        setNotificationState((current) =>
          current.accountId === accountId
            ? { ...current, notifications: previous }
            : current,
        );
        if (userId) {
          const previousCount = previous.filter((notification) => !notification.read).length;
          setCachedUnread(previousCount);
          writeUnreadCache(previousCount);
        }
        console.warn("[notifications] Could not mark notification as read.", error);
      });
    }
  }, [accountId, cachedUnread, notifications, user, userId]);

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

    if (userId) {
      setCachedUnread(0);
      writeUnreadCache(0);
    }

    if (isApiEnabled() && user) {
      void apiFetch("/notifications/read-all", { method: "POST" }).catch(
        (error) => {
          setNotificationState((current) =>
            current.accountId === accountId
              ? { ...current, notifications: previous }
              : current,
          );
          if (userId) {
            const previousCount = previous.filter((notification) => !notification.read).length;
            setCachedUnread(previousCount);
            writeUnreadCache(previousCount);
          }
          console.warn("[notifications] Could not mark all notifications as read.", error);
        },
      );
    }
  }, [accountId, notifications, user, userId]);

  const actualUnreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;
  const unreadCount =
    notificationState.accountId === accountId ? actualUnreadCount : (cachedUnread ?? 0);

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
