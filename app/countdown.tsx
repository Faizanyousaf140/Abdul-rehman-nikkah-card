"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

type Parts = { days: number; hours: number; minutes: number; seconds: number };
type Labels = { days: string; hours: string; minutes: string; seconds: string };

function remaining(target: number, now: number): Parts | null {
  const total = Math.floor((target - now) / 1000);
  if (total <= 0) return null;
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor(total / 3_600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

function RollingDigit({ digit, still }: { digit: string; still: boolean }) {
  return (
    <span className="countdown-digit">
      <AnimatePresence initial={false}>
        <motion.span key={digit} className="countdown-glyph"
          initial={still ? false : { y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={still ? { opacity: 0, transition: { duration: 0 } } : { y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Counts down to an exact instant, so every guest worldwide sees the same time remaining. */
export default function Countdown({ target, labels, done, label }: { target: string; labels: Labels; done: string; label: string }) {
  const targetTime = Date.parse(target);
  // undefined = not yet measured (server render), null = the time has come.
  const [parts, setParts] = useState<Parts | null | undefined>(undefined);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const now = Date.now();
      const next = remaining(targetTime, now);
      setParts(next);
      if (next) timer = window.setTimeout(tick, 1000 - (now % 1000) + 5);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [targetTime]);

  if (parts === null) {
    return <p className="countdown-done" role="status">{done}</p>;
  }

  const units = (Object.keys(labels) as (keyof Labels)[]);
  return (
    <div className="countdown-grid" role="timer" aria-label={label}>
      {units.map((unit) => {
        const value = parts ? String(parts[unit]).padStart(2, "0") : "--";
        return (
          <div className="countdown-unit" key={unit}>
            <span className="countdown-value" aria-hidden={!parts}>
              {parts
                ? value.split("").map((digit, index) => <RollingDigit key={value.length - index} digit={digit} still={reduce} />)
                : <span className="countdown-digit countdown-pending">--</span>}
            </span>
            <span className="countdown-label">{labels[unit]}</span>
          </div>
        );
      })}
    </div>
  );
}
