// ─────────────────────────────────────────────────────────────────────────────
// Fill in every value in square brackets before sharing the invitation.
// Run `npm run check:ready` to list anything still missing.
// ─────────────────────────────────────────────────────────────────────────────
const details = {
  /** Full names, used in the invitation line: "Dr. AbdulRehman Shakeel with Khadija Mouzam". */
  groom: "Dr. AbdulRehman Shakeel",
  bride: "Khadija Mouzam",
  /** Short names, used on the cover, headings, countdown, calendar and link preview. */
  groomShort: "AbdulRehman",
  brideShort: "Khadija",
  city: "Faisalabad",
  mapsUrl: "https://maps.app.goo.gl/3nW1t6Aw42SaFbzT6",
  /** Shown one per line as "name  number"; each number is a tap-to-call link. */
  contacts: [
    { name: "M. Shakeel Qaiser (Adv)", phone: "0300-9656250" },
    { name: "Rana Subhan Shakeel (Adv)", phone: "0302-7007047" },
  ],
  /** Pakistan time, 24-hour HH:MM, e.g. "17:00". Used as the calendar end time. */
  endTime: "[END TIME]",
  /** The only web address used anywhere (page, canonical and preview image). */
  siteUrl: "https://dr-abdul-rehman-nikkah-card.vercel.app",
  /** "With Love From The Family" section at the end of the card. One name per entry. */
  family: {
    members: ["[FAMILY MEMBER NAMES]"],
    brothers: ["[BROTHERS' NAMES]"],
    sisters: ["[SISTERS' NAMES]"],
  },
  /** Scroll animations stay off until approved ("go"). */
  animations: true,
};

const firstLetter = (name: string) => name.match(/\p{L}/u)?.[0]?.toUpperCase() ?? "";

const couple = {
  groom: details.groom,
  bride: details.bride,
  groomShort: details.groomShort,
  brideShort: details.brideShort,
  initials: [firstLetter(details.groomShort), firstLetter(details.brideShort)] as const,
};

type Ceremony = {
  label: string;
  date: string | null;
  time: string | null;
  endTime: string | null;
  /** Exact start instant, used by the countdown for every guest worldwide. */
  startsAt: string;
  timezone: string;
  venueName: string | null;
  city: string;
  addressLines: string[];
  fullAddress: string | null;
  mapsUrl: string | null;
};

export type ScheduleEvent = {
  id: string;
  label: string;
  time: string | null;
};

type UrduCopy = {
  title?: string;
  blessing?: string;
  message?: string;
  personalMessage?: string;
  greeting?: string;
  schedule?: Record<string, string>;
};

type Rsvp = {
  whatsappNumber: string | null;
  deadlineDate: string | null;
  buttonLabel: string;
  messageTemplate: string | null;
};

type Nasheed = {
  title: string;
  artist: string;
  sources: readonly string[];
};

const isMissing = (value: string) => !value.trim() || /\[[^\]]*\]/.test(value);
// A detail still in [brackets] is left out of the page instead of being shown to guests.
const addressLines = ["Hakeem House", "Umer Street #7, 208 Chak Road", ["Kashmir Pul", "Canal Road", details.city].filter((part) => !isMissing(part)).join(", ")];

const ceremony: Ceremony = {
  label: "Nikkah",
  date: "2026-12-25",
  time: "14:00",
  endTime: details.endTime,
  startsAt: "2026-12-25T14:00:00+05:00",
  timezone: "Asia/Karachi",
  venueName: addressLines[0],
  city: details.city,
  addressLines: addressLines.slice(1),
  fullAddress: addressLines.slice(1).join(", "),
  mapsUrl: details.mapsUrl,
};

const schedule: ScheduleEvent[] = [
  { id: "nikkah", label: "Nikkah", time: "14:00" },
  { id: "lunch", label: "Lunch", time: "15:00" },
];

const rsvp: Rsvp = {
  whatsappNumber: null,
  deadlineDate: null,
  buttonLabel: "Confirm your attendance",
  messageTemplate: null,
};

export const invitation = {
  siteUrl: details.siteUrl,
  couple,
  animations: details.animations,
  /** Each host invites separately: grandmother first, then the parents. */
  hosts: [
    { name: "Mrs. Hakeem M. Aslam Shams", invite: "cordially invites you to the Nikkah ceremony of her beloved grandson" },
    { name: "Mr. & Mrs. Muhammad Shakeel Qaiser (Advocate)", invite: "cordially invite you to the Nikkah ceremony of their beloved son" },
  ],
  hostsJoiner: "and",
  title: "Nikkah Invitation",
  tagline: "Two hearts, one journey, written by Allah",
  bismillah: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
  verse: {
    arabic: "وَجَعَلَ بَيْنَكُم مَّوَدَّةًۭ وَرَحْمَةً",
    translation: "And He placed between you affection and mercy.",
    reference: "Surah Ar-Rum (30:21)",
  },
  blessing: "With the blessings of Almighty Allah,",
  namesJoiner: "with",
  personalMessage: "Join us for a day filled with love, happiness and blessings.",
  closing: "Hope to see you there, Insha'Allah",
  family: {
    title: "With Love From The Family",
    groups: [
      { label: "Family Members", names: details.family.members },
      { label: "Brothers", names: details.family.brothers },
      { label: "Sisters", names: details.family.sisters },
    ].map((group) => ({ ...group, names: group.names.filter((name) => !isMissing(name)) })),
  },
  contact: {
    label: "For further information, please contact:",
    people: details.contacts,
  },
  ceremony,
  schedule,
  scheduleTitle: "Schedule of Events",
  scheduleNote: "The schedule times will be shared once confirmed.",
  venueTitle: "Location",
  dateTitle: "Save the Date",
  scrollCue: "Scroll down",
  certificate: {
    arabicLine: null as string | null,
    time: "Time", venue: "Venue",
  },
  scratchDate: {
    label: "Scratch each tile to reveal the date",
    keyboardLabel: "Show date",
    captions: { day: "Day", month: "Month", year: "Year" },
    pending: "The date will be shared once confirmed.",
  },
  countdown: {
    units: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" },
    done: "Today is the day",
    label: `Until the Nikkah of ${details.groomShort} & ${details.brideShort}`,
  },
  location: {
    directions: "View Location",
    pending: "The location link will be shared soon.",
  },
  openLabel: "Tap to open",
  nasheed: {
    title: "Wedding",
    artist: "Muhammad Al Muqit",
    sources: ["/audio/nasheed.mp3"],
  } as Nasheed | null,
  soundLabels: { play: "Play music", mute: "Mute music" },
  greeting: "Dear {name} & Family",
  urdu: null as UrduCopy | null,
  rsvp,
  guestMessageTemplate: null as string | null,
  actions: {
    share: "Share invitation",
    copy: "Copy link",
    copied: "Invitation link copied.",
    copyHint: "Select and copy the invitation link.",
    print: "Print or save as PDF",
    calendar: "Add to calendar",
    googleCalendar: "Google Calendar",
    calendarHint: "Open this invitation in your browser to download the calendar file.",
    rsvpDeadline: "Please reply by {date}",
  },
};

/** Short names: "AbdulRehman & Khadija". */
export const coupleNames = `${couple.groomShort} & ${couple.brideShort}`;
/** Full names: "Dr. AbdulRehman Shakeel and Khadija Mouzam". */
export const fullCoupleNames = `${couple.groom} and ${couple.bride}`;
export const pageTitle = `${coupleNames} | ${invitation.title}`;

/** True when a value still contains a [PLACEHOLDER]. */
export const isPlaceholder = (value: string | null | undefined) => !value?.trim() || /\[[^\]]*\]/.test(value);

/** The configured https origin, or null while it is still a placeholder. */
export function siteOrigin(value = invitation.siteUrl) {
  if (isPlaceholder(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

export function formatCeremonyDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }

  const formatter = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));

  return {
    iso: value,
    full: `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`,
    weekday: parts.weekday,
    day: parts.day,
    month: parts.month,
    year: parts.year,
  };
}

export const ceremonyDate = formatCeremonyDate(ceremony.date);

export function formatLocalTime(value: string | null) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function daysUntil(date: string, now: Date, timezone = ceremony.timezone) {
  const fields = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const parts = Object.fromEntries(fields.map(({ type, value }) => [type, value]));
  const today = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  return (Date.parse(date) - today) / 86_400_000;
}

export function telHref(phone: string) {
  if (isPlaceholder(phone)) return null;
  const digits = phone.replace(/[^\d+]/g, "").replace(/^0/, "+92");
  return digits.replace(/\D/g, "").length >= 7 ? `tel:${digits}` : null;
}

export function validatedMapsUrl(value: string | null) {
  if (!value || isPlaceholder(value)) return null;
  try {
    const url = new URL(value);
    const isGoogleMaps = url.hostname === "maps.app.goo.gl"
      || url.hostname === "maps.google.com"
      || (url.hostname === "goo.gl" && url.pathname.startsWith("/maps"))
      || (["www.google.com", "google.com"].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname));
    return url.protocol === "https:" && isGoogleMaps && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
