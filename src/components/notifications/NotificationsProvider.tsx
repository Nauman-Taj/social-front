"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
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

const LEGACY_UNREAD_CACHE_KEY = "scrollify:unread-count";

function unreadCacheKey(userId: string) {
  return `scrollify:unread-count:${userId}`;
}

function readIdsKey(userId: string) {
  return `scrollify:read-notifications:${userId}`;
}

function readUnreadCache(userId: string): number | null {
  if (typeof window === "undefined") return null;
  window.sessionStorage.removeItem(LEGACY_UNREAD_CACHE_KEY);
  const value = window.sessionStorage.getItem(unreadCacheKey(userId));
  if (value === null) return null;
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count : null;
}

function writeUnreadCache(userId: string, count: number | null) {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(LEGACY_UNREAD_CACHE_KEY);
  const key = unreadCacheKey(userId);
  if (count === null) {
    window.sessionStorage.removeItem(key);
    return;
  }
  window.sessionStorage.setItem(key, String(count));
}

function readStoredReadIds(userId: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const value = window.sessionStorage.getItem(readIdsKey(userId));
    if (!value) return new Set();
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? new Set(parsed.filter((id): id is string => typeof id === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writeStoredReadIds(userId: string, ids: Set<string>) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(readIdsKey(userId), JSON.stringify([...ids]));
}

function applyStoredReads(notifications: AppNotification[], userId: string): AppNotification[] {
  const readIds = readStoredReadIds(userId);
  if (readIds.size === 0) return notifications;
  return notifications.map((notification) =>
    readIds.has(notification.id) ? { ...notification, read: true } : notification,
  );
}

function initialNotificationState(): {
  accountId: string | null;
  notifications: AppNotification[];
  postPreviews: Record<string, PostPreview>;
} {
  if (isApiEnabled()) {
    // Never show mock seed notifications/count in API mode.
    return { accountId: "api-pending", notifications: emptyNotifications, postPreviews: emptyPreviews };
  }

  // Mock/demo mode: restore read state on the client so refresh doesn't flash
  // the seed "4 unread" badge after the user has read everything.
  if (typeof window !== "undefined") {
    const readIds = readStoredReadIds("mock");
    if (readIds.size > 0) {
      const notifications = seedNotifications.map((notification) =>
        readIds.has(notification.id) ? { ...notification, read: true } : notification,
      );
      return { accountId: "mock", notifications, postPreviews: getNotificationPostPreviews(notifications) };
    }
  }

  return { accountId: "mock", notifications: seedNotifications, postPreviews: seedPreviews };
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
  }>(() => initialNotificationState());
  // API mode starts at 0 to avoid flashing mock/stale counts before the real
  // account notifications load (Saqib saw a brief "4" from mock seed data).
  const [cachedUnread, setCachedUnread] = useState<number>(0);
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
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(LEGACY_UNREAD_CACHE_KEY);
    }
    if (!isApiEnabled()) {
      const uid = userId ?? "mock";
      const readIds = readStoredReadIds(uid);
      if (readIds.size === 0) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore read state for mock/demo refreshes
      setNotificationState((current) => {
        if (current.accountId !== "mock") return current;
        const notifications = current.notifications.map((notification) =>
          readIds.has(notification.id) ? { ...notification, read: true } : notification,
        );
        return { ...current, notifications, postPreviews: getNotificationPostPreviews(notifications) };
      });
      return;
    }
    if (isLoading) return;
    if (!userId) {
      setCachedUnread(0);
      return;
    }
    // Restore this account's last known unread count (no mock fallback).
    setCachedUnread(readUnreadCache(userId) ?? 0);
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
        const notifications = applyStoredReads(data.notifications, uid);
        const unread = notifications.filter((notification) => !notification.read).length;
        setNotificationState({
          accountId: uid,
          notifications,
          postPreviews: getNotificationPostPreviews(notifications),
        });
        setCachedUnread(unread);
        writeUnreadCache(uid, unread);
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
    if (target && !target.read) {
      const uid = userId ?? "mock";
      const nextCount = Math.max(0, (cachedUnread ?? 0) - 1);
      setCachedUnread(nextCount);
      writeUnreadCache(uid, nextCount);
      const readIds = readStoredReadIds(uid);
      readIds.add(id);
      writeStoredReadIds(uid, readIds);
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
          writeUnreadCache(userId, previousCount);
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

    const uid = userId ?? "mock";
    setCachedUnread(0);
    writeUnreadCache(uid, 0);
    writeStoredReadIds(uid, new Set(previous.map((notification) => notification.id)));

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
            writeUnreadCache(userId, previousCount);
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
