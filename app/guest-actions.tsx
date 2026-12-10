"use client";

import { useState, useSyncExternalStore } from "react";
import { calendarFile, googleCalendarLink, type CalendarDetails } from "./calendar";
import { useGuest } from "./guest";

type ActionLabels = {
  share: string; copy: string; copied: string; copyHint: string; print: string;
  calendar: string; googleCalendar: string; calendarHint: string;
};

type GuestActionsProps = {
  title: string;
  labels: ActionLabels;
  calendar: CalendarDetails | null;
  rsvp: { number: string; template: string; label: string; date: string; deadline: string | null } | null;
};

const subscribeToShare = () => () => {};
const supportsShare = () => typeof navigator.share === "function";
const serverShare = () => false;

export default function GuestActions({ title, labels, calendar, rsvp }: GuestActionsProps) {
  const { name } = useGuest();
  const canShare = useSyncExternalStore(subscribeToShare, supportsShare, serverShare);
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const message = rsvp?.template.replaceAll("{name}", () => name).replaceAll("{date}", () => rsvp.date);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy(url);
  }

  async function copy(url = window.location.href) {
    try {
      await navigator.clipboard.writeText(url);
      setManualCopy("");
      setStatus(labels.copied);
    } catch {
      setManualCopy(url);
      setStatus(labels.copyHint);
    }
  }

  function download() {
    if (!calendar) return;
    if (/WhatsApp/i.test(navigator.userAgent)) {
      setStatus(labels.calendarHint);
      setManualCopy(window.location.href);
      return;
    }
    const url = URL.createObjectURL(new Blob([calendarFile(calendar)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "baraat.ics";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="invitation-actions">
      {rsvp && message && (
        <div className="rsvp-action">
          <a className="stationery-button" href={"https://wa.me/" + rsvp.number + "?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">{rsvp.label}</a>
          {rsvp.deadline && <p className="details-note">{rsvp.deadline}</p>}
        </div>
      )}
      <div className="actions-row">
        {calendar && (
          <>
            <button className="stationery-button" type="button" onClick={download}>{labels.calendar}</button>
            <a className="stationery-button" href={googleCalendarLink(calendar)} target="_blank" rel="noopener noreferrer">{labels.googleCalendar}</a>
          </>
        )}
        {canShare && <button className="stationery-button" type="button" onClick={share}>{labels.share}</button>}
        <button className="stationery-button" type="button" onClick={() => copy()}>{labels.copy}</button>
        <button className="stationery-button" type="button" onClick={() => window.print()}>{labels.print}</button>
      </div>
      {status && <p className="details-note" role="status">{status}</p>}
      {manualCopy && <input className="copy-url" aria-label={labels.copyHint} value={manualCopy} readOnly onFocus={(event) => event.currentTarget.select()} />}
    </div>
  );
}
