import Image from "next/image";
import { ceremonyDate, coupleNames, formatCeremonyDate, formatLocalTime, invitation, validatedMapsUrl } from "../invitation";
import type { CalendarDetails } from "./calendar";
import CeremonySchedule from "./ceremony-schedule";
import { GuestGreeting, GuestText } from "./guest";
import GuestActions from "./guest-actions";
import InvitationEntrance from "./invitation-entrance";
import ScratchDate from "./scratch-date";
import { Monogram, Ornament } from "./stationery-art";

function PaperFrame() {
  return (
    <>
      <div className="card-frame" aria-hidden="true" />
      <div className="card-arch" aria-hidden="true" />
      <div className="card-corner card-corner-top" aria-hidden="true" />
      <div className="card-corner card-corner-bottom" aria-hidden="true" />
      <Image className="floral floral-top" src="/art/rose-corner.webp" width={720} height={720} alt="" sizes="(max-width: 540px) 33vw, 235px" />
      <Image className="floral floral-bottom" src="/art/rose-corner.webp" width={720} height={720} alt="" sizes="(max-width: 540px) 33vw, 235px" />
    </>
  );
}

function CeremonyDate() {
  const { scratchDate, ceremony } = invitation;
  const date = ceremonyDate;
  if (!date) return <p className="details-note date-pending">{scratchDate.pending}</p>;

  return (
    <div className="date-composition">
      <ScratchDate
        label={scratchDate.label}
        keyboardLabel={scratchDate.keyboardLabel}
        countdown={{ date: date.iso, timezone: ceremony.timezone, today: scratchDate.countdownToday, template: scratchDate.countdown }}
      >
        <time className="ceremony-date" dateTime={date.iso}>
          <span className="sr-only">{date.full}</span>
          <span className="date-grid" aria-hidden="true">
            <span className="date-side">{date.weekday}</span>
            <span className="date-day">{date.day}</span>
            <span className="date-side">{date.month}</span>
          </span>
          <span className="date-year" aria-hidden="true">{date.year}</span>
        </time>
      </ScratchDate>
    </div>
  );
}

function CeremonyDetails() {
  const { ceremony, certificate, location, schedule, scheduleTitle, scheduleNote, urdu, couple } = invitation;
  const mapsUrl = validatedMapsUrl(ceremony.mapsUrl);
  const startTime = formatLocalTime(ceremony.time);
  const endTime = formatLocalTime(ceremony.endTime);
  const timeRange = startTime && (
    <span className="ceremony-time-range">{startTime}{endTime && ` – ${endTime}`}</span>
  );
  const rows = [
    { label: certificate.time, value: timeRange },
    { label: certificate.venue, value: [ceremony.venueName, ceremony.fullAddress].filter(Boolean).join("\n") },
  ].filter(({ value }) => value);

  return (
    <section className="certificate" aria-labelledby="details-heading" data-scroll-reveal>
      <Monogram className="certificate-mark" initials={couple.initials} />
      <h3 className="section-heading" id="details-heading">{ceremony.label}</h3>
      {certificate.arabicLine && <p className="certificate-arabic" lang="ar" dir="rtl">{certificate.arabicLine}</p>}
      <dl className="certificate-rows">
        {rows.map(({ label, value }, index) => (
          <div className="certificate-row" key={label} style={{ "--row-delay": index * 95 + "ms" } as React.CSSProperties}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <CeremonySchedule events={schedule} date={ceremonyDate} title={scheduleTitle} pendingNote={scheduleNote} urdu={urdu?.schedule} />
      {mapsUrl ? (
        <a className="directions" href={mapsUrl} target="_blank" rel="noopener noreferrer">
          {location.directions}<span aria-hidden="true">↗</span>
        </a>
      ) : (
        <p className="details-note">{location.pending}</p>
      )}
    </section>
  );
}

function getCalendarDetails(): CalendarDetails | null {
  const { ceremony, personalMessage } = invitation;
  if (!ceremonyDate || !ceremony.time || !formatLocalTime(ceremony.time) || !ceremony.venueName || !ceremony.fullAddress) return null;
  return {
    date: ceremonyDate.iso, time: ceremony.time, endTime: formatLocalTime(ceremony.endTime) ? ceremony.endTime : null, timezone: ceremony.timezone,
    title: ceremony.label + " of " + coupleNames,
    location: [ceremony.venueName, ceremony.fullAddress].join(", "),
    description: personalMessage,
  };
}

export default function InvitationPage() {
  const { couple, title, verse, blessing, hosts, message, namesJoiner, personalMessage, contact, bismillah, urdu, greeting, openLabel, scrollLabel, nasheed, soundLabels, actions, rsvp } = invitation;
  const phone = contact.phone.replace(/[^\d+]/g, "").replace(/^0/, "+92");
  const deadline = formatCeremonyDate(rsvp.deadlineDate);
  const reply = rsvp.whatsappNumber && /^92\d{10}$/.test(rsvp.whatsappNumber) && rsvp.messageTemplate
    ? { number: rsvp.whatsappNumber, template: rsvp.messageTemplate, label: rsvp.buttonLabel, date: ceremonyDate?.full ?? "", deadline: deadline ? actions.rsvpDeadline.replace("{date}", deadline.full) : null }
    : null;

  return (
    <InvitationEntrance title={title} groom={couple.groom} bride={couple.bride} openLabel={openLabel} scrollLabel={scrollLabel}
      initials={couple.initials} nasheed={nasheed} soundLabels={soundLabels}>
      <article id="invitation" className="invitation-card invitation-sheet" aria-labelledby="invitation-heading" tabIndex={-1} data-scroll-reveal>
        <PaperFrame />
        <div className="invitation-content">
          <GuestGreeting english={greeting} urdu={urdu?.greeting} />
          <figure className="verse">
            <p className="bismillah" lang="ar-Latn">{bismillah}</p>
            <blockquote>
              <p className="verse-arabic" lang="ar" dir="rtl">{verse.arabic}</p>
              <p className="verse-translation">“{verse.translation}”</p>
            </blockquote>
            <figcaption>{verse.reference}</figcaption>
          </figure>
          <Ornament />

          <header className="invitation-header">
            <h2 id="invitation-heading" className="small-heading" tabIndex={-1}><GuestText english={title} urdu={urdu?.title} /></h2>
            <p className="invitation-copy"><GuestText english={blessing} urdu={urdu?.blessing} /></p>
            <p className="invitation-hosts">{hosts}</p>
            <p className="invitation-copy host-invitation"><GuestText english={message} urdu={urdu?.message} /></p>
            <p className="couple-names">
              <span className="name-foil">{couple.bride}</span>{" "}
              <span className="names-joiner">{namesJoiner}</span>{" "}
              <span className="name-foil">{couple.groom}</span>
            </p>
            <p className="invitation-copy"><GuestText english={personalMessage} urdu={urdu?.personalMessage} /></p>
          </header>

          <CeremonyDate />
          <CeremonyDetails />
          <Ornament />
          <footer className="closing">
            <p className="invitation-copy">{contact.label}</p>
            <address className="contact-line">
              <span className="contact-name">{contact.name}</span>{" "}
              <a className="contact-phone" href={`tel:${phone}`}>{contact.phone}</a>
            </address>
            <GuestActions title={title + " | " + coupleNames} labels={actions} calendar={getCalendarDetails()} rsvp={reply} />
          </footer>
        </div>
      </article>
    </InvitationEntrance>
  );
}
