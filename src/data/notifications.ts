import type { AppNotification } from "@/types/notification";

/**
 * Temporary local mock data.
 * Replace with an API-backed notifications feed once a backend is approved.
 * Ordered newest first.
 */
export const notifications: AppNotification[] = [
  {
    id: "notification-1",
    type: "like",
    actor: { name: "Hira Sattar", username: "hirasattar" },
    postId: "post-2",
    createdAt: "2026-12-01T22:15:00+05:00",
    read: false,
  },
  {
    id: "notification-2",
    type: "comment",
    actor: { name: "Bilal Ahmed", username: "bilal.ahmed" },
    postId: "post-3",
    message:
      "That courtyard light is something else. You should see it on a winter morning.",
    createdAt: "2026-12-01T21:40:00+05:00",
    read: false,
  },
  {
    id: "notification-3",
    type: "follow",
    actor: { name: "Zara Sheikh", username: "zarasheikh" },
    createdAt: "2026-12-01T20:55:00+05:00",
    read: false,
  },
  {
    id: "notification-4",
    type: "like",
    actor: { name: "Usman Tariq", username: "usmantariq" },
    postId: "post-6",
    createdAt: "2026-12-01T18:10:00+05:00",
    read: false,
  },
  {
    id: "notification-5",
    type: "comment",
    actor: { name: "Mahnoor Ali", username: "mahnoor.ali" },
    postId: "post-4",
    message: "Blue pottery and rose petals — you described Multan perfectly.",
    createdAt: "2026-12-01T12:30:00+05:00",
    read: true,
  },
  {
    id: "notification-6",
    type: "follow",
    actor: { name: "Hamza Yousaf", username: "hamzayousaf" },
    createdAt: "2026-12-01T09:05:00+05:00",
    read: true,
  },
  {
    id: "notification-7",
    type: "like",
    actor: { name: "Sana Baloch", username: "sanabaloch" },
    postId: "post-8",
    createdAt: "2026-11-30T20:15:00+05:00",
    read: true,
  },
  {
    id: "notification-8",
    type: "comment",
    actor: { name: "Daniyal Raza", username: "daniyal.raza" },
    postId: "post-9",
    message: "Next time there's a match at the fort, you're coming with us.",
    createdAt: "2026-11-30T16:45:00+05:00",
    read: true,
  },
  {
    id: "notification-9",
    type: "follow",
    actor: { name: "Hira Sattar", username: "hirasattar" },
    createdAt: "2026-11-29T10:20:00+05:00",
    read: true,
  },
];
