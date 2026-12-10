import { Fragment } from "react";
import { ceremonyDate, coupleNames, formatCeremonyDate, formatLocalTime, invitation, isPlaceholder, pageTitle, telHref, validatedMapsUrl } from "../invitation";
import type { CalendarDetails } from "./calendar";
import CeremonySchedule from "./ceremony-schedule";
import Countdown from "./countdown";
import InvitationShell from "./cover";
import { GuestGreeting } from "./guest";
import GuestActions from "./guest-actions";
import { ArchWindow, DrawnBorder, GoldRule, Line, ParallaxRose, Petals, ScrollProgress, Section, ShiningNames, VerseWords } from "./motion";
import ScratchDate from "./scratch-date";
import { Ornament } from "./stationery-art";

function PaperFrame() {
  return (
    <>
      <div className="card-frame" aria-hidden="true" />
      <div className="card-arch" aria-hidden="true" />
      <div className="card-corner card-corner-top" aria-hidden="true" />
      <div className="card-corner card-corner-bottom" aria-hidden="true" />
      <ParallaxRose position="top" />
      <ParallaxRose position="bottom" />
    </>
  );
}

function CeremonyDate() {
  const { scratchDate } = invitation;
  const date = ceremonyDate;
  if (!date) return <p className="details-note date-pending">{scratchDate.pending}</p>;

  return (
    <ScratchDate label={scratchDate.label} keyboardLabel={scratchDate.keyboardLabel}>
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
  );
}

function getCalendarDetails(): CalendarDetails | null {
  const { ceremony, personalMessage } = invitation;
  if (!ceremonyDate || !ceremony.time || !formatLocalTime(ceremony.time) || !ceremony.venueName || !ceremony.fullAddress) return null;
  return {
    date: ceremonyDate.iso, time: ceremony.time, endTime: formatLocalTime(ceremony.endTime) ? ceremony.endTime : null, timezone: ceremony.timezone,
    title: `${ceremony.label} of ${coupleNames}`,
    location: [ceremony.venueName, ceremony.fullAddress].join(", "),
    description: personalMessage,
  };
}

export default function InvitationPage() {
  const {
    couple, title, tagline, verse, blessing, hosts, hostsJoiner, namesJoiner, personalMessage, closing, contact, bismillah,
    greeting, urdu, openLabel, nasheed, soundLabels, actions, rsvp, ceremony, schedule, scheduleTitle, scheduleNote,
    venueTitle, location, countdown, family,
  } = invitation;
  const familyGroups = family.groups.filter((group) => group.names.some((name) => name.trim()));
  const phone = telHref(contact.phone);
  const hasContactName = !isPlaceholder(contact.name);
  const mapsUrl = validatedMapsUrl(ceremony.mapsUrl);
  const deadline = formatCeremonyDate(rsvp.deadlineDate);
  const reply = rsvp.whatsappNumber && /^92\d{10}$/.test(rsvp.whatsappNumber) && rsvp.messageTemplate
    ? { number: rsvp.whatsappNumber, template: rsvp.messageTemplate, label: rsvp.buttonLabel, date: ceremonyDate?.full ?? "", deadline: deadline ? actions.rsvpDeadline.replace("{date}", deadline.full) : null }
    : null;

  return (
    <InvitationShell kicker={title} groom={couple.groomShort} bride={couple.brideShort} date={ceremonyDate?.full ?? null} openLabel={openLabel}
      nasheed={nasheed} soundLabels={soundLabels}>
      <ScrollProgress />
      <div className="card-presentation">
        <article className="invitation-card" aria-labelledby="hero-heading">
          <PaperFrame />
          <div className="invitation-content">
            {/* 1. Couple names and intro (animates once the cover has opened) */}
            <Section className="hero" waitForCover aria-labelledby="hero-heading">
              <Petals />
              <GuestGreeting english={greeting} urdu={urdu?.greeting} />
              <Line as="p" className="small-heading hero-kicker">{title}</Line>
              <ShiningNames className="hero-names" id="hero-heading">
                <span className="name-foil">{couple.groomShort}</span>
                <span className="hero-ampersand">&amp;</span>
                <span className="name-foil">{couple.brideShort}</span>
              </ShiningNames>
              <Line as="p" className="hero-tagline">{tagline}</Line>
              <GoldRule />
            </Section>

            {/* 2. Verse */}
            <Section className="verse" aria-label={verse.reference}>
              <Line as="p" className="bismillah" lang="ar-Latn">{bismillah}</Line>
              <blockquote>
                <VerseWords className="verse-arabic" text={verse.arabic} />
                <Line as="p" className="verse-translation">“{verse.translation}”</Line>
              </blockquote>
              <Line as="p" className="verse-reference">{verse.reference}</Line>
            </Section>

            {/* 3. Invitation text, inside the growing arch window */}
            <Section className="invitation-text" aria-label={title}>
              <ArchWindow>
                <Line as="p" className="invitation-copy">{blessing}</Line>
                {hosts.map((host, index) => (
                  <Fragment key={host.name}>
                    {index > 0 && <Line as="p" className="hosts-joiner">{hostsJoiner}</Line>}
                    <Line as="p" className="invitation-hosts">{host.name}</Line>
                    <Line as="p" className="invitation-copy host-invitation">{host.invite}</Line>
                  </Fragment>
                ))}
                <p className="couple-names">
                  <Line as="span" innerClassName="name-foil">{couple.groom}</Line>
                  <Line as="span" className="names-joiner">{namesJoiner}</Line>
                  <Line as="span" innerClassName="name-foil">{couple.bride}</Line>
                </p>
                <Line as="p" className="invitation-copy">{personalMessage}</Line>
              </ArchWindow>
            </Section>

            {/* 4. Date with scratch reveal */}
            <Section className="date-section" aria-label={invitation.scratchDate.label}>
              <GoldRule />
              <Line as="div" className="date-composition"><CeremonyDate /></Line>
            </Section>

            {/* 5. Countdown */}
            <Section className="countdown" aria-labelledby="countdown-heading">
              <Line as="h2" className="countdown-heading" id="countdown-heading">{countdown.label}</Line>
              <Line as="div">
                <Countdown target={ceremony.startsAt} labels={countdown.units} done={countdown.done} label={countdown.label} />
              </Line>
            </Section>

            {/* 6. Schedule */}
            <Section className="schedule" aria-labelledby="schedule-heading">
              <GoldRule />
              <CeremonySchedule events={schedule} date={ceremonyDate} title={scheduleTitle} pendingNote={scheduleNote} />
            </Section>

            {/* 7. Venue with map */}
            <Section className="venue" aria-labelledby="venue-heading">
              <div className="venue-box">
                <DrawnBorder />
                <Line as="h2" className="small-heading" id="venue-heading">{venueTitle}</Line>
                <Line as="p" className="venue-name">{ceremony.venueName}</Line>
                <address className="venue-address">
                  {ceremony.addressLines.map((line) => <Line as="span" key={line}>{line}</Line>)}
                </address>
                <Line as="div">
                  {mapsUrl ? (
                    <a className="directions" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                      {location.directions}<span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="details-note">{location.pending}</span>
                  )}
                </Line>
              </div>
            </Section>

            {/* 8. Contact and calendar */}
            <Section className="contact" aria-label={contact.label}>
              <GoldRule />
              {(hasContactName || phone) && (
                <>
                  <Line as="p" className="invitation-copy">{contact.label}</Line>
                  <Line as="p" className="contact-line">
                    {hasContactName && <span className="contact-name">{contact.name}</span>}{" "}
                    {phone && <a className="contact-phone" href={phone}>{contact.phone}</a>}
                  </Line>
                </>
              )}
              <Line as="div">
                <GuestActions title={pageTitle} labels={actions} calendar={getCalendarDetails()} rsvp={reply} />
              </Line>
            </Section>

            {/* 9. Closing line */}
            <Section as="footer" className="closing">
              <Line as="div"><Ornament /></Line>
              <Line as="p" className="closing-line">{closing}</Line>
              <Line as="p" className="closing-names">{coupleNames}</Line>
            </Section>

            {/* 10. With love from the family (hidden until names are added) */}
            {familyGroups.length > 0 && <Section className="family" aria-labelledby="family-heading">
              <GoldRule />
              <Line as="h2" className="family-heading" id="family-heading">{family.title}</Line>
              {familyGroups.map((group) => (
                <div className="family-group" key={group.label}>
                  <Line as="h3" className="small-heading">{group.label}</Line>
                  <ul className="family-names" role="list">
                    {group.names.map((name) => <Line as="li" key={name}>{name}</Line>)}
                  </ul>
                </div>
              ))}
            </Section>}
          </div>
        </article>
      </div>
    </InvitationShell>
  );
}
