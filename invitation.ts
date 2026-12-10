const couple = {
  groom: "Raza",
  bride: "Zunaira",
  initials: ["R", "Z"] as const,
};

type Ceremony = {
  label: string;
  date: string | null;
  time: string | null;
  endTime: string | null;
  timezone: string;
  venueName: string | null;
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

const ceremony: Ceremony = {
  label: "Baraat & Nikah Celebration",
  date: "2027-03-19",
  time: "20:00",
  endTime: "22:00",
  timezone: "Asia/Karachi",
  venueName: "Kareem Palace Marquee",
  fullAddress: "Satyana Road, Faisalabad",
  mapsUrl: "https://maps.app.goo.gl/oG5Jc3ttTyqJJHWFA?g_st=iw",
};

const schedule: ScheduleEvent[] = [
  { id: "arrival", label: "Arrival of Guests", time: ceremony.time },
  { id: "dinner", label: "Dinner", time: "21:00" },
  { id: "rukhsati", label: "Rukhsati", time: ceremony.endTime },
];

const rsvp: Rsvp = {
  whatsappNumber: null,
  deadlineDate: null,
  buttonLabel: "Confirm your attendance",
  messageTemplate: null,
};

export const invitation = {
  couple,
  hosts: "Mr. & Mrs. Muhammad Tanveer",
  title: "Baraat Invitation",
  bismillah: "BISMILLAHIR RAHMANIR RAHEEM",
  verse: {
    arabic: "وَجَعَلَ بَيْنَكُم مَّوَدَّةًۭ وَرَحْمَةً",
    translation: "And He placed between you affection and mercy.",
    reference: "Surah Ar-Rum (30:21)",
  },
  blessing: "With the blessings of Almighty Allah,",
  message: "cordially invite you to celebrate the Marriage Ceremony of their beloved daughter",
  namesJoiner: "with",
  personalMessage: "Join us for a celebration filled with love, happiness, and blessings.",
  contact: {
    label: "For further information, please contact:",
    phone: "0300-7281820",
    name: "Muhammad Tanveer",
  },
  ceremony,
  schedule,
  scheduleTitle: "Schedule of Events",
  scheduleNote: "The schedule times will be shared once confirmed.",
  certificate: {
    arabicLine: null as string | null,
    time: "Time", venue: "Venue",
  },
  scratchDate: {
    label: "Scratch to reveal the date",
    keyboardLabel: "Show date",
    pending: "The date will be shared once confirmed.",
    countdownToday: "Today, InshaAllah",
    countdown: "{days} days to go",
  },
  location: {
    directions: "View Location",
    pending: "The venue and directions will be shared once confirmed.",
  },
  openLabel: "Open invitation",
  scrollLabel: "Read the invitation",
  nasheed: {
    title: "Wedding",
    artist: "Muhammad Al Muqit",
    sources: ["/audio/wedding-nasheed.m4a", "/audio/wedding-nasheed.mp3"],
  } as Nasheed | null,
  soundLabels: { play: "Play nasheed", mute: "Mute nasheed" },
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

export const coupleNames = `${couple.groom} & ${couple.bride}`;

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
    full: formatter.format(date),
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

export function validatedMapsUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const isGoogleMaps = url.hostname === "maps.app.goo.gl"
      || url.hostname === "maps.google.com"
      || (url.hostname === "www.google.com" && /^\/maps(?:\/|$)/.test(url.pathname));
    return url.protocol === "https:" && isGoogleMaps && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
