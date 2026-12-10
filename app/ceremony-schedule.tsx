import { formatLocalTime, type ScheduleEvent } from "../invitation";
import { GoldLineDown, Line } from "./motion";

type CeremonyScheduleProps = {
  events: ScheduleEvent[];
  date: { iso: string; full: string } | null;
  title: string;
  pendingNote: string;
};

export default function CeremonySchedule({ events, date, title, pendingNote }: CeremonyScheduleProps) {
  if (events.length === 0) return null;

  return (
    <>
      <Line as="h2" id="schedule-heading" className="small-heading">{title}</Line>
      {date && <Line as="p" className="schedule-date"><time dateTime={date.iso}>{date.full}</time></Line>}
      <ol className="schedule-list" role="list">
        {events.map((event, index) => {
          const time = formatLocalTime(event.time);
          return (
            <li className="schedule-event" key={event.id}>
              {time && <Line as="span" className="schedule-event-time"><time dateTime={`${date?.iso ?? ""}T${event.time}`}>{time}</time></Line>}
              <Line as="span" className="schedule-event-label">{event.label}</Line>
              {index < events.length - 1 && <GoldLineDown className="schedule-connector" />}
            </li>
          );
        })}
      </ol>
      {events.some((event) => !formatLocalTime(event.time)) && <Line as="p" className="details-note">{pendingNote}</Line>}
    </>
  );
}
