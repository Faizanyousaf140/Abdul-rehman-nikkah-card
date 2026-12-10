import { daysUntil, formatCeremonyDate, formatLocalTime, invitation, validatedMapsUrl } from "../invitation.ts";

const { ceremony, schedule, contact, rsvp, bismillah, certificate, urdu, nasheed, guestMessageTemplate } = invitation;
const filled = (value) => Boolean(value?.trim() && !/^\[.*\]$/.test(value.trim()));
const checks = [
  ["Confirmed event date (YYYY-MM-DD)", formatCeremonyDate(ceremony.date), true],
  ["Confirmed event start time (HH:MM)", formatLocalTime(ceremony.time), true],
  ["Confirmed end time after the start (HH:MM)", formatLocalTime(ceremony.endTime) && ceremony.endTime > ceremony.time, true],
  ["Venue name", filled(ceremony.venueName), true],
  ["Full venue address", filled(ceremony.fullAddress), true],
  ["Google Maps link", validatedMapsUrl(ceremony.mapsUrl), true],
  ["Contact name", filled(contact.name), true],
  ["Pakistani mobile contact number", /^03\d{9}$/.test(contact.phone.replace(/\D/g, "")), true],
  ...schedule.map(({ label, time }) => [label + " time", formatLocalTime(time), true]),
  ["RSVP WhatsApp number", /^92\d{10}$/.test(rsvp.whatsappNumber ?? ""), false],
  ["RSVP deadline", formatCeremonyDate(rsvp.deadlineDate), false],
  ["Approved RSVP message", filled(rsvp.messageTemplate), false],
  ["Approved guest-message template", filled(guestMessageTemplate), false],
  ["Approved Bismillah text", filled(bismillah), false],
  ["Approved certificate Arabic line", filled(certificate.arabicLine), false],
  ["Approved Urdu invitation copy", urdu && Object.values(urdu).some(Boolean), false],
  ["Approved nasheed and artist details", nasheed?.sources.length && filled(nasheed.artist), false],
];

const pending = checks.filter(([, value]) => !value);
if (pending.length) {
  console.log("Pending invitation details");
  for (const [label, , required] of pending) {
    console.log("- " + label + (required ? " (required)" : " (optional)"));
  }
} else {
  console.log("Every listed invitation detail is configured.");
}

if (pending.length && !pending.some(([, , required]) => required)) console.log("All required invitation details are configured.");

if (formatCeremonyDate(ceremony.date)) {
  const count = daysUntil(ceremony.date, new Date());
  if (count < 0) console.warn("The event date has passed in " + ceremony.timezone + ".");
  else if (count < 7) console.warn("The event is fewer than seven days away in " + ceremony.timezone + ".");
}
if (pending.some(([, , required]) => required)) process.exitCode = 1;
