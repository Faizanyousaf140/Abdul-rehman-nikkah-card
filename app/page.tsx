import { Fragment } from "react";
import { ceremonyDate, coupleNames, formatCeremonyDate, formatLocalTime, invitation, isPlaceholder, pageTitle, telHref, validatedMapsUrl } from "../invitation";
import type { CalendarDetails } from "./calendar";
import CeremonySchedule from "./ceremony-schedule";
import Countdown from "./countdown";
import InvitationShell from "./cover";
import { GuestGreeting } from "./guest";
import GuestActions from "./guest-actions";
import { ArchWindow, DrawnBorder, GoldRule, HeroBackdrop, Line, PaperSheet, Petals, ScrollProgress, Section, ShiningNames, VerseWords } from "./motion";
import ScratchDate from "./scratch-date";
import { Ornament } from "./stationery-art";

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
    venueTitle, dateTitle, scrollCue, location, countdown, family,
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
      <div className="invitation-flow">
        {/* Opening screen: names and date over the ivory rose photograph */}
        <Section className="hero" waitForCover aria-labelledby="hero-heading">
          <HeroBackdrop />
          <Petals />
          <div className="hero-inner">
            <GuestGreeting english={greeting} urdu={urdu?.greeting} />
            <Line as="p" className="small-heading hero-kicker">{title}</Line>
            <ShiningNames className="hero-names" id="hero-heading">
              <span className="name-foil">{couple.groomShort}</span>
              <span className="hero-ampersand">&amp;</span>
              <span className="name-foil">{couple.brideShort}</span>
            </ShiningNames>
            {ceremonyDate && <Line as="p" className="hero-date">{ceremonyDate.full}</Line>}
            <Line as="p" className="scroll-cue">{scrollCue}<span className="scroll-chevron" aria-hidden="true" /></Line>
          </div>
        </Section>

        {/* Page 1: Bismillah and the verse */}
        <PaperSheet seed={11} roses={["top-left", "top-right"]} className="sheet-verse">
          <Section className="verse" aria-label={verse.reference}>
            <Line as="p" className="bismillah" lang="ar-Latn">{bismillah}</Line>
            <Line as="p" className="script-tagline">{tagline}</Line>
            <GoldRule />
            <blockquote>
              <VerseWords className="verse-arabic" text={verse.arabic} />
              <Line as="p" className="verse-translation">“{verse.translation}”</Line>
            </blockquote>
            <Line as="p" className="verse-reference">{verse.reference}</Line>
          </Section>
        </PaperSheet>

        {/* Page 2: the invitation, the date and the countdown */}
        <PaperSheet seed={29} roses={["top-right", "bottom-left"]} className="sheet-invite">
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

          <Section className="date-section" aria-labelledby="date-heading">
            <GoldRule />
            <Line as="h2" className="script-title" id="date-heading">{dateTitle}</Line>
            <Line as="div" className="date-composition"><CeremonyDate /></Line>
          </Section>

          <Section className="countdown" aria-labelledby="countdown-heading">
            <Line as="h2" className="countdown-heading" id="countdown-heading">{countdown.label}</Line>
            <Line as="div">
              <Countdown target={ceremony.startsAt} labels={countdown.units} done={countdown.done} label={countdown.label} />
            </Line>
          </Section>
        </PaperSheet>

        {/* Page 3: schedule, venue, contact and calendar */}
        <PaperSheet seed={47} roses={["top-left", "bottom-right"]} className="sheet-details">
          <Section className="schedule" aria-labelledby="schedule-heading">
            <CeremonySchedule events={schedule} date={ceremonyDate} title={scheduleTitle} pendingNote={scheduleNote} />
          </Section>

          <Section className="venue" aria-labelledby="venue-heading">
            <Line as="h2" className="script-title" id="venue-heading">{venueTitle}</Line>
            <div className="venue-box">
              <DrawnBorder />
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
        </PaperSheet>

        {/* Closing and family, on the paper backdrop with roses */}
        <Section as="footer" className="finale">
          <Line as="div"><Ornament /></Line>
          <Line as="p" className="script-title closing-line">{closing}</Line>
          <Line as="p" className="closing-names">{coupleNames}</Line>
          {ceremonyDate && <Line as="p" className="closing-date">{ceremonyDate.full}</Line>}
          {familyGroups.length > 0 && (
            <div className="family" aria-labelledby="family-heading">
              <GoldRule />
              <Line as="h2" className="script-title family-heading" id="family-heading">{family.title}</Line>
              {familyGroups.map((group) => (
                <div className="family-group" key={group.label}>
                  <Line as="h3" className="small-heading">{group.label}</Line>
                  <ul className="family-names" role="list">
                    {group.names.map((name) => <Line as="li" key={name}>{name}</Line>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </InvitationShell>
  );
}
