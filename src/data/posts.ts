import { creators } from "@/data/users";
import type { Post, PostAuthor } from "@/types/post";
import type { User } from "@/types/user";

function authorOf(user: User): PostAuthor {
  return { id: user.id, name: user.name, username: user.username };
}

const [hira, bilal, zara, usman, mahnoor, hamza] = creators;

/**
 * Temporary local mock data.
 * Replace with an API-backed feed once the backend is approved.
 *
 * Video clips are six-second, silent motion clips generated locally from the
 * credited stills; they are demo media, not original footage.
 */
export const posts: Post[] = [
  {
    id: "post-1",
    author: authorOf(hira),
    caption:
      "Kemari at first light. The boats are already out and the city hasn't started arguing yet. #Karachi #Kemari",
    video: {
      src: "/videos/karachi-harbour.mp4",
      poster: "/images/posts/karachi-harbour-poster.jpg",
      alt: "A slow pan across blue fishing boats moored in Karachi's Kemari boat basin, with the port clock tower behind them",
      width: 1280,
      height: 720,
      credit: "Still: Faisal.Saeed · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/14529144@N00/1646468153",
    },
    location: "Kemari, Karachi",
    createdAt: "2026-11-30T07:40:00+05:00",
    likes: 892,
    liked: false,
    shares: 24,
    comments: [
      {
        id: "comment-1-1",
        authorName: "Sana Baloch",
        authorUsername: "sanabaloch",
        text: "The blue of those boats is unreal.",
        createdAt: "2026-11-30T08:02:00+05:00",
      },
      {
        id: "comment-1-2",
        authorName: "Daniyal Raza",
        authorUsername: "daniyal.raza",
        text: "Best time of day in Karachi, easily.",
        createdAt: "2026-11-30T08:26:00+05:00",
      },
    ],
  },
  {
    id: "post-2",
    author: authorOf(usman),
    caption:
      "A slow pan across the valley from Duikar. Six seconds of the Karakoram doing what it does. #Hunza #Karakoram",
    video: {
      src: "/videos/hunza-valley.mp4",
      poster: "/images/posts/hunza-valley-poster.jpg",
      alt: "A slow pan across the Hunza valley, with the river winding through green terraces below snow-covered peaks",
      width: 1280,
      height: 720,
      credit: "Still: water.alternatives · CC0",
      creditUrl: "https://www.flickr.com/photos/143925215@N04/50534256072",
    },
    location: "Duikar, Hunza",
    createdAt: "2026-11-30T06:55:00+05:00",
    likes: 2140,
    liked: false,
    shares: 38,
    comments: [
      {
        id: "comment-2-1",
        authorName: "Ayesha Siddiqui",
        authorUsername: "ayesha.siddiqui",
        text: "The Duikar viewpoint is worth the climb every single time.",
        createdAt: "2026-11-30T07:20:00+05:00",
      },
    ],
  },
  {
    id: "post-3",
    author: authorOf(bilal),
    caption:
      "Badshahi Mosque after Maghrib. The courtyard was almost empty, which never happens on a Sunday. #Lahore #BadshahiMosque",
    image: {
      src: "/images/posts/lahore-mosque.jpg",
      alt: "Badshahi Mosque in Lahore lit at dusk, its domes glowing above the marble courtyard",
      width: 1023,
      height: 681,
      credit: "Photo: W Mustafeez · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/21663856@N08/5320178108",
    },
    location: "Lahore, Pakistan",
    createdAt: "2026-11-29T19:10:00+05:00",
    likes: 3421,
    liked: false,
    shares: 63,
    comments: [
      {
        id: "comment-3-1",
        authorName: "Omar Farooq",
        authorUsername: "omar.farooq",
        text: "Quiet Badshahi is a different kind of beautiful.",
        createdAt: "2026-11-29T19:40:00+05:00",
      },
      {
        id: "comment-3-2",
        authorName: "Fatima Noor",
        authorUsername: "fatima.noor",
        text: "I was there last week and it was packed. Lucky you.",
        createdAt: "2026-11-29T20:05:00+05:00",
      },
    ],
  },
  {
    id: "post-4",
    author: authorOf(zara),
    caption:
      "Faisal Mosque just after the rain. The marble goes almost silver. #Islamabad #FaisalMosque",
    image: {
      src: "/images/posts/faisal-mosque.jpg",
      alt: "Shah Faisal Mosque in Islamabad with its four tall minarets and the Margalla hills behind it",
      width: 1024,
      height: 768,
      credit: "Photo: Asim Bijarani · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/8624431@N08/2688150761",
    },
    location: "Islamabad, Pakistan",
    createdAt: "2026-11-29T16:25:00+05:00",
    likes: 1730,
    liked: false,
    shares: 31,
    comments: [
      {
        id: "comment-4-1",
        authorName: "Bilal Ahmed",
        authorUsername: "bilal.ahmed",
        text: "That silver light only lasts about ten minutes.",
        createdAt: "2026-11-29T16:55:00+05:00",
      },
    ],
  },
  {
    id: "post-5",
    author: authorOf(mahnoor),
    caption:
      "Spent the morning at the shrine of Shah Rukn-e-Alam. Blue tiles, cool marble and the smell of rose petals. Multan does quiet grandeur better than anyone. #Multan #BluePottery",
    location: "Multan, Pakistan",
    createdAt: "2026-11-29T11:05:00+05:00",
    likes: 486,
    liked: false,
    shares: 11,
    comments: [
      {
        id: "comment-5-1",
        authorName: "Sana Baloch",
        authorUsername: "sanabaloch",
        text: "The blue pottery in the old bazaar is worth the detour.",
        createdAt: "2026-11-29T11:40:00+05:00",
      },
    ],
  },
  {
    id: "post-6",
    author: authorOf(zara),
    caption:
      "Pakistan Monument at night, with half of Islamabad out for a walk. #Islamabad #PakistanMonument",
    image: {
      src: "/images/posts/islamabad-monument.jpg",
      alt: "Pakistan Monument in Islamabad glowing at night, reflected in the pool below",
      width: 1024,
      height: 755,
      credit: "Photo: Jibran Bin Dawood · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/76227110@N06/15586379842",
    },
    location: "Islamabad, Pakistan",
    createdAt: "2026-11-28T20:15:00+05:00",
    likes: 2604,
    liked: false,
    shares: 47,
    comments: [
      {
        id: "comment-6-1",
        authorName: "Usman Tariq",
        authorUsername: "usmantariq",
        text: "The reflection makes it look twice as big.",
        createdAt: "2026-11-28T21:00:00+05:00",
      },
    ],
  },
  {
    id: "post-7",
    author: authorOf(bilal),
    caption:
      "Six seconds at the Shalimar Gardens. Sound off is fine — it is mostly wind and pigeons anyway. #Lahore #ShalimarGardens",
    video: {
      src: "/videos/shalimar-pool.mp4",
      poster: "/images/posts/shalimar-pool-poster.jpg",
      alt: "A slow pan across the still pool and white pavilions of the Shalimar Gardens in Lahore",
      width: 1280,
      height: 720,
      credit: "Still: *_* · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/22539273@N00/15621460331",
    },
    location: "Shalimar Gardens, Lahore",
    createdAt: "2026-11-28T17:30:00+05:00",
    likes: 1206,
    liked: false,
    shares: 19,
    comments: [
      {
        id: "comment-7-1",
        authorName: "Hira Sattar",
        authorUsername: "hirasattar",
        text: "I could watch that pool all afternoon.",
        createdAt: "2026-11-28T18:10:00+05:00",
      },
    ],
  },
  {
    id: "post-8",
    author: authorOf(hamza),
    caption:
      "The Palace of Mirrors. Every inch of this ceiling is doing something. #LahoreFort #Lahore",
    image: {
      src: "/images/posts/lahore-fort.jpg",
      alt: "Sunlight falling across the mirrored tilework of the Palace of Mirrors inside Lahore Fort",
      width: 1024,
      height: 683,
      credit: "Photo: Shamraze/Nuhaize · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/131680617@N07/32992852775",
    },
    location: "Lahore Fort, Lahore",
    createdAt: "2026-11-27T15:45:00+05:00",
    likes: 1590,
    liked: false,
    shares: 28,
    comments: [
      {
        id: "comment-8-1",
        authorName: "Zara Sheikh",
        authorUsername: "zarasheikh",
        text: "Need to see this in person.",
        createdAt: "2026-11-27T16:20:00+05:00",
      },
    ],
  },
  {
    id: "post-9",
    author: authorOf(mahnoor),
    caption:
      "A weekend in Lahore, mostly spent looking up at arches. #Lahore #ShalimarGardens",
    image: {
      src: "/images/posts/shalimar-arches.jpg",
      alt: "Warm evening light falling through a row of Mughal arches at the Shalimar Gardens in Lahore",
      width: 1024,
      height: 768,
      credit: "Photo: *_* · CC BY 2.0",
      creditUrl: "https://www.flickr.com/photos/22539273@N00/15437337709",
    },
    location: "Shalimar Gardens, Lahore",
    createdAt: "2026-11-26T18:05:00+05:00",
    likes: 985,
    liked: false,
    shares: 14,
    comments: [
      {
        id: "comment-9-1",
        authorName: "Ayesha Siddiqui",
        authorUsername: "ayesha.siddiqui",
        text: "Arches and light — my favourite combination.",
        createdAt: "2026-11-26T18:40:00+05:00",
      },
    ],
  },
  {
    id: "post-10",
    author: authorOf(hamza),
    caption:
      "Qissa Khwani Bazaar at closing time. Qehwa, kebabs and three separate arguments about cricket. #Peshawar #QissaKhwani",
    location: "Peshawar, Pakistan",
    createdAt: "2026-11-25T21:20:00+05:00",
    likes: 738,
    liked: false,
    shares: 16,
    comments: [
      {
        id: "comment-10-1",
        authorName: "Bilal Ahmed",
        authorUsername: "bilal.ahmed",
        text: "The cricket arguments are the real attraction.",
        createdAt: "2026-11-25T21:55:00+05:00",
      },
    ],
  },
];
