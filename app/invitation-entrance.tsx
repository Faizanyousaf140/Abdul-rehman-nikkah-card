"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Monogram, Ornament } from "./stationery-art";
import { useNasheed, type NasheedTrack } from "./use-nasheed";

type InvitationEntranceProps = {
  children: ReactNode;
  title: string;
  groom: string;
  bride: string;
  openLabel: string;
  scrollLabel: string;
  initials: readonly [string, string];
  nasheed: NasheedTrack | null;
  soundLabels: { play: string; mute: string };
};

export default function InvitationEntrance({ children, title, groom, bride, openLabel, scrollLabel, initials, nasheed, soundLabels }: InvitationEntranceProps) {
  const stageRef = useRef<HTMLElement>(null);
  const openingTimer = useRef(0);
  const hasOpened = useRef(false);
  const nasheedRef = useRef<HTMLAudioElement>(null);
  const [opened, setOpened] = useState(false);
  const music = useNasheed(nasheed, nasheedRef);

  useEffect(() => {
    const targets = stageRef.current?.querySelectorAll("[data-scroll-reveal]");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("has-entered");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -9% 0px" });
    targets?.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      window.clearTimeout(openingTimer.current);
    };
  }, []);

  function showInvitation(behavior: ScrollBehavior) {
    window.clearTimeout(openingTimer.current);
    openingTimer.current = 0;
    const card = document.getElementById("invitation");
    const heading = document.getElementById("invitation-heading");
    if (!card) return;
    if (window.location.hash !== "#invitation") window.history.pushState(null, "", "#invitation");
    heading?.focus({ preventScroll: true });
    card.scrollIntoView({ behavior, block: "start" });
  }

  function openEnvelope(event: MouseEvent<HTMLAnchorElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (openingTimer.current) {
      event.preventDefault();
      return;
    }
    if (hasOpened.current) return;
    event.preventDefault();
    hasOpened.current = true;
    setOpened(true);
    music.start(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showInvitation("instant");
      return;
    }
    // Preserve navigation even if the letter animation is interrupted.
    openingTimer.current = window.setTimeout(() => showInvitation("smooth"), 2200);
  }

  return (
    <main className="invitation-stage" ref={stageRef}>
      <section className="welcome-scene" aria-labelledby="welcome-heading" data-envelope-open={opened}>
        <picture className="welcome-paper">
          <source media="(max-width: 38rem)" srcSet="/art/welcome-ivory-mobile.webp" />
          <Image src="/art/welcome-ivory.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" />
        </picture>
        <div className="welcome-content">
          <p className="small-heading welcome-kicker">{title}</p>
          <h1 className="welcome-names" id="welcome-heading">
            <span>{groom}</span>{" "}
            <span className="welcome-ampersand">&amp;</span>{" "}
            <span>{bride}</span>
          </h1>
          <a className="welcome-envelope" href="#invitation" aria-label={openLabel} role="button" data-open={opened}
            onClick={openEnvelope} onKeyDown={(event) => {
              if (event.key === " ") { event.preventDefault(); event.currentTarget.click(); }
            }}
          >
            <span className="envelope-letter" aria-hidden="true" onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && openingTimer.current) showInvitation("smooth");
            }}>
              <span className="letter-print">
                <Monogram initials={initials} />
                <span className="letter-title" data-print={title} />
                <span className="letter-names" data-print={`${groom} & ${bride}`} />
                <Ornament />
              </span>
            </span>
            <span className="envelope-pocket" aria-hidden="true" />
            <span className="envelope-flap" aria-hidden="true">
              <span className="envelope-flap-front" />
              <span className="envelope-flap-lining" />
            </span>
            <span className="envelope-seal" aria-hidden="true">
              <Monogram initials={initials} />
            </span>
          </a>
          <a className="welcome-scroll" href="#invitation">{scrollLabel}<span className="scroll-chevron" aria-hidden="true" /></a>
        </div>
      </section>
      <div className="card-presentation">
        {children}
      </div>
      {nasheed && (
        <>
          <audio hidden preload="none" loop ref={nasheedRef} onError={(event) => {
            if (event.target === event.currentTarget) music.onError();
          }}>
            {nasheed.sources.map((source) => <source key={source} src={source} />)}
          </audio>
          {opened && music.available && (
            <button type="button" className="nasheed-control" aria-pressed={music.playing} onClick={music.toggle}>
              {music.playing ? soundLabels.mute : soundLabels.play}
            </button>
          )}
        </>
      )}
    </main>
  );
}
