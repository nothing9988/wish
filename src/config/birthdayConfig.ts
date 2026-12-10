import type { StackPhotoItem } from "../components/ui/StackedMemoryDeck";
import type { StickerMood } from "../components/ui/TornStickerLayer";
import type { TextSegment } from "../components/ui/WrittenText";

export type SlideMood = "opening" | "morning" | "golden" | "sunset" | "evening";

export interface BirthdaySlide {
  id: string;
  variant?: "greeting" | "story" | "chapter" | "wish" | "memory";
  density?: "spacious" | "balanced" | "compact";
  stickyWish?: boolean;
  wishPrefixLead?: string;
  eyebrow?: string;
  title?: string;
  segments?: TextSegment[];
  message?: string;
  showFlourish?: boolean;
  sticker?: StickerMood;
  heartsBg?: boolean;
  image?: string;
  video?: string;
  poster?: string;
  silentVideo?: boolean;
  aspectRatio?: number;
  caption?: string;
  stack?: StackPhotoItem[];
  mood: SlideMood;
  confettiBurst?: boolean;
  isFinale?: boolean;
}

export interface BirthdayConfig {
  friendName: string;
  showHeart: boolean;
  pageTitle: string;
  opening: {
    eyebrow: string;
    greetingPrefix: string;
    scrollCueText: string;
  };
  slides: BirthdaySlide[];
}

/**
 * ============================================================================
 *  YASHI'S BIRTHDAY STORY, WISHES & CHRONOLOGICAL MEMORIES (PHOTOS + VIDEOS)
 * ============================================================================
 */
export const BIRTHDAY_CONFIG: BirthdayConfig = {
  friendName: "Yashi",
  showHeart: true,
  pageTitle: "Happy Birthday, Yashi ♥",

  opening: {
    eyebrow: "11 DECEMBER 2026",
    greetingPrefix: "Happy Birthday",
    scrollCueText: "Scroll",
  },

  slides: [
    // Screen right after Happy Birthday: "Heyyyyy, Yashiiiii" + Hearts in Background
    {
      id: "heyyyyy-yashiiiii",
      variant: "greeting",
      density: "spacious",
      segments: [
        { text: "Heyyyyy,", size: "lg", breakAfter: true },
        { text: "Yashiiiii", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "hearts",
      heartsBg: true,
      mood: "morning",
    },

    // Merged 12:23 PM realization slide
    {
      id: "intro-1",
      variant: "story",
      density: "spacious",
      segments: [
        { text: "It's ", size: "md" },
        { text: "12:23 PM", emphasis: true, size: "lg", breakAfter: true },
        { text: "and I suddenly realised", size: "md", breakAfter: true },
        { text: "that tomorrow is", size: "md", breakAfter: true },
        { text: "your birthday !!!", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "shocked",
      mood: "morning",
    },

    // Rewritten heartfelt intro ("So I decided...")
    {
      id: "intro-3",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "So I decided to do", size: "md", breakAfter: true },
        { text: "something different", emphasis: true, size: "lg", breakAfter: true },
        { text: "on this birthday —", size: "md", breakAfter: true },
        { text: "that's why I'm wishing you here.", emphasis: true, size: "lg", breakAfter: true },
        { text: "I hope you will like it", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "smile",
      mood: "morning",
    },

    // ================= WISHES (NO "SECTION 1" HEADER) =================
    {
      id: "wishes-intro",
      variant: "chapter",
      density: "spacious",
      segments: [
        { text: "As always, here are", size: "md", breakAfter: true },
        { text: "some ", size: "md" },
        { text: "wishes for you", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "laugh",
      mood: "morning",
    },
    {
      id: "wish-1a",
      variant: "wish",
      density: "spacious",
      stickyWish: true,
      wishPrefixLead: "On this special day,",
      eyebrow: "WISH 01",
      segments: [
        { text: "you will be", size: "md", breakAfter: true },
        { text: "successful", emphasis: true, size: "xl", breakAfter: true },
        { text: "in your life,", size: "md" },
      ],
      sticker: "smile",
      mood: "morning",
    },
    {
      id: "wish-1b",
      variant: "wish",
      density: "spacious",
      stickyWish: true,
      eyebrow: "WISH 01",
      segments: [
        { text: "achieve your ", size: "md" },
        { text: "goals", emphasis: true, size: "lg", breakAfter: true },
        { text: "and most importantly", size: "md", breakAfter: true },
        { text: "stay happy", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "smile",
      mood: "morning",
    },
    {
      id: "wish-2",
      variant: "wish",
      density: "balanced",
      stickyWish: true,
      eyebrow: "WISH 02",
      segments: [
        { text: "your ", size: "md" },
        { text: "family", emphasis: true, size: "lg" },
        { text: " always stays", size: "md", breakAfter: true },
        { text: "happy & healthy,", emphasis: true, size: "xl", breakAfter: true },
        { text: "because seeing them ", size: "md" },
        { text: "smile", emphasis: true, size: "lg", breakAfter: true },
        { text: "means everything.", size: "md" },
      ],
      sticker: "smile",
      mood: "sunset",
    },
    {
      id: "wish-3",
      variant: "wish",
      density: "balanced",
      stickyWish: true,
      eyebrow: "WISH 03",
      segments: [
        { text: "our ", size: "md" },
        { text: "bonding", emphasis: true, size: "xl", breakAfter: true },
        { text: "will become", size: "md", breakAfter: true },
        { text: "stronger and stronger,", emphasis: true, size: "lg", breakAfter: true },
        { text: "and we always ", size: "md" },
        { text: "stay close", emphasis: true, size: "lg", breakAfter: true },
        { text: "no matter where life takes us.", size: "md" },
      ],
      showFlourish: true,
      sticker: "teary",
      mood: "evening",
    },
    {
      id: "wish-4",
      variant: "wish",
      density: "compact",
      stickyWish: true,
      eyebrow: "WISH 04",
      segments: [
        { text: "you always feel ", size: "md" },
        { text: "just as comfortable", emphasis: true, size: "lg", breakAfter: true },
        { text: "sharing anything with me", size: "md", breakAfter: true },
        { text: "as I do with you.", emphasis: true, size: "lg", breakAfter: true },
        { text: "Because you're ", size: "md" },
        { text: "the one person", emphasis: true, size: "lg", breakAfter: true },
        { text: "I can talk to openly —", size: "md", breakAfter: true },
        { text: "and you've always ", size: "md" },
        { text: "stood there for me.", emphasis: true, size: "lg" },
      ],
      sticker: "hearts",
      mood: "evening",
    },

    // Real Gratitude Slide (Unspoken Truth Before Memories)
    {
      id: "gratitude-slide",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "I never really say this out loud,", size: "md", breakAfter: true },
        { text: "but I genuinely feel", size: "md", breakAfter: true },
        { text: "lucky to have you.", emphasis: true, size: "xl", breakAfter: true },
        { text: "4 years went by so fast —", size: "md", breakAfter: true },
        { text: "always grateful for", size: "md", breakAfter: true },
        { text: "every bit of time", emphasis: true, size: "lg", breakAfter: true },
        { text: "we've spent together.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      sticker: "smile",
      mood: "sunset",
    },

    // After 2 Months Bridge Into Memories
    {
      id: "bridge-memories",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "Now that the time is getting close", size: "md", breakAfter: true },
        { text: "and after two months", size: "md", breakAfter: true },
        { text: "we don't even know", size: "md", breakAfter: true },
        { text: "when we'll meet again —", size: "md", breakAfter: true },
        { text: "all of it lives right here", emphasis: true, size: "lg", breakAfter: true },
        { text: "in these memories", emphasis: true, size: "lg", breakAfter: true },
        { text: "forever.", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      sticker: "teary",
      mood: "evening",
    },

    // ================= BEST MEMORIES OF MY LIFE (CHRONOLOGICAL 2023 -> 2026) =================
    {
      id: "section-2-intro",
      variant: "chapter",
      density: "spacious",
      segments: [
        { text: "Best Memories", emphasis: true, size: "xl", breakAfter: true },
        { text: "of My Life", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      sticker: "hearts",
      mood: "morning",
    },

    // MEMORY 01 (Merged 00 + 01 + 02 Video Calls — Oldest -> Newest)
    {
      id: "mem-01-calls",
      variant: "memory",
      eyebrow: "MEMORY 01",
      title: "Late Night Video Calls",
      message: "I really enjoyed the time, and I still remember when we used to talk daily for hours.",
      stack: [
        {
          image: "./assets/memories/00_2023-01-11.jpg",
          aspectRatio: 0.817,
          caption: "11 Jan 2023 · 27:30",
        },
        {
          image: "./assets/memories/01_2023-01-21.jpg",
          aspectRatio: 0.409,
          caption: "21 Jan 2023",
        },
        {
          image: "./assets/memories/02_2023-02-14.jpg",
          aspectRatio: 0.409,
          caption: "14 Feb 2023 · 01:54:44",
        },
      ],
      mood: "morning",
    },

    // MEMORY 02 (Merged 03 + Rotated 08 + 09 First Parul Event — static shared title)
    {
      id: "mem-02-parul-fest",
      variant: "memory",
      eyebrow: "MEMORY 02",
      title: "First Parul Event Together",
      message: "That was the first event we attended together — we had a lot of fun, took many pictures, and enjoyed as much as we could.",
      stack: [
        {
          image: "./assets/memories/03_2023-02-17.jpg",
          aspectRatio: 2.443,
          caption: "17 Feb 2023",
        },
        {
          image: "./assets/memories/08_snap-142841687.jpg",
          aspectRatio: 1.778,
          caption: "Feb 2023",
        },
        {
          image: "./assets/memories/09_snap-5804873.jpg",
          aspectRatio: 0.563,
          caption: "Feb 2023",
        },
      ],
      mood: "morning",
    },

    // MEMORY 03 (Formal Day at Parul University)
    {
      id: "mem-03-formal",
      variant: "memory",
      eyebrow: "MEMORY 03",
      image: "./assets/memories/04_2023-02-22.jpg",
      aspectRatio: 0.409,
      caption: "22 Feb 2023",
      title: "Formal Day at Parul University",
      message: "We gathered in a break to take photos together because it was Formal Day in Parul University.",
      mood: "morning",
    },

    // MEMORY 04 (Kamati Baug Sundays — 6-photo chronological stack)
    {
      id: "mem-04-kamatibaug",
      variant: "memory",
      eyebrow: "MEMORY 04",
      title: "Kamati Baug Sundays",
      message: "We used to meet every Sunday and spend good time with each other.",
      stack: [
        {
          image: "./assets/memories/05_2023-03-12.jpg",
          aspectRatio: 2.443,
          caption: "12 Mar 2023",
        },
        {
          image: "./assets/memories/05b_2023-03-12.jpg",
          aspectRatio: 0.409,
          caption: "12 Mar 2023",
        },
        {
          image: "./assets/memories/06_2023-04-08.jpg",
          aspectRatio: 2.438,
          caption: "08 Apr 2023",
        },
        {
          image: "./assets/memories/06b_2024-08-19.jpg",
          aspectRatio: 1.775,
          caption: "19 Aug 2024",
        },
        {
          image: "./assets/memories/06c_2025-01-14.jpg",
          aspectRatio: 0.750,
          caption: "14 Jan 2025",
        },
        {
          image: "./assets/memories/06d_2025-01-19.jpg",
          aspectRatio: 0.750,
          caption: "19 Jan 2025",
        },
      ],
      mood: "golden",
    },

    // MEMORY 05 (First Navratri Together)
    {
      id: "mem-05-navratri-1",
      variant: "memory",
      eyebrow: "MEMORY 05",
      image: "./assets/memories/11_2023-10-31.jpg",
      aspectRatio: 0.563,
      caption: "31 Oct 2023",
      title: "First Navratri Together",
      message: "The best night with chaos — I'll never forget this day.",
      mood: "golden",
    },

    // MEMORY 06 (Parul's Break Diaries — stacked photos + silent Snapchat video)
    {
      id: "mem-06-parul-breaks",
      variant: "memory",
      eyebrow: "MEMORY 06",
      title: "Parul's Break Diaries",
      message: "Always curious to meet in break time, having fun and lunch together.",
      stack: [
        {
          image: "./assets/memories/12_snap-621368503.jpg",
          aspectRatio: 0.563,
          caption: "03 Nov 2023",
        },
        {
          video: "./assets/videos/vid_2023-11-03_break.mp4",
          poster: "./assets/videos/vid_2023-11-03_break-poster.jpg",
          silentVideo: true,
          aspectRatio: 0.561,
          caption: "03 Nov 2023",
        },
        {
          image: "./assets/memories/12b_2023-11-03.jpg",
          aspectRatio: 0.563,
          caption: "03 Nov 2023",
        },
      ],
      mood: "golden",
    },

    // MEMORY 07 (First Alumni Meet — 3-photo chronological stack)
    {
      id: "mem-07-alumni",
      variant: "memory",
      eyebrow: "MEMORY 07",
      title: "First Alumni Meet",
      message: "We had a lot of fun together — and had even more fun with the closest person.",
      stack: [
        {
          image: "./assets/memories/13a_2023-12-24_1208.jpg",
          aspectRatio: 0.563,
          caption: "24 Dec 2023",
        },
        {
          image: "./assets/memories/13_2023-12-24.jpg",
          aspectRatio: 0.465,
          caption: "24 Dec 2023",
        },
        {
          image: "./assets/memories/13c_2023-12-24_1345.jpg",
          aspectRatio: 2.166,
          caption: "24 Dec 2023",
        },
      ],
      mood: "sunset",
    },

    // MEMORY 08 (Best Birthday Wish of My Life — 27 Dec 2023 00:00 silent video call)
    {
      id: "mem-08-vid-bdaycall",
      variant: "memory",
      eyebrow: "MEMORY 08 · VIDEO",
      title: "Best Birthday Wish of My Life",
      message: "Sorry the audio wasn't recorded, but the happiness on your face melted my heart.",
      video: "./assets/videos/vid_2023-12-27_bdaycall.mp4",
      poster: "./assets/videos/vid_2023-12-27_bdaycall-poster.jpg",
      silentVideo: true,
      aspectRatio: 0.461,
      caption: "27 Dec 2023 · 00:00",
      mood: "sunset",
    },

    // MEMORY 09 (Dance Practice in Kamati Bagh — 2-video chronological stack)
    {
      id: "mem-08-vid-kamatibaug",
      variant: "memory",
      eyebrow: "MEMORY 09 · VIDEO",
      title: "Dance Practice in Kamati Bagh",
      message: "I know it's my fault — I'm not really good at dancing 😅",
      stack: [
        {
          video: "./assets/videos/vid_2023-12-27_dance1.mp4",
          poster: "./assets/videos/vid_2023-12-27_dance1-poster.jpg",
          aspectRatio: 0.564,
          caption: "27 Dec 2023",
        },
        {
          video: "./assets/videos/vid_2023-12-27_garden.mp4",
          poster: "./assets/videos/vid_2023-12-27_garden-poster.jpg",
          aspectRatio: 0.564,
          caption: "27 Dec 2023",
        },
      ],
      mood: "sunset",
    },

    // MEMORY 10 (ISKCON Peace — 31 Dec 2023)
    {
      id: "mem-09-iskcon",
      variant: "memory",
      eyebrow: "MEMORY 10",
      image: "./assets/memories/13d_2023-12-31.jpg",
      aspectRatio: 2.166,
      caption: "31 Dec 2023",
      title: "ISKCON Peace",
      message: "Already missing this place — let's visit once again before we leave this city.",
      mood: "sunset",
    },

    // MEMORY 11 (Makar Sankranti Meetup — 6-item chronological stack)
    {
      id: "mem-10-sankranti",
      variant: "memory",
      eyebrow: "MEMORY 11",
      title: "Makar Sankranti Meetup",
      message: "That was a really fun day — tried to fly kites in the sky, but ended up watching a movie in the room.",
      stack: [
        {
          image: "./assets/memories/14a_2024-01-14_1054.jpg",
          aspectRatio: 0.563,
          caption: "14 Jan 2024",
        },
        {
          video: "./assets/videos/vid_2024-01-14_1147.mp4",
          poster: "./assets/videos/vid_2024-01-14_1147-poster.jpg",
          aspectRatio: 0.461,
          caption: "14 Jan 2024",
        },
        {
          video: "./assets/videos/vid_2024-01-14_1529.mp4",
          poster: "./assets/videos/vid_2024-01-14_1529-poster.jpg",
          aspectRatio: 0.564,
          caption: "14 Jan 2024",
        },
        {
          video: "./assets/videos/vid_2024-01-14_1536.mp4",
          poster: "./assets/videos/vid_2024-01-14_1536-poster.jpg",
          aspectRatio: 0.564,
          caption: "14 Jan 2024",
        },
        {
          image: "./assets/memories/14b_2024-01-14_room.jpg",
          aspectRatio: 0.563,
          caption: "14 Jan 2024",
        },
        {
          image: "./assets/memories/14_snap-1625163207.jpg",
          aspectRatio: 0.563,
          caption: "14 Jan 2024",
        },
      ],
      mood: "sunset",
    },

    // MEMORY 12 (Ujjain Trip: shared title, location inside Polaroid frame below date)
    {
      id: "mem-11-ujjain",
      variant: "memory",
      eyebrow: "MEMORY 12",
      title: "Ujjain Trip",
      message: "Our first longest trip and unforgettable — had a lot of fun together, night out, and enjoyed every moment. Still wish we had more time.",
      stack: [
        {
          image: "./assets/memories/15_2024-01-26a.jpg",
          aspectRatio: 0.563,
          caption: "26 Jan 2024",
          subCaption: "Mahakaleshwar",
        },
        {
          image: "./assets/memories/16_2024-01-26b.jpg",
          aspectRatio: 0.563,
          caption: "26 Jan 2024",
          subCaption: "Mahakal Lok",
        },
        {
          image: "./assets/memories/17_2024-01-27.jpg",
          aspectRatio: 0.563,
          caption: "27 Jan 2024",
          subCaption: "Shipra Ghat",
        },
      ],
      mood: "sunset",
    },

    // MEMORY 13 (Merged Dhuleti 2024)
    {
      id: "mem-12-dhuleti",
      variant: "memory",
      eyebrow: "MEMORY 13",
      title: "Dhuleti Together",
      message: "First time we went to a new place to enjoy this festival — it was your plan, and that whole day was really fun.",
      stack: [
        {
          image: "./assets/memories/18_2024-03-25a.jpg",
          aspectRatio: 0.563,
          caption: "25 Mar 2024",
        },
        {
          image: "./assets/memories/19_2024-03-25b.jpg",
          aspectRatio: 0.563,
          caption: "25 Mar 2024",
        },
      ],
      mood: "golden",
    },

    // MEMORY 14 (Second Navratri Together)
    {
      id: "mem-13-navratri-2",
      variant: "memory",
      eyebrow: "MEMORY 14",
      image: "./assets/memories/20_2024-10-05.jpg",
      aspectRatio: 0.75,
      caption: "05 Oct 2024",
      title: "Second Navratri Together",
      message: "Attended second Navratri together — didn't play that much, just went for a few days and enjoyed our own company.",
      mood: "sunset",
    },

    // MEMORY 15 (Pavagadh Trip)
    {
      id: "mem-14-pavagadh",
      variant: "memory",
      eyebrow: "MEMORY 15",
      image: "./assets/memories/22_2025-09-03.jpg",
      aspectRatio: 0.75,
      caption: "03 Sep 2025",
      title: "Pavagadh Trip",
      message: "That was actually the second time we went on this trip — still thinking we should make a small trip here again.",
      mood: "sunset",
    },

    // === MATHURA · VRINDAVAN · BARSANA · RAMAN RETI (DEC 2025 – JAN 2026) ===
    // MEMORY 16 (Video: 30 Dec 2025 15:01)
    {
      id: "mem-15-vid-1501",
      variant: "memory",
      eyebrow: "MEMORY 16 · VIDEO",
      video: "./assets/videos/vid_2025-12-30_1501.mp4",
      poster: "./assets/videos/vid_2025-12-30_1501-poster.jpg",
      aspectRatio: 1.773,
      caption: "30 Dec 2025",
      title: "Mathura · Vrindavan",
      message: "Laughing over Snapchat videos.",
      mood: "golden",
    },

    // MEMORY 17 (Video: 30 Dec 2025 16:11)
    {
      id: "mem-16-vid-1611",
      variant: "memory",
      eyebrow: "MEMORY 17 · VIDEO",
      video: "./assets/videos/vid_2025-12-30_1611.mp4",
      poster: "./assets/videos/vid_2025-12-30_1611-poster.jpg",
      aspectRatio: 0.564,
      caption: "30 Dec 2025",
      title: "Street Guava Shop",
      message: "Still can't stop laughing.",
      mood: "golden",
    },

    // MEMORY 18 (Video: 30 Dec 2025 21:10)
    {
      id: "mem-17-vid-2110",
      variant: "memory",
      eyebrow: "MEMORY 18 · VIDEO",
      video: "./assets/videos/vid_2025-12-30_2110.mp4",
      poster: "./assets/videos/vid_2025-12-30_2110-poster.jpg",
      aspectRatio: 0.564,
      caption: "30 Dec 2025",
      title: "Gaming Time",
      message: "I was curious to see your driving skills.",
      mood: "evening",
    },

    // MEMORY 19 (Video: 31 Dec 2025 14:32)
    {
      id: "mem-18-vid-1432",
      variant: "memory",
      eyebrow: "MEMORY 19 · VIDEO",
      video: "./assets/videos/vid_2025-12-31_1432.mp4",
      poster: "./assets/videos/vid_2025-12-31_1432-poster.jpg",
      aspectRatio: 0.564,
      caption: "31 Dec 2025",
      title: "Temple Courtyard",
      message: "Being selfish — if you don't look beautiful, delete the video! 😂😜",
      mood: "evening",
    },

    // MEMORY 20 (Video: 31 Dec 2025 14:39)
    {
      id: "mem-19-vid-1439",
      variant: "memory",
      eyebrow: "MEMORY 20 · VIDEO",
      video: "./assets/videos/vid_2025-12-31_1439.mp4",
      poster: "./assets/videos/vid_2025-12-31_1439-poster.jpg",
      aspectRatio: 0.564,
      caption: "31 Dec 2025",
      title: "Gopi Chandan Tilak",
      message: "I was curious to record your reaction.",
      mood: "evening",
    },

    // MEMORY 21 (Video: 01 Jan 2026 11:53)
    {
      id: "mem-20-vid-1153",
      variant: "memory",
      eyebrow: "MEMORY 21 · VIDEO",
      video: "./assets/videos/vid_2026-01-01_1153.mp4",
      poster: "./assets/videos/vid_2026-01-01_1153-poster.jpg",
      aspectRatio: 0.564,
      caption: "01 Jan 2026",
      title: "Braj Trip",
      message: "I know you were not in a good mood, but I wanted to capture memories.",
      mood: "evening",
    },

    // MEMORY 22 (Video: 01 Jan 2026 18:25)
    {
      id: "mem-21-vid-1825",
      variant: "memory",
      eyebrow: "MEMORY 22 · VIDEO",
      video: "./assets/videos/vid_2026-01-01_1825.mp4",
      poster: "./assets/videos/vid_2026-01-01_1825-poster.jpg",
      aspectRatio: 0.564,
      caption: "01 Jan 2026",
      title: "Dinner Meetup",
      message: "Again criticising your own look 😂",
      mood: "evening",
    },

    // MEMORY 23 (Video: 02 Jan 2026 10:59)
    {
      id: "mem-22-vid-1059",
      variant: "memory",
      eyebrow: "MEMORY 23 · VIDEO",
      video: "./assets/videos/vid_2026-01-02_1059.mp4",
      poster: "./assets/videos/vid_2026-01-02_1059-poster.jpg",
      aspectRatio: 0.564,
      caption: "02 Jan 2026",
      title: "Raman Reti Gardens",
      message: "Everyone was trying their best.",
      mood: "golden",
    },

    // MEMORY 24 (Video: 02 Jan 2026 22:37)
    {
      id: "mem-23-vid-station",
      variant: "memory",
      eyebrow: "MEMORY 24 · VIDEO",
      video: "./assets/videos/vid_2026-01-02_2237.mp4",
      poster: "./assets/videos/vid_2026-01-02_2237-poster.jpg",
      aspectRatio: 1.773,
      caption: "02 Jan 2026",
      title: "Station Wait",
      message: "Winter jackets on, sitting on the platform waiting for our train.",
      mood: "evening",
    },

    // Honest Post-Trip Reflection (Blank Page after Memory 23)
    {
      id: "braj-trip-reflection",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "The trip was fun —", size: "md", breakAfter: true },
        { text: "I made it ", size: "md" },
        { text: "a little bit weird,", emphasis: true, size: "lg", breakAfter: true },
        { text: "because I felt like", size: "md", breakAfter: true },
        { text: "we weren't as close as before.", size: "md", breakAfter: true },
        { text: "I felt a bit away from you", size: "md", breakAfter: true },
        { text: "and isolated —", size: "md", breakAfter: true },
        { text: "but there were", size: "md", breakAfter: true },
        { text: "several reasons behind it.", size: "md", breakAfter: true },
        { text: "I hope on our next trip,", size: "md", breakAfter: true },
        { text: "we enjoy ", size: "md" },
        { text: "as much time", emphasis: true, size: "lg", breakAfter: true },
        { text: "together as we can.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      mood: "evening",
    },

    // MEMORY 25 (Video: 06 Jan 2026 19:49 — World's Best Gajar Halwa)
    {
      id: "mem-24-vid-halwa",
      variant: "memory",
      eyebrow: "MEMORY 25 · VIDEO",
      video: "./assets/videos/vid_2026-01-06_1949.mp4",
      poster: "./assets/videos/vid_2026-01-06_1949-poster.jpg",
      aspectRatio: 0.564,
      caption: "06 Jan 2026",
      title: "World's Best Gajar Halwa",
      message: "I don't eat much of it, but I genuinely appreciate your skills that made me like gajar halwa.",
      mood: "evening",
    },

    // MEMORY 26 (Video: 06 Jan 2026 21:30 — Group Singing)
    {
      id: "mem-25-vid-singing",
      variant: "memory",
      eyebrow: "MEMORY 26 · VIDEO",
      video: "./assets/videos/vid_2026-01-06_2130.mp4",
      poster: "./assets/videos/vid_2026-01-06_2130-poster.jpg",
      aspectRatio: 1.773,
      caption: "06 Jan 2026",
      title: "Group Singing",
      message: "On that day, I discovered some hidden talent that you were hiding.",
      mood: "evening",
    },

    // MEMORY 27 (Video: 28 Feb 2026 18:05)
    {
      id: "mem-26-vid-sunset",
      variant: "memory",
      eyebrow: "MEMORY 27 · VIDEO",
      video: "./assets/videos/vid_2026-02-28_1805.mp4",
      poster: "./assets/videos/vid_2026-02-28_1805-poster.jpg",
      aspectRatio: 0.564,
      caption: "28 Feb 2026",
      title: "Evening Ride",
      message: "Going to see a sunset.",
      mood: "sunset",
    },

    // MEMORY 28 (Video: 28 Feb 2026 18:18 — Adventure Time, first 12s)
    {
      id: "mem-27-vid-adventure",
      variant: "memory",
      eyebrow: "MEMORY 28 · VIDEO",
      video: "./assets/videos/vid_2026-02-28_1818.mp4",
      poster: "./assets/videos/vid_2026-02-28_1818-poster.jpg",
      aspectRatio: 0.564,
      caption: "28 Feb 2026",
      title: "Adventure Time",
      message: "It was unexpected, but the best memory — we all forgot about watching the sunset after this.",
      mood: "sunset",
    },

    // MEMORY 29 (Shivrajpur Beach)
    {
      id: "mem-28-shivrajpur",
      variant: "memory",
      eyebrow: "MEMORY 29",
      image: "./assets/memories/24_2026-04-11.jpg",
      aspectRatio: 1.775,
      caption: "11 Apr 2026",
      title: "Shivrajpur Beach",
      message: "It was really fun swimming at that beach — I hope we can visit there again.",
      mood: "golden",
    },

    // MEMORY 30 (Video: 15 May 2026 09:31 — Home Visit)
    {
      id: "mem-29-vid-may-morn",
      variant: "memory",
      eyebrow: "MEMORY 30 · VIDEO",
      video: "./assets/videos/vid_2026-05-15_0931.mp4",
      poster: "./assets/videos/vid_2026-05-15_0931-poster.jpg",
      aspectRatio: 0.564,
      caption: "15 May 2026",
      title: "Home Visit",
      message: "I didn't move away from that water pump because that was the easiest job 😂",
      mood: "morning",
    },

    // MEMORY 31 (Video: 15 May 2026 18:01 — Cricket Fun, no description)
    {
      id: "mem-30-vid-may-cricket",
      variant: "memory",
      eyebrow: "MEMORY 31 · VIDEO",
      video: "./assets/videos/vid_2026-05-15_1801.mp4",
      poster: "./assets/videos/vid_2026-05-15_1801-poster.jpg",
      aspectRatio: 0.564,
      caption: "15 May 2026",
      title: "Cricket Fun",
      mood: "golden",
    },

    // MEMORY 32 (Video: 15 May 2026 18:32 — Snacks & Laughs, no description)
    {
      id: "mem-31-vid-finale",
      variant: "memory",
      eyebrow: "MEMORY 32 · VIDEO",
      video: "./assets/videos/vid_2026-05-15_1832.mp4",
      poster: "./assets/videos/vid_2026-05-15_1832-poster.jpg",
      aspectRatio: 0.564,
      caption: "15 May 2026",
      title: "Snacks & Laughs",
      mood: "evening",
    },

    // ================= CLOSING NOTE (EPILOGUE AFTER ALL MEMORIES) =================
    {
      id: "closing-1-midnight",
      variant: "story",
      density: "balanced",
      eyebrow: "ONE MORE THING",
      segments: [
        { text: "I genuinely love how", size: "md", breakAfter: true },
        { text: "whenever anything went wrong,", size: "md", breakAfter: true },
        { text: "you'd call me directly —", size: "md", breakAfter: true },
        { text: "even in the middle", size: "md", breakAfter: true },
        { text: "of the night.", emphasis: true, size: "lg", breakAfter: true },
        { text: "With you, it always felt like", size: "md", breakAfter: true },
        { text: "having family by my side.", emphasis: true, size: "lg", breakAfter: true },
        { text: "I don't have more words for it —", size: "md", breakAfter: true },
        { text: "I'm just really glad", size: "md", breakAfter: true },
        { text: "to have you.", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      mood: "evening",
    },
    {
      id: "closing-2-always",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "I always want to see you ", size: "md" },
        { text: "happy,", emphasis: true, size: "lg", breakAfter: true },
        { text: "always want to help you,", size: "md", breakAfter: true },
        { text: "and always want to share", size: "md", breakAfter: true },
        { text: "everything with you.", size: "md", breakAfter: true },
        { text: "Our bond had its ups and downs,", size: "md", breakAfter: true },
        { text: "hard times almost got us", size: "md", breakAfter: true },
        { text: "away from each other —", size: "md", breakAfter: true },
        { text: "But look,", size: "md", breakAfter: true },
        { text: "we are still here.", emphasis: true, size: "xl" },
      ],
      showFlourish: true,
      mood: "sunset",
    },
    {
      id: "closing-3-hand",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "We overcame so many obstacles,", size: "md", breakAfter: true },
        { text: "and I can truly say", size: "md", breakAfter: true },
        { text: "this relation would never exist", size: "md", breakAfter: true },
        { text: "if you didn't hold my hand.", emphasis: true, size: "lg", breakAfter: true },
        { text: "You really made a major impact", size: "md", breakAfter: true },
        { text: "in my life —", emphasis: true, size: "lg", breakAfter: true },
        { text: "and I'll always be", size: "md", breakAfter: true },
        { text: "grateful for this.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      mood: "evening",
    },
    {
      id: "closing-4-finale",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "I realised it very late", size: "md", breakAfter: true },
        { text: "and in a very hard way —", size: "md", breakAfter: true },
        { text: "but I wish I still have time", size: "md", breakAfter: true },
        { text: "to make this bond", size: "md", breakAfter: true },
        { text: "stronger and stronger.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      mood: "evening",
    },

    // ================= GRAND FINALE REPRISE & POSTSCRIPT =================
    {
      id: "closing-5-reprise",
      variant: "story",
      density: "spacious",
      eyebrow: "11 DECEMBER 2026",
      segments: [
        { text: "Once again,", size: "md", breakAfter: true },
        { text: "happiest birthday", emphasis: true, size: "xl", breakAfter: true },
        { text: "to you,", size: "md", breakAfter: true },
        { text: "my closest friend", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      sticker: "hearts",
      heartsBg: true,
      confettiBurst: true,
      mood: "evening",
    },
    {
      id: "closing-6-effort",
      variant: "story",
      density: "balanced",
      eyebrow: "BEHIND THE SCENES",
      segments: [
        { text: "It took ", size: "md" },
        { text: "8 hours", emphasis: true, size: "lg", breakAfter: true },
        { text: "to completely build", size: "md", breakAfter: true },
        { text: "this website.", emphasis: true, size: "lg", breakAfter: true },
        { text: "I've put so much effort into it —", size: "md", breakAfter: true },
        { text: "I hope you will like it,", emphasis: true, size: "lg", breakAfter: true },
        { text: "and that my efforts feel", size: "md", breakAfter: true },
        { text: "worth the time I spent.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      sticker: "smile",
      mood: "sunset",
    },
    {
      id: "closing-7-postscript",
      variant: "story",
      density: "balanced",
      segments: [
        { text: "I don't know why I built this...", size: "md", breakAfter: true },
        { text: "Now it feels like", size: "md", breakAfter: true },
        { text: "it might not have been", size: "md", breakAfter: true },
        { text: "a good idea —", emphasis: true, size: "lg", breakAfter: true },
        { text: "but I really wanted to", size: "md", breakAfter: true },
        { text: "try something new", emphasis: true, size: "xl", breakAfter: true },
        { text: "for you.", emphasis: true, size: "lg" },
      ],
      showFlourish: true,
      sticker: "laugh",
      mood: "evening",
    },
    {
      id: "closing-8-love",
      variant: "greeting",
      density: "spacious",
      segments: [{ text: "Love you.", emphasis: true, size: "xl" }],
      showFlourish: true,
      sticker: "hearts",
      heartsBg: true,
      mood: "evening",
    },
  ],
};
