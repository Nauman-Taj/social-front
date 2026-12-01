import type { Story } from "@/types/story";

/**
 * Temporary local mock data.
 * Stories use the same credited media as the feed until dedicated
 * story media is available.
 */
export const stories: Story[] = [
  {
    id: "story-1",
    name: "Hira Sattar",
    username: "hirasattar",
    image: "/images/posts/karachi-harbour-poster.jpg",
    alt: "Boats in Karachi harbour",
    createdAt: "2026-11-30T08:10:00+05:00",
  },
  {
    id: "story-2",
    name: "Usman Tariq",
    username: "usmantariq",
    image: "/images/posts/hunza-valley-poster.jpg",
    alt: "The Hunza valley from above",
    createdAt: "2026-11-30T08:55:00+05:00",
  },
  {
    id: "story-3",
    name: "Bilal Ahmed",
    username: "bilal.ahmed",
    image: "/images/posts/lahore-mosque.jpg",
    alt: "Badshahi Mosque at dusk",
    createdAt: "2026-11-30T09:40:00+05:00",
  },
  {
    id: "story-4",
    name: "Zara Sheikh",
    username: "zarasheikh",
    image: "/images/posts/islamabad-monument.jpg",
    alt: "Pakistan Monument lit at night",
    createdAt: "2026-11-30T10:25:00+05:00",
  },
  {
    id: "story-5",
    name: "Mahnoor Ali",
    username: "mahnoor.ali",
    image: "/images/posts/shalimar-arches.jpg",
    alt: "Arches at the Shalimar Gardens",
    createdAt: "2026-11-30T11:50:00+05:00",
  },
  {
    id: "story-6",
    name: "Hamza Yousaf",
    username: "hamzayousaf",
    image: "/images/posts/lahore-fort.jpg",
    alt: "The mirrored hall inside Lahore Fort",
    createdAt: "2026-11-30T13:05:00+05:00",
  },
  {
    id: "story-7",
    name: "Sana Baloch",
    username: "sanabaloch",
    image: "/images/posts/faisal-mosque.jpg",
    alt: "Shah Faisal Mosque in Islamabad",
    createdAt: "2026-11-30T14:20:00+05:00",
  },
];
