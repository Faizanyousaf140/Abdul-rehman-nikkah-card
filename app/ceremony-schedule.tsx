"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatLocalTime, type ScheduleEvent } from "../invitation";
import { GuestText } from "./guest";

type CeremonyScheduleProps = {
  events: ScheduleEvent[];
  date: { iso: string; full: string } | null;
  title: string;
  pendingNote: string;
  urdu?: Record<string, string>;
};

export default function CeremonySchedule({ events, date, title, pendingNote, urdu }: CeremonyScheduleProps) {
  const flowRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeEvent, setActiveEvent] = useState(0);

  useEffect(() => {
    const flow = flowRef.current;
    const panel = panelRef.current;
    if (!flow || !panel || events.length < 2) return;

    flow.setAttribute("data-sequenced", "");
    let frame = 0;

    const update = () => {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        const stickyTop = Number.parseFloat(getComputedStyle(panel).top);
        const scrolled = stickyTop - flow.getBoundingClientRect().top;
        const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        // Tall viewports can reach the page end before the timeline unpins.
        const travel = Math.min(flow.offsetHeight - panel.offsetHeight, scrolled + remaining);
        if (travel <= 0) return;
        const progress = scrolled / travel;
        const next = Math.round(progress * (events.length - 1));
        setActiveEvent(Math.min(events.length - 1, Math.max(0, next)));
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      flow.removeAttribute("data-sequenced");
    };
  }, [events.length]);

  if (events.length === 0) return null;

  return (
    <section className="schedule" aria-labelledby="schedule-heading">
      <div className="schedule-flow" ref={flowRef} style={{ "--schedule-steps": events.length - 1 } as CSSProperties}>
        <div className="schedule-panel" ref={panelRef}>
          <h4 id="schedule-heading" className="small-heading">{title}</h4>
          {date && <time className="schedule-date" dateTime={date.iso}>{date.full}</time>}
          <ol className="schedule-list" role="list">
            {events.map((event, index) => {
              const time = formatLocalTime(event.time);
              return (
                <li className="schedule-event" key={event.id} data-event={event.id} data-active={index === activeEvent}>
                  <span className="schedule-marker" aria-hidden="true" />
                  <span className="schedule-event-label"><GuestText english={event.label} urdu={urdu?.[event.id]} /></span>
                  {time && <span className="schedule-event-time">{time}</span>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {events.some((event) => !formatLocalTime(event.time)) && <p className="details-note">{pendingNote}</p>}
    </section>
  );
}
