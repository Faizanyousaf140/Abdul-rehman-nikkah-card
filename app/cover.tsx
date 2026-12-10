"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useNasheed, type NasheedTrack } from "./use-nasheed";

type Stage = "closed" | "opening" | "open";

const CoverOpened = createContext(false);
/** True once the cover has fully opened, so the first section can start animating. */
export const useCoverOpened = () => useContext(CoverOpened);

type InvitationShellProps = {
  children: ReactNode;
  kicker: string;
  groom: string;
  bride: string;
  date: string | null;
  openLabel: string;
  nasheed: NasheedTrack | null;
  soundLabels: { play: string; mute: string };
};

const ease = [0.65, 0, 0.35, 1] as const;

function Paper() {
  return (
    <picture className="cover-paper">
      <source media="(max-width: 38rem)" srcSet="/art/welcome-ivory-mobile.webp" />
      <Image src="/art/welcome-ivory.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" />
    </picture>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity="0.15" />
      {on ? (
        <>
          <path d="M15.5 9a4 4 0 0 1 0 6" />
          <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      ) : (
        <path d="M16 9.5l5 5m0-5l-5 5" />
      )}
    </svg>
  );
}

export default function InvitationShell({ children, kicker, groom, bride, date, openLabel, nasheed, soundLabels }: InvitationShellProps) {
  const [stage, setStage] = useState<Stage>("closed");
  const audioRef = useRef<HTMLAudioElement>(null);
  const music = useNasheed(nasheed, audioRef);

  useEffect(() => {
    // Always start at the top, behind the cover, even after a reload.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (stage === "open") document.getElementById("hero-heading")?.focus({ preventScroll: true });
  }, [stage]);

  function open() {
    if (stage !== "closed") return;
    // audio.play() runs synchronously inside this tap handler (required by iPhone Safari).
    music.start();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStage(reduce ? "open" : "opening");
  }

  const opening = stage === "opening";

  return (
    <CoverOpened.Provider value={stage === "open"}>
      {stage !== "open" && (
        <div className="cover" role="dialog" aria-modal="true" aria-labelledby="cover-heading" data-stage={stage}>
          <motion.div className="cover-half cover-half-left" aria-hidden="true"
            initial={false} animate={{ x: opening ? "-101%" : 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}>
            <Paper />
          </motion.div>
          <motion.div className="cover-half cover-half-right" aria-hidden="true"
            initial={false} animate={{ x: opening ? "101%" : 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}
            onAnimationComplete={() => { if (opening) setStage("open"); }}>
            <Paper />
          </motion.div>
          <motion.div className="cover-content"
            initial={false} animate={opening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}>
            <div className="cover-arch">
              <Image className="cover-rose cover-rose-top" src="/art/rose-corner.webp" width={720} height={720} alt="" sizes="9rem" loading="eager" />
              <Image className="cover-rose cover-rose-bottom" src="/art/rose-corner.webp" width={720} height={720} alt="" sizes="9rem" loading="eager" />
              <p className="small-heading cover-kicker">{kicker}</p>
              <h1 className="cover-names" id="cover-heading">
                <span>{groom}</span>
                <span className="cover-ampersand">&amp;</span>
                <span>{bride}</span>
              </h1>
              {date && <p className="cover-date">{date}</p>}
              <button type="button" className="cover-button" onClick={open} disabled={stage !== "closed"}>
                {openLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      <main className="invitation-stage" inert={stage !== "open"}>
        {children}
      </main>
      {nasheed && (
        <>
          <audio hidden preload="none" loop ref={audioRef} onError={(event) => {
            if (event.target === event.currentTarget) music.onError();
          }}>
            {nasheed.sources.map((source) => <source key={source} src={source} />)}
          </audio>
          {stage === "open" && music.available && (
            <button type="button" className="sound-toggle" aria-pressed={music.playing} onClick={music.toggle}
              aria-label={music.playing ? soundLabels.mute : soundLabels.play} title={music.playing ? soundLabels.mute : soundLabels.play}>
              <SoundIcon on={music.playing} />
            </button>
          )}
        </>
      )}
    </CoverOpened.Provider>
  );
}
