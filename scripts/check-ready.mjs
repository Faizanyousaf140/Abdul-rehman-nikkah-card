import { formatCeremonyDate, formatLocalTime, invitation, isPlaceholder, siteOrigin, telHref, validatedMapsUrl } from "../invitation.ts";

const { ceremony, schedule, contact, couple, hosts, family, rsvp, nasheed, guestMessageTemplate } = invitation;
const filled = (value) => !isPlaceholder(value);
const checks = [
  ["Groom name", filled(couple.groom) && filled(couple.groomShort), true],
  ["Bride name", filled(couple.bride) && filled(couple.brideShort), true],
  ...hosts.map(({ name, invite }) => ["Host: " + name, filled(name) && filled(invite), true]),
  ["Real web address (https://...)", siteOrigin(), true],
  ["Event date (YYYY-MM-DD)", formatCeremonyDate(ceremony.date), true],
  ["Start time (HH:MM)", formatLocalTime(ceremony.time), true],
  ["End time after the start (HH:MM, Pakistan time)", formatLocalTime(ceremony.endTime) && ceremony.endTime > ceremony.time, true],
  ["Countdown start instant", Number.isFinite(Date.parse(ceremony.startsAt)), true],
  ["Venue name", filled(ceremony.venueName), true],
  ["City in the venue address", filled(ceremony.city), true],
  ["Google Maps link", validatedMapsUrl(ceremony.mapsUrl), true],
  ["Contact name and phone number", contact.people.length > 0, true],
  ...contact.people.map(({ name, phone }) => ["Contact: " + name, filled(name) && telHref(phone), true]),
  ...schedule.map(({ label, time }) => [label + " time", formatLocalTime(time), true]),
  ...family.groups.map(({ label, names }) => ["Family section: " + label, names.length > 0 && names.every(filled), true]),
  ["RSVP WhatsApp number", /^92\d{10}$/.test(rsvp.whatsappNumber ?? ""), false],
  ["Approved RSVP message", rsvp.messageTemplate && filled(rsvp.messageTemplate), false],
  ["Approved guest-message template", guestMessageTemplate && filled(guestMessageTemplate), false],
  ["Music file and artist details", nasheed?.sources.length && filled(nasheed.artist), false],
];

const pending = checks.filter(([, value]) => !value);
if (pending.length) {
  console.log("Pending invitation details");
  for (const [label, , required] of pending) console.log("- " + label + (required ? " (required)" : " (optional)"));
} else {
  console.log("Every listed invitation detail is configured.");
}
if (pending.length && !pending.some(([, , required]) => required)) console.log("All required invitation details are configured.");

const start = Date.parse(ceremony.startsAt);
if (Number.isFinite(start)) {
  const days = (start - Date.now()) / 86_400_000;
  if (days < 0) console.warn("The Nikkah start time has passed.");
  else if (days < 7) console.warn("The Nikkah is fewer than seven days away.");
}
if (pending.some(([, , required]) => required)) process.exitCode = 1;
