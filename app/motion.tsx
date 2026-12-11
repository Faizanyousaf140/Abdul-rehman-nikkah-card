"use client";

// Scroll-reveal building blocks. Rules shared by every effect:
// - plays once, finishes in under 1 second (petals excepted, see <Petals>)
// - animates only opacity, transform (position/scale), and blur on the couple's names
// - elements carry `data-motion`; globals.css forces them visible for reduced motion,
//   print, and browsers without JavaScript.

import Image from "next/image";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { invitation } from "../invitation";
import { useCoverOpened } from "./cover";

/** Master switch for scroll animations (invitation.ts → details.animations). */
const ANIMATE = invitation.animations;

const ease = [0.22, 1, 0.36, 1] as const;
const STAGGER = 0.12;

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: STAGGER } } };

type SectionProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: "section" | "footer" | "header";
  /** The first section waits for the cover to finish opening instead of scrolling into view. */
  waitForCover?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const tags = { section: motion.section, footer: motion.footer, header: motion.header };

/** Hidden until ~30% of it is on screen, then reveals its children 0.12s apart. */
export function Section({ children, className, as = "section", waitForCover, ...rest }: SectionProps) {
  const opened = useCoverOpened();
  const Tag = tags[as];
  const trigger = !ANIMATE
    ? { initial: false as const, animate: "show" }
    : waitForCover
      ? { initial: "hidden", animate: opened ? "show" : "hidden" }
      : { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.3 } };
  return (
    <Tag className={className} variants={container} {...trigger} {...rest}>
      {children}
    </Tag>
  );
}

const rise: Variants = {
  hidden: { y: "105%", opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.75, ease } },
};

type LineProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  innerClassName?: string;
  id?: string;
  tabIndex?: number;
  lang?: string;
  dir?: string;
};

/** Effect 1: a line rises from behind an invisible edge with a soft fade. */
export function Line({ children, as: Tag = "p", className, innerClassName, ...rest }: LineProps) {
  return (
    <Tag className={className} {...rest}>
      <span className="line-mask">
        <motion.span className={"line-inner " + (innerClassName ?? "")} data-motion variants={rise}>{children}</motion.span>
      </span>
    </Tag>
  );
}

/** "Scroll down" on the opening screen: tapping it glides to the first paper page. */
export function ScrollCue({ label, target }: { label: string; target: string }) {
  const scrollToTarget = () => {
    // Layout position (offsetTop ignores the sheet's rise-in transform), with a little space above it.
    const sheet = document.querySelector<HTMLElement>(target);
    if (!sheet) return;
    let top = 0;
    for (let element: HTMLElement | null = sheet; element; element = element.offsetParent as HTMLElement | null) top += element.offsetTop;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top - 24), behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <Line as="div" className="scroll-cue">
      <button type="button" className="scroll-cue-button" onClick={scrollToTarget}>
        {label}<span className="scroll-chevron" aria-hidden="true" />
      </button>
    </Line>
  );
}

const sharpen: Variants = {
  hidden: { opacity: 0, filter: "blur(14px)", scale: 1.04 },
  show: { opacity: 1, filter: "blur(0px)", scale: 1, transition: { duration: 0.9, ease } },
};
const shine: Variants = {
  hidden: { x: "-140%" },
  show: { x: "140%", transition: { delay: 0.7, duration: 0.85, ease: "easeInOut" } },
};

/** Effect 2: the couple's names go from blurry to sharp, then a gold shine passes once. */
export function ShiningNames({ children, className, id, as: Tag = "h1" }: { children: ReactNode; className?: string; id?: string; as?: ElementType }) {
  return (
    <Tag className={"shine-wrap " + (className ?? "")} id={id} tabIndex={-1}>
      <motion.span className="shine-text" data-motion variants={sharpen}>{children}</motion.span>
      <motion.span className="name-shine" data-motion aria-hidden="true" variants={shine} />
    </Tag>
  );
}

const word: Variants = {
  hidden: { opacity: 0, y: "0.4em" },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

/** Effect 3: the verse appears word by word. */
export function VerseWords({ text, className }: { text: string; className?: string }) {
  const words = text.split(/\s+/);
  return (
    <motion.p className={className} lang="ar" dir="rtl" variants={container}>
      {words.map((value, index) => (
        <Fragment key={index}>
          <motion.span className="verse-word" data-motion variants={word}>{value}</motion.span>
          {index < words.length - 1 && " "}
        </Fragment>
      ))}
    </motion.p>
  );
}

const archGrow: Variants = {
  hidden: { opacity: 0, scaleX: 0.3, scaleY: 0.82 },
  show: { opacity: 1, scaleX: 1, scaleY: 1, transition: { duration: 0.9, ease } },
};

/** Effect 4: the invitation opens inside an arch-shaped window that grows to full width. */
export function ArchWindow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={"arch-window " + (className ?? "")} variants={container}>
      <motion.span className="arch-window-bg" data-motion aria-hidden="true" variants={archGrow} />
      {children}
    </motion.div>
  );
}

const drawAcross: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  show: { scaleX: 1, opacity: 1, transition: { duration: 0.9, ease } },
};
const drawDown: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  show: { scaleY: 1, opacity: 1, transition: { duration: 0.8, ease } },
};

/** Effect 5: a thin gold line that draws itself when its section appears. */
export function GoldRule({ className }: { className?: string }) {
  return <motion.span className={"gold-rule " + (className ?? "")} data-motion aria-hidden="true" variants={drawAcross} />;
}

/** Effect 5: a short gold line that draws downward (between schedule events). */
export function GoldLineDown({ className }: { className?: string }) {
  return <motion.span className={"gold-line-down " + (className ?? "")} data-motion aria-hidden="true" variants={drawDown} />;
}

/** Effect 5: four thin gold border lines that draw themselves around a box. */
export function DrawnBorder() {
  return (
    <>
      <motion.span className="drawn-border drawn-border-top" data-motion aria-hidden="true" variants={drawAcross} />
      <motion.span className="drawn-border drawn-border-right" data-motion aria-hidden="true" variants={drawDown} />
      <motion.span className="drawn-border drawn-border-bottom" data-motion aria-hidden="true" variants={drawAcross} />
      <motion.span className="drawn-border drawn-border-left" data-motion aria-hidden="true" variants={drawDown} />
    </>
  );
}

// ── Paper pages ──────────────────────────────────────────────────────

/** Small deterministic random generator so the torn edges match on server and client. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** A clip-path polygon with irregular, torn-looking top and bottom edges. */
function tornEdges(seed: number) {
  const random = seeded(seed);
  const steps = 36;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = ((i / steps) * 100).toFixed(2) + "%";
    top.push(`${x} ${(3 + random() * 11).toFixed(1)}px`);
    bottom.push(`${x} calc(100% - ${(3 + random() * 11).toFixed(1)}px)`);
  }
  return `polygon(${[...top, ...bottom.reverse()].join(", ")})`;
}

const sheetIn: Variants = {
  hidden: { opacity: 0, y: 56, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease } },
};
const bloom: Variants = {
  hidden: { opacity: 0, scale: 0.7 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, delay: 0.25, ease } },
};

type RosePosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

/** A torn-edged paper page that rises into view, with roses blooming at its corners. */
export function PaperSheet({ children, seed, roses, className }: { children: ReactNode; seed: number; roses: RosePosition[]; className?: string }) {
  const trigger = ANIMATE
    ? { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.06 } }
    : { initial: false as const, animate: "show" };
  return (
    <motion.div className={"sheet " + (className ?? "")} data-motion variants={sheetIn} {...trigger}>
      <div className="sheet-shadow" aria-hidden="true">
        <div className="sheet-paper" style={{ clipPath: tornEdges(seed) }} />
      </div>
      {roses.map((position) => (
        <motion.div key={position} className={"sheet-rose sheet-rose-" + position} data-motion variants={bloom} aria-hidden="true">
          <Image src="/art/rose-corner.webp" width={720} height={720} alt="" sizes="(max-width: 540px) 38vw, 13rem" />
        </motion.div>
      ))}
      <div className="sheet-content">{children}</div>
    </motion.div>
  );
}

/** Opening-screen photo that drifts slightly slower than the text (at most 20px). */
export function HeroBackdrop() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 20]);
  return (
    <motion.div className="hero-backdrop" data-motion style={ANIMATE ? { y } : undefined} aria-hidden="true">
      <picture>
        <source media="(max-width: 38rem)" srcSet="/art/welcome-ivory-mobile.webp" />
        <Image src="/art/welcome-ivory.webp" alt="" fill unoptimized loading="eager" />
      </picture>
    </motion.div>
  );
}

/** Schedule timeline: the gold line fills and a rose travels down it as the guest scrolls. */
export function TimelineTrack() {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 45%"] });
  const runner = useTransform(scrollYProgress, [0, 1], ["-100%", "0%"]);
  return (
    <span className="timeline-track" ref={ref} aria-hidden="true">
      <span className="timeline-rail" />
      <motion.span className="timeline-fill" data-motion style={ANIMATE ? { scaleY: scrollYProgress } : undefined} />
      <motion.span className="timeline-runner" data-motion style={ANIMATE ? { y: runner } : undefined}>
        <Image className="timeline-rose" src="/art/schedule-rose.webp" width={64} height={64} alt="" />
      </motion.span>
    </span>
  );
}

// ── Envelope ─────────────────────────────────────────────────────────

const flapOpen: Variants = {
  hidden: { rotateX: 0, zIndex: 4 },
  show: {
    rotateX: 180,
    zIndex: 0,
    transition: { rotateX: { duration: 0.7, ease: [0.45, 0, 0.25, 1] }, zIndex: { delay: 0.35, duration: 0 } },
  },
};
const letterOut: Variants = {
  hidden: { opacity: 0, y: "38%" },
  show: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.55, duration: 0.85, ease, delayChildren: 1.1, staggerChildren: STAGGER },
  },
};

/** An envelope whose flap opens as it scrolls into view; the letter slides out with its contents. */
export function Envelope({ children }: { children: ReactNode }) {
  return (
    <motion.div className="envelope" variants={container}>
      <motion.div className="envelope-letter" data-motion variants={letterOut}>{children}</motion.div>
      <div className="envelope-body" aria-hidden="true">
        <span className="envelope-back" />
        <span className="envelope-pocket" />
        <motion.span className="envelope-flap" data-motion variants={flapOpen} style={{ transformPerspective: 900 }} />
      </div>
    </motion.div>
  );
}

/** Effect 7: a thin gold progress line along the very top of the screen. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const opened = useCoverOpened();
  if (!ANIMATE) return null;
  return <motion.div className="scroll-progress" aria-hidden="true" style={{ scaleX: scrollYProgress, opacity: opened ? 1 : 0 }} />;
}

const PETALS = [
  { x: "8%", delay: 0, duration: 7.2, drift: "2.5rem", spin: "220deg" },
  { x: "21%", delay: 1.4, duration: 8.0, drift: "-1.5rem", spin: "-180deg" },
  { x: "34%", delay: 0.6, duration: 7.6, drift: "2rem", spin: "260deg" },
  { x: "47%", delay: 2.0, duration: 7.4, drift: "-2rem", spin: "-240deg" },
  { x: "58%", delay: 0.3, duration: 8.2, drift: "1.5rem", spin: "200deg" },
  { x: "69%", delay: 1.8, duration: 7.0, drift: "-2.5rem", spin: "-210deg" },
  { x: "80%", delay: 0.9, duration: 7.8, drift: "2rem", spin: "250deg" },
  { x: "91%", delay: 2.3, duration: 7.3, drift: "-1.5rem", spin: "-230deg" },
];

/**
 * Effect 8: 8 soft petals fall in the first section and are removed after 10 seconds.
 * Plain CSS keyframes (compositor-only transforms). If the page ever lags, delete <Petals /> first.
 */
export function Petals() {
  const opened = useCoverOpened();
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!opened) return;
    const timer = window.setTimeout(() => setFinished(true), 10_000);
    return () => window.clearTimeout(timer);
  }, [opened]);

  if (!ANIMATE || !opened || finished) return null;
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((petal, index) => (
        <span key={index} className="petal" style={{
          "--petal-x": petal.x, "--petal-delay": petal.delay + "s", "--petal-duration": petal.duration + "s",
          "--petal-drift": petal.drift, "--petal-spin": petal.spin,
        } as CSSProperties} />
      ))}
    </div>
  );
}
