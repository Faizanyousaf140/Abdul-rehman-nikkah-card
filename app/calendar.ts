export type CalendarDetails = {
  date: string;
  time: string;
  endTime?: string | null;
  timezone: string;
  title: string;
  location: string;
  description: string;
};

const escaped = (value: string) => value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n").replace(/([;,])/g, "\\$1");
const calendarTimestamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function foldLine(line: string) {
  let bytes = 0;
  let result = "";
  const encoder = new TextEncoder();
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += character;
    bytes += length;
  }
  return result;
}

export function calendarStart({ date, time, timezone }: CalendarDetails) {
  // This invitation's scheduled times use Pakistan Standard Time.
  if (timezone !== "Asia/Karachi") throw new Error("The invitation timezone must be Asia/Karachi.");
  return calendarTimestamp(new Date(date + "T" + time + ":00+05:00"));
}

export function calendarFile(details: CalendarDetails, now = new Date()) {
  const end = details.endTime && calendarStart({ ...details, time: details.endTime });
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nikkah Invitation//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", "UID:nikkah-" + details.date + "-" + details.time.replace(":", "") + "@invitation",
    "DTSTAMP:" + calendarTimestamp(now), "DTSTART:" + calendarStart(details),
    ...(end ? ["DTEND:" + end] : []),
    "SUMMARY:" + escaped(details.title), "LOCATION:" + escaped(details.location),
    "DESCRIPTION:" + escaped(details.description), "BEGIN:VALARM", "TRIGGER:-P1D",
    "ACTION:DISPLAY", "DESCRIPTION:" + escaped(details.title), "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].map(foldLine).join("\r\n") + "\r\n";
}

export function googleCalendarLink(details: CalendarDetails) {
  const start = calendarStart(details);
  const end = details.endTime ? calendarStart({ ...details, time: details.endTime }) : start;
  const query = new URLSearchParams({
    action: "TEMPLATE", text: details.title, dates: start + "/" + end, ctz: details.timezone,
    details: details.description, location: details.location,
  });
  return "https://calendar.google.com/calendar/render?" + query.toString();
}
