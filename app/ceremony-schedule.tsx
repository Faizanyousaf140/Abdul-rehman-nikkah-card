import { formatLocalTime, type ScheduleEvent } from "../invitation";
import { Line, TimelineTrack } from "./motion";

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
      <Line as="h2" id="schedule-heading" className="script-title">{title}</Line>
      {date && <Line as="p" className="schedule-date"><time dateTime={date.iso}>{date.full}</time></Line>}
      <div className="timeline">
        <TimelineTrack />
        <ol className="timeline-events" role="list">
          {events.map((event) => {
            const time = formatLocalTime(event.time);
            return (
              <li className="timeline-event" key={event.id}>
                <Line as="span" className="timeline-time">
                  {time ? <time dateTime={`${date?.iso ?? ""}T${event.time}`}>{time}</time> : null}
                </Line>
                <span className="timeline-dot" aria-hidden="true" />
                <Line as="span" className="timeline-label">{event.label}</Line>
              </li>
            );
          })}
        </ol>
      </div>
      {events.some((event) => !formatLocalTime(event.time)) && <Line as="p" className="details-note">{pendingNote}</Line>}
    </>
  );
}
