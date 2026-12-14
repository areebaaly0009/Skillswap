export const STORAGE_KEY = "skillswap_state_v1";

export const CATEGORIES = [
  "Programming",
  "Design",
  "Music",
  "Languages",
  "Academics",
  "Productivity",
];

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const CATEGORY_STYLES = {
  Programming: {
    badge:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
    dot: "bg-indigo-500",
  },
  Design: {
    badge:
      "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30",
    dot: "bg-fuchsia-500",
  },
  Music: {
    badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    dot: "bg-rose-500",
  },
  Languages: {
    badge: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    dot: "bg-teal-500",
  },
  Academics: {
    badge:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    dot: "bg-amber-500",
  },
  Productivity: {
    badge:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-500",
  },
};

export const DEMO_MEMBERS = [
  {
    id: "aarav",
    name: "Aarav Sharma",
    shortName: "Aarav",
    role: "Full-Stack Engineer",
    initials: "AS",
    gradient: "from-indigo-500 to-cyan-500",
  },
  {
    id: "meera",
    name: "Meera Nair",
    shortName: "Meera",
    role: "Product Designer",
    initials: "MN",
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    id: "rohan",
    name: "Rohan Verma",
    shortName: "Rohan",
    role: "Polyglot & Audio Creator",
    initials: "RV",
    gradient: "from-teal-500 to-emerald-500",
  },
  {
    id: "sneha",
    name: "Sneha Kulkarni",
    shortName: "Sneha",
    role: "Data Scientist & Math Mentor",
    initials: "SK",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    id: "kabir",
    name: "Kabir Malhotra",
    shortName: "Kabir",
    role: "Guitarist & Systems Coach",
    initials: "KM",
    gradient: "from-rose-500 to-pink-500",
  },
];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MIN_MS = 60 * 1000;

function isoOffset(baseMs, offsetMs) {
  return new Date(baseMs + offsetMs).toISOString();
}

function dayAtHour(baseMs, daysAhead, hour, minute = 0) {
  const d = new Date(baseMs + daysAhead * DAY_MS);
  d.setHours(hour, minute, 0, 0);
  // If setting today's hour puts it in the past relative to baseMs, keep exact timestamp
  return d.toISOString();
}

function generateBookingId(existingBookings) {
  const existingIds = new Set(existingBookings.map((b) => b.id));
  for (let i = 0; i < 50; i++) {
    const code = Math.floor(100000 + Math.random() * 900000);
    const candidate = `SS-${code}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `SS-${Date.now().toString().slice(-6)}`;
}

export function createSeedState(baseMs = Date.now()) {
  const members = DEMO_MEMBERS.map((m) => ({ ...m }));

  // Round baseMs down to nearest minute for clean timestamps
  const cleanNow = Math.floor(baseMs / MIN_MS) * MIN_MS;

  const oneHourAhead = isoOffset(cleanNow, 1 * HOUR_MS);
  const fiveHoursAhead = isoOffset(cleanNow, 5 * HOUR_MS);
  const thirtyMinAgo = isoOffset(cleanNow, -30 * MIN_MS);
  const threeHoursAhead = isoOffset(cleanNow, 3 * HOUR_MS);
  const oneDayAgo = isoOffset(cleanNow, -1 * DAY_MS);
  const twoDaysAgo = isoOffset(cleanNow, -2 * DAY_MS);

  const offers = [
    {
      id: "offer-react",
      mentorId: "aarav",
      title: "React & TypeScript Architecture",
      description:
        "Component composition, custom hooks, state boundaries, and practical performance debugging.",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      creditCost: 4,
      slots: [
        {
          id: "slot-react-1",
          startTimeISO: thirtyMinAgo,
          bookedByBookingId: "SS-100103",
        },
        {
          id: "slot-react-2",
          startTimeISO: dayAtHour(cleanNow, 1, 11, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-react-3",
          startTimeISO: dayAtHour(cleanNow, 3, 17, 30),
          bookedByBookingId: null,
        },
        {
          id: "slot-react-4",
          startTimeISO: dayAtHour(cleanNow, 5, 19, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "SS-100098",
          learnerId: "kabir",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-sysdesign",
      mentorId: "aarav",
      title: "System Design & API Patterns",
      description:
        "Caching, rate limiting, REST vs GraphQL trade-offs, and scaling bottlenecks explained visually.",
      category: "Programming",
      level: "Advanced",
      duration: 60,
      creditCost: 4,
      slots: [
        {
          id: "slot-sys-1",
          startTimeISO: threeHoursAhead,
          bookedByBookingId: "SS-100104",
        },
        {
          id: "slot-sys-2",
          startTimeISO: dayAtHour(cleanNow, 2, 16, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-sys-3",
          startTimeISO: dayAtHour(cleanNow, 4, 18, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "SS-100099",
          learnerId: "meera",
          stars: 5,
          createdAtISO: oneDayAgo,
        },
      ],
    },
    {
      id: "offer-figma",
      mentorId: "meera",
      title: "Figma Design Systems & Auto-Layout",
      description:
        "Build scalable component libraries, design tokens, and responsive auto-layout frames from scratch.",
      category: "Design",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      slots: [
        {
          id: "slot-figma-1",
          startTimeISO: oneHourAhead,
          bookedByBookingId: "SS-100101",
        },
        {
          id: "slot-figma-2",
          startTimeISO: fiveHoursAhead, // Overlaps SS-100102 for easy overlap test!
          bookedByBookingId: null,
        },
        {
          id: "slot-figma-3",
          startTimeISO: dayAtHour(cleanNow, 2, 11, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-figma-4",
          startTimeISO: dayAtHour(cleanNow, 5, 15, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-figma-1",
          learnerId: "rohan",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
        {
          bookingId: "seed-r-figma-2",
          learnerId: "sneha",
          stars: 4,
          createdAtISO: oneDayAgo,
        },
      ],
    },
    {
      id: "offer-motion",
      mentorId: "meera",
      title: "UI Micro-Interactions & Glassmorphism",
      description:
        "Craft tactile transitions, elevation hierarchy, and accessible contrast in modern web UIs.",
      category: "Design",
      level: "Advanced",
      duration: 60,
      creditCost: 4,
      slots: [
        {
          id: "slot-motion-1",
          startTimeISO: dayAtHour(cleanNow, 2, 18, 0),
          bookedByBookingId: "SS-100105",
        },
        {
          id: "slot-motion-2",
          startTimeISO: dayAtHour(cleanNow, 4, 14, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-motion-3",
          startTimeISO: dayAtHour(cleanNow, 6, 17, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-motion-1",
          learnerId: "aarav",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-spanish",
      mentorId: "rohan",
      title: "Conversational Spanish Basics",
      description:
        "Practical everyday phrases, pronunciation drills, and real-time guided dialogue practice.",
      category: "Languages",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      slots: [
        {
          id: "slot-span-1",
          startTimeISO: fiveHoursAhead,
          bookedByBookingId: "SS-100102",
        },
        {
          id: "slot-span-2",
          startTimeISO: dayAtHour(cleanNow, 1, 18, 30),
          bookedByBookingId: null,
        },
        {
          id: "slot-span-3",
          startTimeISO: dayAtHour(cleanNow, 3, 19, 30),
          bookedByBookingId: null,
        },
        {
          id: "slot-span-4",
          startTimeISO: dayAtHour(cleanNow, 6, 11, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-span-1",
          learnerId: "sneha",
          stars: 4,
          createdAtISO: oneDayAgo,
        },
        {
          bookingId: "seed-r-span-2",
          learnerId: "meera",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-musicprod",
      mentorId: "rohan",
      title: "Lo-Fi Beatmaking & Audio Mixing",
      description:
        "EQ, compression, sidechain grooves, and arrangement fundamentals in any DAW.",
      category: "Music",
      level: "Intermediate",
      duration: 60,
      creditCost: 3,
      slots: [
        {
          id: "slot-lofi-1",
          startTimeISO: isoOffset(cleanNow, -2 * HOUR_MS), // Past slot to demonstrate disabled past slot
          bookedByBookingId: null,
        },
        {
          id: "slot-lofi-2",
          startTimeISO: dayAtHour(cleanNow, 1, 20, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-lofi-3",
          startTimeISO: dayAtHour(cleanNow, 4, 20, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-lofi-1",
          learnerId: "kabir",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-python",
      mentorId: "sneha",
      title: "Python Data Structures & Algorithms",
      description:
        "Master trees, graphs, sliding windows, and clean Big-O reasoning for coding interviews.",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      creditCost: 2,
      slots: [
        {
          id: "slot-py-0",
          startTimeISO: oneDayAgo,
          bookedByBookingId: "SS-100100",
        },
        {
          id: "slot-py-1",
          startTimeISO: dayAtHour(cleanNow, 1, 16, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-py-2",
          startTimeISO: dayAtHour(cleanNow, 2, 19, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-py-3",
          startTimeISO: dayAtHour(cleanNow, 5, 11, 30),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-py-1",
          learnerId: "meera",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-calculus",
      mentorId: "sneha",
      title: "Linear Algebra & ML Math Foundations",
      description:
        "Eigenvalues, matrix decompositions, gradients, and geometric intuition for machine learning.",
      category: "Academics",
      level: "Advanced",
      duration: 60,
      creditCost: 5,
      slots: [
        {
          id: "slot-calc-1",
          startTimeISO: dayAtHour(cleanNow, 1, 14, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-calc-2",
          startTimeISO: dayAtHour(cleanNow, 4, 15, 30),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-calc-1",
          learnerId: "aarav",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
        {
          bookingId: "seed-r-calc-2",
          learnerId: "rohan",
          stars: 5,
          createdAtISO: oneDayAgo,
        },
      ],
    },
    {
      id: "offer-guitar",
      mentorId: "kabir",
      title: "Acoustic Guitar Fingerstyle Workshop",
      description:
        "Thumb independence, chord voicings, and smooth fingerpicking transitions.",
      category: "Music",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      // Intentionally 0 open slots (all booked) to showcase "Fully Booked" badge & disabled button
      slots: [
        {
          id: "slot-gtr-1",
          startTimeISO: dayAtHour(cleanNow, 1, 17, 0),
          bookedByBookingId: "SS-100106",
        },
        {
          id: "slot-gtr-2",
          startTimeISO: dayAtHour(cleanNow, 2, 17, 0),
          bookedByBookingId: "SS-100107",
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-gtr-1",
          learnerId: "meera",
          stars: 5,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-notion",
      mentorId: "kabir",
      title: "Second Brain & Notion Workflows",
      description:
        "Design a distraction-free task, sprint, and knowledge hub in 60 focused minutes.",
      category: "Productivity",
      level: "Beginner",
      duration: 60,
      creditCost: 3,
      slots: [
        {
          id: "slot-not-1",
          startTimeISO: isoOffset(cleanNow, 3.5 * HOUR_MS),
          bookedByBookingId: null,
        },
        {
          id: "slot-not-2",
          startTimeISO: dayAtHour(cleanNow, 2, 12, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-not-3",
          startTimeISO: dayAtHour(cleanNow, 6, 16, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-not-1",
          learnerId: "sneha",
          stars: 4,
          createdAtISO: oneDayAgo,
        },
      ],
    },
    {
      id: "offer-japanese",
      mentorId: "meera",
      title: "Japanese Hiragana & Travel Phrases",
      description:
        "Read basic Hiragana characters and navigate cafés, trains, and polite greetings confidently.",
      category: "Languages",
      level: "Beginner",
      duration: 30,
      creditCost: 1,
      slots: [
        {
          id: "slot-jp-1",
          startTimeISO: dayAtHour(cleanNow, 1, 13, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-jp-2",
          startTimeISO: dayAtHour(cleanNow, 3, 13, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-jp-3",
          startTimeISO: dayAtHour(cleanNow, 5, 13, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-jp-1",
          learnerId: "kabir",
          stars: 4,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-thesis",
      mentorId: "sneha",
      title: "Academic Paper Writing & LaTeX Clinic",
      description:
        "Structure crisp literature reviews, clean citations, and publication-ready LaTeX figures.",
      category: "Academics",
      level: "Intermediate",
      duration: 30,
      creditCost: 3,
      slots: [
        {
          id: "slot-lat-1",
          startTimeISO: dayAtHour(cleanNow, 1, 19, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-lat-2",
          startTimeISO: dayAtHour(cleanNow, 3, 11, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-lat-1",
          learnerId: "rohan",
          stars: 5,
          createdAtISO: oneDayAgo,
        },
      ],
    },
    {
      id: "offer-deepwork",
      mentorId: "rohan",
      title: "Deep Work & Time-Blocking Blueprint",
      description:
        "Eliminate context-switching, audit energy peaks, and build sustainable weekly focus blocks.",
      category: "Productivity",
      level: "Intermediate",
      duration: 30,
      creditCost: 2,
      slots: [
        {
          id: "slot-dw-1",
          startTimeISO: dayAtHour(cleanNow, 2, 10, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-dw-2",
          startTimeISO: dayAtHour(cleanNow, 4, 10, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-dw-3",
          startTimeISO: dayAtHour(cleanNow, 6, 15, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-dw-1",
          learnerId: "aarav",
          stars: 4,
          createdAtISO: twoDaysAgo,
        },
      ],
    },
    {
      id: "offer-typography",
      mentorId: "kabir",
      title: "Editorial Typography & Grid Systems",
      description:
        "Pair typefaces with confidence, tune vertical rhythm, and design balanced multi-column layouts.",
      category: "Design",
      level: "Beginner",
      duration: 30,
      creditCost: 2,
      slots: [
        {
          id: "slot-typ-1",
          startTimeISO: dayAtHour(cleanNow, 1, 15, 0),
          bookedByBookingId: null,
        },
        {
          id: "slot-typ-2",
          startTimeISO: dayAtHour(cleanNow, 3, 15, 0),
          bookedByBookingId: null,
        },
      ],
      ratings: [
        {
          bookingId: "seed-r-typ-1",
          learnerId: "meera",
          stars: 3,
          createdAtISO: twoDaysAgo,
        },
        {
          bookingId: "seed-r-typ-2",
          learnerId: "sneha",
          stars: 4,
          createdAtISO: oneDayAgo,
        },
      ],
    },
  ];

  const bookings = [
    {
      id: "SS-100098",
      offerId: "offer-react",
      slotId: "slot-react-past-1",
      learnerId: "kabir",
      mentorId: "aarav",
      skillTitle: "React & TypeScript Architecture",
      category: "Programming",
      startTimeISO: twoDaysAgo,
      duration: 60,
      creditCost: 4,
      status: "Completed",
      createdAtISO: isoOffset(cleanNow, -3 * DAY_MS),
      completedAtISO: twoDaysAgo,
      cancelledAtISO: null,
      refundAmount: null,
      rated: true,
    },
    {
      id: "SS-100099",
      offerId: "offer-sysdesign",
      slotId: "slot-sys-past-1",
      learnerId: "meera",
      mentorId: "aarav",
      skillTitle: "System Design & API Patterns",
      category: "Programming",
      startTimeISO: oneDayAgo,
      duration: 60,
      creditCost: 3,
      status: "Completed",
      createdAtISO: isoOffset(cleanNow, -2 * DAY_MS),
      completedAtISO: oneDayAgo,
      cancelledAtISO: null,
      refundAmount: null,
      rated: true,
    },
    {
      id: "SS-100100",
      offerId: "offer-python",
      slotId: "slot-py-0",
      learnerId: "aarav",
      mentorId: "sneha",
      skillTitle: "Python Data Structures & Algorithms",
      category: "Programming",
      startTimeISO: oneDayAgo,
      duration: 60,
      creditCost: 2,
      status: "Completed",
      createdAtISO: isoOffset(cleanNow, -2 * DAY_MS),
      completedAtISO: oneDayAgo,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100101",
      offerId: "offer-figma",
      slotId: "slot-figma-1",
      learnerId: "aarav",
      mentorId: "meera",
      skillTitle: "Figma Design Systems & Auto-Layout",
      category: "Design",
      startTimeISO: oneHourAhead,
      duration: 60,
      creditCost: 3,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -3 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100102",
      offerId: "offer-spanish",
      slotId: "slot-span-1",
      learnerId: "aarav",
      mentorId: "rohan",
      skillTitle: "Conversational Spanish Basics",
      category: "Languages",
      startTimeISO: fiveHoursAhead,
      duration: 30,
      creditCost: 2,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -2 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100103",
      offerId: "offer-react",
      slotId: "slot-react-1",
      learnerId: "sneha",
      mentorId: "aarav",
      skillTitle: "React & TypeScript Architecture",
      category: "Programming",
      startTimeISO: thirtyMinAgo,
      duration: 60,
      creditCost: 4,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -4 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100104",
      offerId: "offer-sysdesign",
      slotId: "slot-sys-1",
      learnerId: "rohan",
      mentorId: "aarav",
      skillTitle: "System Design & API Patterns",
      category: "Programming",
      startTimeISO: threeHoursAhead,
      duration: 60,
      creditCost: 4,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -2 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100105",
      offerId: "offer-motion",
      slotId: "slot-motion-1",
      learnerId: "kabir",
      mentorId: "meera",
      skillTitle: "UI Micro-Interactions & Glassmorphism",
      category: "Design",
      startTimeISO: dayAtHour(cleanNow, 2, 18, 0),
      duration: 60,
      creditCost: 4,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -5 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100106",
      offerId: "offer-guitar",
      slotId: "slot-gtr-1",
      learnerId: "meera",
      mentorId: "kabir",
      skillTitle: "Acoustic Guitar Fingerstyle Workshop",
      category: "Music",
      startTimeISO: dayAtHour(cleanNow, 1, 17, 0),
      duration: 30,
      creditCost: 2,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -6 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
    {
      id: "SS-100107",
      offerId: "offer-guitar",
      slotId: "slot-gtr-2",
      learnerId: "rohan",
      mentorId: "kabir",
      skillTitle: "Acoustic Guitar Fingerstyle Workshop",
      category: "Music",
      startTimeISO: dayAtHour(cleanNow, 2, 17, 0),
      duration: 30,
      creditCost: 2,
      status: "Booked",
      createdAtISO: isoOffset(cleanNow, -6 * HOUR_MS),
      completedAtISO: null,
      cancelledAtISO: null,
      refundAmount: null,
      rated: false,
    },
  ];

  const startISO = isoOffset(cleanNow, -5 * DAY_MS);

  const ledger = [
    // Starting credits (+10) for all 5 members
    {
      id: "led-start-aarav",
      memberId: "aarav",
      dateISO: startISO,
      type: "Starting credits",
      amount: 10,
      bookingId: null,
      note: "Welcome time-credit balance",
    },
    {
      id: "led-start-meera",
      memberId: "meera",
      dateISO: startISO,
      type: "Starting credits",
      amount: 10,
      bookingId: null,
      note: "Welcome time-credit balance",
    },
    {
      id: "led-start-rohan",
      memberId: "rohan",
      dateISO: startISO,
      type: "Starting credits",
      amount: 10,
      bookingId: null,
      note: "Welcome time-credit balance",
    },
    {
      id: "led-start-sneha",
      memberId: "sneha",
      dateISO: startISO,
      type: "Starting credits",
      amount: 10,
      bookingId: null,
      note: "Welcome time-credit balance",
    },
    {
      id: "led-start-kabir",
      memberId: "kabir",
      dateISO: startISO,
      type: "Starting credits",
      amount: 10,
      bookingId: null,
      note: "Welcome time-credit balance",
    },
    // Activity ledger matching seeded bookings & completions
    {
      id: "led-100098-book",
      memberId: "kabir",
      dateISO: isoOffset(cleanNow, -3 * DAY_MS),
      type: "Booking",
      amount: -4,
      bookingId: "SS-100098",
      note: "Booked: React & TypeScript Architecture",
    },
    {
      id: "led-100098-earn",
      memberId: "aarav",
      dateISO: twoDaysAgo,
      type: "Earning",
      amount: 4,
      bookingId: "SS-100098",
      note: "Completed: React & TypeScript Architecture",
    },
    {
      id: "led-100099-book",
      memberId: "meera",
      dateISO: isoOffset(cleanNow, -2 * DAY_MS),
      type: "Booking",
      amount: -3,
      bookingId: "SS-100099",
      note: "Booked: System Design & API Patterns",
    },
    {
      id: "led-100099-earn",
      memberId: "aarav",
      dateISO: oneDayAgo,
      type: "Earning",
      amount: 3,
      bookingId: "SS-100099",
      note: "Completed: System Design & API Patterns",
    },
    {
      id: "led-100100-book",
      memberId: "aarav",
      dateISO: isoOffset(cleanNow, -2 * DAY_MS),
      type: "Booking",
      amount: -2,
      bookingId: "SS-100100",
      note: "Booked: Python Data Structures & Algorithms",
    },
    {
      id: "led-100100-earn",
      memberId: "sneha",
      dateISO: oneDayAgo,
      type: "Earning",
      amount: 2,
      bookingId: "SS-100100",
      note: "Completed: Python Data Structures & Algorithms",
    },
    {
      id: "led-100101-book",
      memberId: "aarav",
      dateISO: isoOffset(cleanNow, -3 * HOUR_MS),
      type: "Booking",
      amount: -3,
      bookingId: "SS-100101",
      note: "Booked: Figma Design Systems & Auto-Layout",
    },
    {
      id: "led-100102-book",
      memberId: "aarav",
      dateISO: isoOffset(cleanNow, -2 * HOUR_MS),
      type: "Booking",
      amount: -2,
      bookingId: "SS-100102",
      note: "Booked: Conversational Spanish Basics",
    },
    {
      id: "led-100103-book",
      memberId: "sneha",
      dateISO: isoOffset(cleanNow, -4 * HOUR_MS),
      type: "Booking",
      amount: -4,
      bookingId: "SS-100103",
      note: "Booked: React & TypeScript Architecture",
    },
    {
      id: "led-100104-book",
      memberId: "rohan",
      dateISO: isoOffset(cleanNow, -2 * HOUR_MS),
      type: "Booking",
      amount: -4,
      bookingId: "SS-100104",
      note: "Booked: System Design & API Patterns",
    },
    {
      id: "led-100105-book",
      memberId: "kabir",
      dateISO: isoOffset(cleanNow, -5 * HOUR_MS),
      type: "Booking",
      amount: -4,
      bookingId: "SS-100105",
      note: "Booked: UI Micro-Interactions & Glassmorphism",
    },
    {
      id: "led-100106-book",
      memberId: "meera",
      dateISO: isoOffset(cleanNow, -6 * HOUR_MS),
      type: "Booking",
      amount: -2,
      bookingId: "SS-100106",
      note: "Booked: Acoustic Guitar Fingerstyle Workshop",
    },
    {
      id: "led-100107-book",
      memberId: "rohan",
      dateISO: isoOffset(cleanNow, -6 * HOUR_MS),
      type: "Booking",
      amount: -2,
      bookingId: "SS-100107",
      note: "Booked: Acoustic Guitar Fingerstyle Workshop",
    },
  ];

  return {
    members,
    activeMemberId: "aarav",
    offers,
    bookings,
    ledger,
    theme: "dark",
    timeOffsetMs: 0,
  };
}

export function loadState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return createSeedState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    return {
      ...parsed,
      theme: parsed.theme === "light" ? "light" : "dark",
      timeOffsetMs: typeof parsed.timeOffsetMs === "number" ? parsed.timeOffsetMs : 0,
    };
  } catch {
    return createSeedState();
  }
}

export function saveState(state) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getEffectiveNow(state, realNowMs = Date.now()) {
  return realNowMs + (state?.timeOffsetMs || 0);
}

/**
 * Single source of truth: member balance is strictly computed from their ledger entries.
 * Starting credits (+10) is the initial entry in the ledger.
 */
export function getMemberBalance(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
}

export function getOfferAverageRating(offer) {
  if (!offer.ratings || offer.ratings.length === 0) return 0;
  const total = offer.ratings.reduce((sum, r) => sum + r.stars, 0);
  return Number((total / offer.ratings.length).toFixed(1));
}

export function getOfferOpenSlots(offer, nowMs) {
  return offer.slots.filter(
    (slot) =>
      !slot.bookedByBookingId && new Date(slot.startTimeISO).getTime() > nowMs
  );
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function bookSession(
  state,
  { learnerId, offerId, slotId },
  nowMs = getEffectiveNow(state)
) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: "Offer not found." };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: "Selected time slot was not found." };
  }

  // 5. Own offer check
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: "You cannot book your own offer. Switch members or choose another mentor.",
    };
  }

  // 2. Slot taken or in the past
  if (slot.bookedByBookingId) {
    return {
      ok: false,
      error: "This slot is already taken by another learner.",
    };
  }

  const slotStartMs = new Date(slot.startTimeISO).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= nowMs) {
    return {
      ok: false,
      error: "This time slot is in the past and cannot be booked.",
    };
  }

  // 1. Enough credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: you have ${balance} credit${
        balance === 1 ? "" : "s"
      }, but this session costs ${offer.creditCost}.`,
    };
  }

  // 3. Max 3 active (Booked) bookings
  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === "Booked"
  );
  if (activeBookings.length >= 3) {
    return {
      ok: false,
      error:
        "Booking limit reached: you already have 3 active (Booked) sessions. Complete or cancel one first.",
    };
  }

  // 4. Overlapping booked session
  const slotEndMs = slotStartMs + offer.duration * MIN_MS;
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTimeISO).getTime();
    const bEnd = bStart + b.duration * MIN_MS;
    return slotStartMs < bEnd && bStart < slotEndMs;
  });

  if (overlapping) {
    return {
      ok: false,
      error: `Time overlap: this slot conflicts with your existing booking "${overlapping.skillTitle}" (${overlapping.id}).`,
    };
  }

  const bookingId = generateBookingId(state.bookings);
  const nowISO = new Date(nowMs).toISOString();

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    category: offer.category,
    startTimeISO: slot.startTimeISO,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: "Booked",
    createdAtISO: nowISO,
    completedAtISO: null,
    cancelledAtISO: null,
    refundAmount: null,
    rated: false,
  };

  const newLedgerEntry = {
    id: `led-${bookingId}-book`,
    memberId: learnerId,
    dateISO: nowISO,
    type: "Booking",
    amount: -offer.creditCost,
    bookingId,
    note: `Booked: ${offer.title}`,
  };

  const nextState = {
    ...state,
    offers: state.offers.map((o) =>
      o.id !== offer.id
        ? o
        : {
            ...o,
            slots: o.slots.map((s) =>
              s.id !== slot.id ? s : { ...s, bookedByBookingId: bookingId }
            ),
          }
    ),
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
  };

  return { ok: true, state: nextState, booking: newBooking };
}

export function previewCancelRefund(booking, nowMs = Date.now()) {
  const startMs = new Date(booking.startTimeISO).getTime();
  const hoursBeforeStart = (startMs - nowMs) / HOUR_MS;
  const isFullRefund = hoursBeforeStart >= 2;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5);

  return {
    hoursBeforeStart,
    isFullRefund,
    refundAmount,
    policyLabel: isFullRefund
      ? "≥ 2 hours before start (100% refund)"
      : "< 2 hours before start (50% refund, rounded down)",
  };
}

export function cancelBooking(
  state,
  { bookingId, actorId },
  nowMs = getEffectiveNow(state)
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: "Booking not found." };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: "You can only cancel your own learner bookings." };
  }
  if (booking.status !== "Booked") {
    return {
      ok: false,
      error: `Cannot cancel a ${booking.status} session.`,
    };
  }

  const { refundAmount, isFullRefund } = previewCancelRefund(booking, nowMs);
  const nowISO = new Date(nowMs).toISOString();

  const refundEntry = {
    id: `led-${booking.id}-refund-${nowMs}`,
    memberId: actorId,
    dateISO: nowISO,
    type: "Refund",
    amount: refundAmount,
    bookingId: booking.id,
    note: isFullRefund
      ? `Full refund: ${booking.skillTitle}`
      : `50% late-cancel refund: ${booking.skillTitle}`,
  };

  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id !== booking.id
        ? b
        : {
            ...b,
            status: "Cancelled",
            cancelledAtISO: nowISO,
            refundAmount,
          }
    ),
    offers: state.offers.map((o) =>
      o.id !== booking.offerId
        ? o
        : {
            ...o,
            slots: o.slots.map((s) =>
              s.id !== booking.slotId && s.bookedByBookingId !== booking.id
                ? s
                : { ...s, bookedByBookingId: null }
            ),
          }
    ),
    ledger: [refundEntry, ...state.ledger],
  };

  return { ok: true, state: nextState, refundAmount, isFullRefund };
}

export function completeBooking(
  state,
  { bookingId, mentorId },
  nowMs = getEffectiveNow(state)
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: "Booking not found." };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: "Only the session mentor can complete this booking." };
  }
  if (booking.status === "Cancelled") {
    return { ok: false, error: "Cannot complete a Cancelled session." };
  }
  if (booking.status === "Completed") {
    return { ok: false, error: "This session is already marked as Completed." };
  }

  const startMs = new Date(booking.startTimeISO).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      error: "Cannot mark as Completed before the scheduled start time.",
    };
  }

  const nowISO = new Date(nowMs).toISOString();
  const earningEntry = {
    id: `led-${booking.id}-earn`,
    memberId: mentorId,
    dateISO: nowISO,
    type: "Earning",
    amount: booking.creditCost,
    bookingId: booking.id,
    note: `Completed: ${booking.skillTitle}`,
  };

  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id !== booking.id
        ? b
        : {
            ...b,
            status: "Completed",
            completedAtISO: nowISO,
          }
    ),
    ledger: [earningEntry, ...state.ledger],
  };

  return { ok: true, state: nextState, earnedCredits: booking.creditCost };
}

export function rateBooking(
  state,
  { bookingId, learnerId, stars },
  nowMs = getEffectiveNow(state)
) {
  const numericStars = Number(stars);
  if (!Number.isInteger(numericStars) || numericStars < 1 || numericStars > 5) {
    return { ok: false, error: "Rating must be a whole number from 1 to 5 stars." };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: "Booking not found." };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: "Only the learner can rate this session." };
  }
  if (booking.status !== "Completed") {
    return { ok: false, error: "You can only rate a Completed session." };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, error: "Associated offer was not found." };
  }

  if (booking.rated || offer.ratings.some((r) => r.bookingId === bookingId)) {
    return {
      ok: false,
      error: "You have already submitted a rating for this session.",
    };
  }

  const nowISO = new Date(nowMs).toISOString();
  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id !== booking.id ? b : { ...b, rated: true }
    ),
    offers: state.offers.map((o) =>
      o.id !== offer.id
        ? o
        : {
            ...o,
            ratings: [
              ...o.ratings,
              {
                bookingId: booking.id,
                learnerId,
                stars: numericStars,
                createdAtISO: nowISO,
              },
            ],
          }
    ),
  };

  return { ok: true, state: nextState };
}

export function validateOfferInput(
  { title, description, category, level, duration, creditCost, slotDateTimes },
  nowMs = Date.now()
) {
  const fieldErrors = {};

  const trimmedTitle = (title || "").trim();
  if (!trimmedTitle) {
    fieldErrors.title = "Skill title is required.";
  } else if (trimmedTitle.length < 3) {
    fieldErrors.title = "Title must be at least 3 characters.";
  } else if (trimmedTitle.length > 80) {
    fieldErrors.title = "Title must be 80 characters or fewer.";
  }

  const trimmedDesc = (description || "").trim();
  if (trimmedDesc.length > 260) {
    fieldErrors.description = "Description must be 260 characters or fewer.";
  }

  if (!CATEGORIES.includes(category)) {
    fieldErrors.category = "Select a valid skill category.";
  }

  if (!LEVELS.includes(level)) {
    fieldErrors.level = "Select a valid skill level.";
  }

  const numDuration = Number(duration);
  if (numDuration !== 30 && numDuration !== 60) {
    fieldErrors.duration = "Duration must be 30 or 60 minutes.";
  }

  const numCost = Number(creditCost);
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    fieldErrors.creditCost = "Credit cost must be a whole number from 1 to 5.";
  }

  const rawSlots = Array.isArray(slotDateTimes) ? slotDateTimes : [];
  if (rawSlots.length === 0) {
    fieldErrors.slots = "Add at least one future time slot.";
  } else {
    const seen = new Set();
    for (const s of rawSlots) {
      const ts = new Date(s).getTime();
      if (!s || Number.isNaN(ts)) {
        fieldErrors.slots = "All time slots must have a valid date and time.";
        break;
      }
      if (ts <= nowMs) {
        fieldErrors.slots = "Every time slot must be strictly in the future.";
        break;
      }
      if (seen.has(ts)) {
        fieldErrors.slots = "Remove duplicate time slots.";
        break;
      }
      seen.add(ts);
    }
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function createOffer(
  state,
  { mentorId, title, description, category, level, duration, creditCost, slotDateTimes },
  nowMs = getEffectiveNow(state)
) {
  const validation = validateOfferInput(
    { title, description, category, level, duration, creditCost, slotDateTimes },
    nowMs
  );

  if (!validation.valid) {
    const firstError = Object.values(validation.fieldErrors)[0];
    return {
      ok: false,
      error: firstError,
      fieldErrors: validation.fieldErrors,
    };
  }

  const offerId = `offer-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const sortedSlots = [...slotDateTimes]
    .map((dt) => new Date(dt).toISOString())
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    .map((iso, idx) => ({
      id: `${offerId}-slot-${idx + 1}`,
      startTimeISO: iso,
      bookedByBookingId: null,
    }));

  const newOffer = {
    id: offerId,
    mentorId,
    title: title.trim(),
    description:
      (description || "").trim() ||
      `Interactive ${duration}-minute ${level.toLowerCase()} ${category.toLowerCase()} session.`,
    category,
    level,
    duration: Number(duration),
    creditCost: Number(creditCost),
    slots: sortedSlots,
    ratings: [],
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}

export function createDevTestSession(
  state,
  { kind, learnerId },
  nowMs = getEffectiveNow(state)
) {
  // Finds an offer NOT owned by learnerId (or creates a quick slot on the first eligible offer)
  const targetOffer = state.offers.find((o) => o.mentorId !== learnerId);
  if (!targetOffer) {
    return { ok: false, error: "No eligible mentor offer found." };
  }

  const offsetMs =
    kind === "past_due"
      ? -15 * MIN_MS
      : kind === "soon_1h"
      ? 55 * MIN_MS
      : 5 * HOUR_MS;

  const startISO = new Date(nowMs + offsetMs).toISOString();
  const slotId = `dev-slot-${Date.now()}`;
  const bookingId = generateBookingId(state.bookings);
  const nowISO = new Date(nowMs).toISOString();

  const balance = getMemberBalance(state, learnerId);
  if (balance < targetOffer.creditCost) {
    return {
      ok: false,
      error: `Learner needs ${targetOffer.creditCost} credits to create dev session (has ${balance}).`,
    };
  }

  const newBooking = {
    id: bookingId,
    offerId: targetOffer.id,
    slotId,
    learnerId,
    mentorId: targetOffer.mentorId,
    skillTitle: targetOffer.title,
    category: targetOffer.category,
    startTimeISO: startISO,
    duration: targetOffer.duration,
    creditCost: targetOffer.creditCost,
    status: "Booked",
    createdAtISO: nowISO,
    completedAtISO: null,
    cancelledAtISO: null,
    refundAmount: null,
    rated: false,
  };

  const ledgerEntry = {
    id: `led-${bookingId}-book`,
    memberId: learnerId,
    dateISO: nowISO,
    type: "Booking",
    amount: -targetOffer.creditCost,
    bookingId,
    note: `Booked (Dev helper): ${targetOffer.title}`,
  };

  return {
    ok: true,
    booking: newBooking,
    state: {
      ...state,
      offers: state.offers.map((o) =>
        o.id !== targetOffer.id
          ? o
          : {
              ...o,
              slots: [
                ...o.slots,
                { id: slotId, startTimeISO: startISO, bookedByBookingId: bookingId },
              ],
            }
      ),
      bookings: [newBooking, ...state.bookings],
      ledger: [ledgerEntry, ...state.ledger],
    },
  };
}

export function getRecommendedOffers(state, memberId, nowMs = getEffectiveNow(state)) {
  const memberCategories = new Set(
    state.bookings
      .filter((b) => b.learnerId === memberId)
      .map((b) => b.category)
  );

  const candidates = state.offers.filter(
    (o) =>
      o.mentorId !== memberId && getOfferOpenSlots(o, nowMs).length > 0
  );

  const prioritized = candidates.filter((o) => memberCategories.has(o.category));
  const fallback = candidates.filter((o) => !memberCategories.has(o.category));

  const sortByRating = (a, b) =>
    getOfferAverageRating(b) - getOfferAverageRating(a);

  return [...prioritized.sort(sortByRating), ...fallback.sort(sortByRating)].slice(
    0,
    3
  );
}

export function getMentorLeaderboard(state) {
  return state.members
    .map((member) => {
      const completed = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === "Completed"
      );
      const earned = completed.reduce((sum, b) => sum + b.creditCost, 0);
      const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = memberOffers.flatMap((o) => o.ratings || []);
      const avgRating =
        allRatings.length > 0
          ? Number(
              (
                allRatings.reduce((sum, r) => sum + r.stars, 0) /
                allRatings.length
              ).toFixed(1)
            )
          : 0;
      return {
        member,
        completedCount: completed.length,
        earnedCredits: earned,
        avgRating,
        offerCount: memberOffers.length,
      };
    })
    .sort((a, b) => {
      if (b.completedCount !== a.completedCount) {
        return b.completedCount - a.completedCount;
      }
      if (b.avgRating !== a.avgRating) {
        return b.avgRating - a.avgRating;
      }
      return b.earnedCredits - a.earnedCredits;
    });
}

export function exportLedgerCsv(state, memberId) {
  const entries = getMemberLedger(state, memberId);
  const escape = (val) => {
    const str = String(val ?? "");
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = ["Date", "Type", "Amount", "Booking ID", "Note"].join(",");
  const rows = entries.map((e) =>
    [
      escape(e.dateISO),
      escape(e.type),
      escape(e.amount > 0 ? `+${e.amount}` : String(e.amount)),
      escape(e.bookingId || "-"),
      escape(e.note),
    ].join(",")
  );
  return [header, ...rows].join("\n");
}
