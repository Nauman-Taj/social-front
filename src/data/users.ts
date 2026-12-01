import type { User } from "@/types/user";

/**
 * Temporary local mock data.
 * Replace with a real API once a backend architecture is approved.
 */
export const currentUser: User = {
  id: "user-current",
  name: "Mariam Qureshi",
  username: "mariam.qureshi",
  bio: "Product designer in Karachi. Sea breeze, chai and too many notebooks.",
  location: "Karachi, Pakistan",
  followers: 1248,
  following: 302,
  posts: 0,
};

export const creators: User[] = [
  {
    id: "user-hira",
    name: "Hira Sattar",
    username: "hirasattar",
    bio: "Harbour mornings, sea breeze and the occasional boat ride.",
    location: "Karachi, Pakistan",
    followers: 15800,
    following: 284,
    posts: 96,
  },
  {
    id: "user-bilal",
    name: "Bilal Ahmed",
    username: "bilal.ahmed",
    bio: "Old city lanes, Mughal arches and film photography.",
    location: "Lahore, Pakistan",
    followers: 21300,
    following: 341,
    posts: 138,
  },
  {
    id: "user-zara",
    name: "Zara Sheikh",
    username: "zarasheikh",
    bio: "Margalla sunsets, clean lines and long walks.",
    location: "Islamabad, Pakistan",
    followers: 11400,
    following: 268,
    posts: 84,
  },
  {
    id: "user-usman",
    name: "Usman Tariq",
    username: "usmantariq",
    bio: "Karakoram trails, apricot orchards and thin air.",
    location: "Hunza, Pakistan",
    followers: 26700,
    following: 195,
    posts: 121,
  },
  {
    id: "user-mahnoor",
    name: "Mahnoor Ali",
    username: "mahnoor.ali",
    bio: "Blue pottery, shrine courtyards and family recipes.",
    location: "Multan, Pakistan",
    followers: 7300,
    following: 412,
    posts: 67,
  },
  {
    id: "user-hamza",
    name: "Hamza Yousaf",
    username: "hamzayousaf",
    bio: "Bazaars, qehwa and stories from the northwest.",
    location: "Peshawar, Pakistan",
    followers: 9100,
    following: 287,
    posts: 88,
  },
  {
    id: "user-sana",
    name: "Sana Baloch",
    username: "sanabaloch",
    bio: "Mountain light and quiet corners of Balochistan.",
    location: "Quetta, Pakistan",
    followers: 5400,
    following: 203,
    posts: 52,
  },
  {
    id: "user-daniyal",
    name: "Daniyal Raza",
    username: "daniyal.raza",
    bio: "Streets, rooftops and the occasional cricket match.",
    location: "Rawalpindi, Pakistan",
    followers: 6800,
    following: 319,
    posts: 74,
  },
];

export const suggestedUsers: User[] = [
  creators[4],
  creators[6],
  creators[7],
];
