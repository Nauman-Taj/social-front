import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types/notification";

interface NotificationItemProps {
  notification: AppNotification;
  preview?: { src: string };
  onRead: (id: string) => void;
}

const typeMeta: Record<
  NotificationType,
  { icon: LucideIcon; action: string; badgeClassName: string }
> = {
  like: {
    icon: Heart,
    action: "liked your comment",
    badgeClassName: "bg-like",
  },
  comment: {
    icon: MessageCircle,
    action: "replied to your comment",
    badgeClassName: "bg-primary",
  },
  follow: {
    icon: UserPlus,
    action: "started following you",
    badgeClassName: "bg-primary",
  },
};

export function NotificationItem({
  notification,
  preview,
  onRead,
}: NotificationItemProps) {
  const meta = typeMeta[notification.type];
  const Icon = meta.icon;
  const href =
    notification.type === "follow"
      ? `/u/${notification.actor.username}`
      : notification.postId
        ? `/post/${notification.postId}`
        : `/u/${notification.actor.username}`;

  return (
    <li className={cn(!notification.read && "bg-soft-teal/40")}>
      <Link
        href={href}
        onClick={() => onRead(notification.id)}
        className={cn(
          "group flex items-start gap-3 px-4 py-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 sm:px-5",
          notification.read ? "hover:bg-app/70" : "hover:bg-soft-teal/70",
        )}
      >
        <span className="relative shrink-0" aria-hidden="true">
          <Avatar name={notification.actor.name} size="md" />
          <span
            className={cn(
              "absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full text-white ring-2 ring-card",
              meta.badgeClassName,
            )}
          >
            <Icon className="size-3" />
          </span>
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm leading-5 text-ink">
            <span className="font-semibold transition-colors group-hover:text-primary-hover">
              {notification.actor.name}
            </span>{" "}
            {meta.action}
          </p>

          {notification.message ? (
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">
              “{notification.message}”
            </p>
          ) : null}

          <div className="mt-1 flex items-center gap-2">
            <RelativeTime
              isoDate={notification.createdAt}
              className="text-xs text-muted"
            />
            {notification.read ? null : (
              <>
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span className="sr-only">Unread</span>
              </>
            )}
          </div>
        </div>

        {preview ? (
          <Image
            src={preview.src}
            alt=""
            width={56}
            height={56}
            sizes="56px"
            aria-hidden="true"
            className="size-14 shrink-0 rounded-xl bg-app object-cover"
          />
        ) : null}
      </Link>
    </li>
  );
}
