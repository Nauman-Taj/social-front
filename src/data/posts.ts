import { creators } from "@/data/users";
import type { Post, PostAuthor } from "@/types/post";
import type { User } from "@/types/user";

function authorOf(user: User): PostAuthor {
  return { id: user.id, name: user.name, username: user.username };
}

const [
  hira,
  bilal,
  zara,
  usman,
  mahnoor,
  hamza,
  sana,
  daniyal,
  ayesha,
  omar,
  fatima,
  nadeem,
  taimoor,
  rizwan,
  arham,
  mehdi,
  salman,
  anum,
  faraz,
] = creators;

/**
 * Temporary local mock data.
 * Replace with an API-backed feed once the backend is approved.
 *
 * Video clips are six-second, silent motion clips generated locally from
 * unique credited stills; they are demo media, not original footage.
 */
const demoPosts: Post[] = [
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
    },
    location: "Kemari, Karachi",
    createdAt: "2026-11-29T19:10:00+05:00",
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
    },
    location: "Duikar, Hunza",
    createdAt: "2026-11-29T16:25:00+05:00",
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
    },
    location: "Lahore, Pakistan",
    createdAt: "2026-11-30T07:40:00+05:00",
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
    },
    location: "Islamabad, Pakistan",
    createdAt: "2026-11-30T06:55:00+05:00",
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
  {
    id: "post-11",
    author: authorOf(omar),
    caption:
      "The city looks almost calm from the beach. Then you turn around and the traffic reminds you where you are. Spent the afternoon measuring sightlines for the studio, mostly by walking backwards into people. #Karachi #Clifton",
    image: {
      src: "/images/posts/karachi-skyline.jpg",
      alt: "Karachi's skyline seen across the sand at Clifton Beach, with the Dolmen City towers rising in the distance",
      width: 1280,
      height: 964,
    },
    location: "Clifton, Karachi",
    createdAt: "2026-11-29T14:30:00+05:00",
    likes: 1842,
    liked: false,
    shares: 27,
    comments: [
      {
        id: "comment-11-1",
        authorName: "Hira Sattar",
        authorUsername: "hirasattar",
        text: "That sand looks deceptively cool from up here.",
        createdAt: "2026-11-29T14:55:00+05:00",
      },
      {
        id: "comment-11-2",
        authorName: "Arham Qureshi",
        authorUsername: "arham.qureshi",
        text: "Studio work can wait. This is research.",
        createdAt: "2026-11-29T15:20:00+05:00",
      },
    ],
  },
  {
    id: "post-12",
    author: authorOf(ayesha),
    caption:
      "Winter chai, properly: loose leaves, a bruised cardamom pod, whole milk and just enough sugar to be rude about it. The trick is taking it off the heat before it boils over. #Chai #Lahore",
    image: {
      src: "/images/posts/chai-lahore.jpg",
      alt: "A white teapot and a cup of masala chai on a dark table, with a glass of orange juice behind them",
      width: 1024,
      height: 683,
    },
    location: "Lahore, Pakistan",
    createdAt: "2026-11-29T12:30:00+05:00",
    likes: 964,
    liked: false,
    shares: 42,
    comments: [
      {
        id: "comment-12-1",
        authorName: "Mahnoor Ali",
        authorUsername: "mahnoor.ali",
        text: "Saving this for the next cold morning.",
        createdAt: "2026-11-29T13:05:00+05:00",
      },
      {
        id: "comment-12-2",
        authorName: "Fatima Noor",
        authorUsername: "fatima.noor",
        text: "The 'rude about it' amount is the correct amount.",
        createdAt: "2026-11-29T13:40:00+05:00",
      },
    ],
  },
  {
    id: "post-13",
    author: authorOf(nadeem),
    caption:
      "A morning of pattern hunting. Every repeat sits a little differently once the light moves across the cloth. Taking these back to the studio for the next set of blocks. #BlockPrint #Ajrak #Hyderabad",
    image: {
      src: "/images/posts/ajrak-hyderabad.jpg",
      alt: "Red, blue and cream ajrak cloth covered in repeating block-printed floral and geometric patterns",
      width: 1024,
      height: 768,
    },
    location: "Hyderabad, Pakistan",
    createdAt: "2026-11-29T09:20:00+05:00",
    likes: 1320,
    liked: false,
    shares: 18,
    comments: [
      {
        id: "comment-13-1",
        authorName: "Mehdi Raza",
        authorUsername: "mehdi.raza",
        text: "Those repeats are doing exactly what they should.",
        createdAt: "2026-11-29T10:05:00+05:00",
      },
      {
        id: "comment-13-2",
        authorName: "Mahnoor Ali",
        authorUsername: "mahnoor.ali",
        text: "The indigo in that cloth is unfair.",
        createdAt: "2026-11-29T10:40:00+05:00",
      },
    ],
  },
  {
    id: "post-14",
    author: authorOf(taimoor),
    caption:
      "The valley before the jeeps start. Six seconds of terraces, poplars and that one peak I never get tired of. Six seasons of guiding and this view still makes me late for breakfast. #Hunza #Karakoram",
    video: {
      src: "/videos/hunza-altit.mp4",
      poster: "/images/posts/hunza-altit-poster.jpg",
      alt: "A slow push into the autumn terraces and snow-capped peaks of the Hunza valley",
      width: 1280,
      height: 720,
    },
    location: "Altit, Hunza",
    createdAt: "2026-11-29T08:10:00+05:00",
    likes: 3180,
    liked: false,
    shares: 56,
    comments: [
      {
        id: "comment-14-1",
        authorName: "Usman Tariq",
        authorUsername: "usmantariq",
        text: "You're making me miss the north.",
        createdAt: "2026-11-29T08:45:00+05:00",
      },
      {
        id: "comment-14-2",
        authorName: "Anum Shah",
        authorUsername: "anum.shah",
        text: "That light at this hour is everything.",
        createdAt: "2026-11-29T09:10:00+05:00",
      },
    ],
  },
  {
    id: "post-15",
    author: authorOf(fatima),
    caption:
      "Read a poem on the bus home and missed my stop. Worth it. If you need a short collection for a slow evening, start with the one about rain and don't rush it. #Books #Islamabad",
    image: {
      src: "/images/posts/books-islamabad.jpg",
      alt: "Floor-to-ceiling wooden shelves filled with books in a quiet library",
      width: 1024,
      height: 683,
    },
    location: "Islamabad, Pakistan",
    createdAt: "2026-11-28T21:40:00+05:00",
    likes: 612,
    liked: false,
    shares: 12,
    comments: [
      {
        id: "comment-15-1",
        authorName: "Ayesha Siddiqui",
        authorUsername: "ayesha.siddiqui",
        text: "Which collection? I need a slow-evening book.",
        createdAt: "2026-11-28T22:10:00+05:00",
      },
      {
        id: "comment-15-2",
        authorName: "Sana Baloch",
        authorUsername: "sanabaloch",
        text: "Missing the stop is the sign of a good poem.",
        createdAt: "2026-11-28T22:35:00+05:00",
      },
    ],
  },
  {
    id: "post-16",
    author: authorOf(mehdi),
    caption:
      "Spent an hour trying to copy a geometry from the Lahore Fort ceiling into my notebook. The ink kept pooling in the same corners. Some patterns refuse to be rushed. #Calligraphy #LahoreFort",
    image: {
      src: "/images/posts/calligraphy-quill.jpg",
      alt: "A white feather quill resting beside a glass bottle of black ink on handwritten paper",
      width: 1024,
      height: 780,
    },
    location: "Islamabad, Pakistan",
    createdAt: "2026-11-28T19:05:00+05:00",
    likes: 1460,
    liked: false,
    shares: 23,
    comments: [
      {
        id: "comment-16-1",
        authorName: "Nadeem Hussain",
        authorUsername: "nadeem.hussain",
        text: "The geometry always wins.",
        createdAt: "2026-11-28T19:40:00+05:00",
      },
      {
        id: "comment-16-2",
        authorName: "Bilal Ahmed",
        authorUsername: "bilal.ahmed",
        text: "That ceiling is a whole afternoon.",
        createdAt: "2026-11-28T20:10:00+05:00",
      },
    ],
  },
  {
    id: "post-17",
    author: authorOf(salman),
    caption:
      "Side B of the new EP is basically this: one guitar, one room and no hurry. Recorded the quietest ten minutes I could find, then kept the room tone. #Lahore #NewMusic",
    video: {
      src: "/videos/guitar-lahore.mp4",
      poster: "/images/posts/guitar-lahore-poster.jpg",
      alt: "A slow push across the strings, soundhole and fretboard of an acoustic guitar",
      width: 1280,
      height: 720,
    },
    location: "Lahore, Pakistan",
    createdAt: "2026-11-28T16:20:00+05:00",
    likes: 1180,
    liked: false,
    shares: 31,
    comments: [
      {
        id: "comment-17-1",
        authorName: "Zara Sheikh",
        authorUsername: "zarasheikh",
        text: "Put the water on the track.",
        createdAt: "2026-11-28T17:05:00+05:00",
      },
      {
        id: "comment-17-2",
        authorName: "Hamza Yousaf",
        authorUsername: "hamzayousaf",
        text: "I'd listen to that.",
        createdAt: "2026-11-28T17:30:00+05:00",
      },
    ],
  },
  {
    id: "post-18",
    author: authorOf(sana),
    caption:
      "A quick stop at home before heading back west. The mountains were doing that thing where they look closer than they are. Took the long way out of town just to keep them in the mirror. #Quetta #Balochistan",
    image: {
      src: "/images/posts/quetta-mountains.jpg",
      alt: "The rugged brown mountains around Quetta under a wide, cloud-streaked sky",
      width: 1280,
      height: 960,
    },
    location: "Quetta, Pakistan",
    createdAt: "2026-11-28T10:30:00+05:00",
    likes: 886,
    liked: false,
    shares: 9,
    comments: [
      {
        id: "comment-18-1",
        authorName: "Zara Sheikh",
        authorUsername: "zarasheikh",
        text: "The glare is real.",
        createdAt: "2026-11-28T11:00:00+05:00",
      },
      {
        id: "comment-18-2",
        authorName: "Fatima Noor",
        authorUsername: "fatima.noor",
        text: "Next time stop for longer.",
        createdAt: "2026-11-28T11:30:00+05:00",
      },
    ],
  },
  {
    id: "post-19",
    author: authorOf(anum),
    caption:
      "The long road north, one switchback at a time. Stopped every twenty minutes because the light kept changing its mind. Shangrila in autumn is almost too much. #Skardu #GilgitBaltistan",
    image: {
      src: "/images/posts/skardu-lake.jpg",
      alt: "Lower Kachura Lake near Skardu in autumn, with golden poplars, a small lakeside village and snow-capped mountains",
      width: 1280,
      height: 853,
    },
    location: "Skardu, Pakistan",
    createdAt: "2026-11-27T19:10:00+05:00",
    likes: 2410,
    liked: false,
    shares: 44,
    comments: [
      {
        id: "comment-19-1",
        authorName: "Taimoor Khan",
        authorUsername: "taimoor.khan",
        text: "The road always wins.",
        createdAt: "2026-11-27T19:45:00+05:00",
      },
      {
        id: "comment-19-2",
        authorName: "Usman Tariq",
        authorUsername: "usmantariq",
        text: "That last bend before the valley is the best one.",
        createdAt: "2026-11-27T20:15:00+05:00",
      },
    ],
  },
  {
    id: "post-20",
    author: authorOf(rizwan),
    caption:
      "Faisalabad food tour, unscientific edition: two samosas, one plate of chana chaat, three cups of chai and a very serious argument about which corner shop fries the best pakora. #Faisalabad #StreetFood",
    image: {
      src: "/images/posts/samosa-faisalabad.jpg",
      alt: "A tray piled high with golden-brown samosas",
      width: 1024,
      height: 1024,
    },
    location: "Faisalabad, Pakistan",
    createdAt: "2026-11-27T12:40:00+05:00",
    likes: 745,
    liked: false,
    shares: 17,
    comments: [
      {
        id: "comment-20-1",
        authorName: "Ayesha Siddiqui",
        authorUsername: "ayesha.siddiqui",
        text: "I need the corner shop name.",
        createdAt: "2026-11-27T13:20:00+05:00",
      },
      {
        id: "comment-20-2",
        authorName: "Hamza Yousaf",
        authorUsername: "hamzayousaf",
        text: "The argument is the main course.",
        createdAt: "2026-11-27T13:55:00+05:00",
      },
    ],
  },
  {
    id: "post-21",
    author: authorOf(daniyal),
    caption:
      "Tape-ball cricket on the rooftop, winter sun on our backs and a disputed run-out that will be discussed for years. Rawalpindi somewhere behind us. #Cricket #Rawalpindi",
    location: "Rawalpindi, Pakistan",
    createdAt: "2026-11-27T09:15:00+05:00",
    likes: 532,
    liked: false,
    shares: 8,
    comments: [
      {
        id: "comment-21-1",
        authorName: "Arham Qureshi",
        authorUsername: "arham.qureshi",
        text: "The disputed run-out is the whole point.",
        createdAt: "2026-11-27T10:00:00+05:00",
      },
      {
        id: "comment-21-2",
        authorName: "Faraz Iqbal",
        authorUsername: "faraz.iqbal",
        text: "Every rooftop has one.",
        createdAt: "2026-11-27T10:30:00+05:00",
      },
    ],
  },
  {
    id: "post-22",
    author: authorOf(arham),
    caption:
      "Test cricket is not slow. It is just honest about how long a good idea takes. Caught the last session at University Oval while covering the Pakistan tour, then wrote it up for the newsletter. #Cricket",
    image: {
      src: "/images/posts/cricket-karachi.jpg",
      alt: "Cricketers in white playing a Test match at University Oval in Dunedin",
      width: 1280,
      height: 736,
    },
    location: "Dunedin, New Zealand",
    createdAt: "2026-11-26T20:30:00+05:00",
    likes: 918,
    liked: false,
    shares: 21,
    comments: [
      {
        id: "comment-22-1",
        authorName: "Daniyal Raza",
        authorUsername: "daniyal.raza",
        text: "The last session was the whole match.",
        createdAt: "2026-11-26T21:05:00+05:00",
      },
      {
        id: "comment-22-2",
        authorName: "Hira Sattar",
        authorUsername: "hirasattar",
        text: "A rare cricket take I can follow.",
        createdAt: "2026-11-26T21:30:00+05:00",
      },
    ],
  },
  {
    id: "post-23",
    author: authorOf(faraz),
    caption:
      "Gwadar at six in the morning: diesel, salt, and a gull that has decided my roof is its roof. The boats come back heavier than they left. #Gwadar #Balochistan",
    image: {
      src: "/images/posts/gwadar-basin.jpg",
      alt: "Fishing boats pulled up on the water below the dramatic rock cliffs of Gwadar's fishing basin",
      width: 1280,
      height: 1280,
    },
    location: "Gwadar, Pakistan",
    createdAt: "2026-11-26T08:45:00+05:00",
    likes: 486,
    liked: false,
    shares: 6,
    comments: [
      {
        id: "comment-23-1",
        authorName: "Sana Baloch",
        authorUsername: "sanabaloch",
        text: "The gull is the true owner.",
        createdAt: "2026-11-26T09:10:00+05:00",
      },
      {
        id: "comment-23-2",
        authorName: "Omar Farooq",
        authorUsername: "omar.farooq",
        text: "That harbour light is something else.",
        createdAt: "2026-11-26T09:40:00+05:00",
      },
    ],
  },
];

/**
 * Newest first. Sorting keeps newly added demo accounts interleaved with the
 * original feed instead of appending them at the end.
 */
export const posts: Post[] = [...demoPosts].sort(
  (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
);
