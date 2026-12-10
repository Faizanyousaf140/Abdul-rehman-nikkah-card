"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

// Each tile is a small gold-foil canvas the guest scratches away with a finger.
const width = 360;
const height = 400;
// About half the tile wide, so one finger swipe clears a clear path.
const brushRadius = 80;
const revealThreshold = 0.45;

// Coverage is tracked on a coarse grid from the stroke geometry, so the canvas
// never has to be read back while the guest is scratching.
const cell = 20;
const columns = width / cell;
const rows = height / cell;

type Point = { x: number; y: number };
type Stroke = Point & { pointerId: number };

function paintFoil(context: CanvasRenderingContext2D, label: string) {
  const foil = context.createLinearGradient(0, height, width, 0);
  foil.addColorStop(0, "#c59c62");
  foil.addColorStop(0.55, "#f4deb2");
  foil.addColorStop(1, "#d0a66c");
  context.fillStyle = foil;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "#80572d85";
  context.lineWidth = 2;
  context.strokeRect(14, 14, width - 28, height - 28);
  context.fillStyle = "#513223";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "600 40px Georgia, serif";
  context.fillText(label.toUpperCase(), width / 2, height / 2, width - 50);
}

function prepareCanvas(canvas: HTMLCanvasElement, tile: HTMLElement | null, label: string) {
  const context = canvas.getContext("2d");
  if (!context) {
    tile?.setAttribute("data-fallback", "");
    return null;
  }
  context.globalCompositeOperation = "source-over";
  paintFoil(context, label);
  // Everything drawn from now on erases the foil with a round brush.
  context.globalCompositeOperation = "destination-out";
  context.fillStyle = "#000";
  context.strokeStyle = "#000";
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = brushRadius * 2;
  canvas.dataset.painted = "";
  return context;
}

/** Marks every grid cell whose centre the brush passed over between a and b. */
function markCleared(cleared: Uint8Array, a: Point, b: Point) {
  const minColumn = Math.max(0, Math.floor((Math.min(a.x, b.x) - brushRadius) / cell));
  const maxColumn = Math.min(columns - 1, Math.floor((Math.max(a.x, b.x) + brushRadius) / cell));
  const minRow = Math.max(0, Math.floor((Math.min(a.y, b.y) - brushRadius) / cell));
  const maxRow = Math.min(rows - 1, Math.floor((Math.max(a.y, b.y) + brushRadius) / cell));
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  let newlyCleared = 0;
  for (let row = minRow; row <= maxRow; row += 1) {
    for (let column = minColumn; column <= maxColumn; column += 1) {
      const index = row * columns + column;
      if (cleared[index]) continue;
      const cx = (column + 0.5) * cell;
      const cy = (row + 0.5) * cell;
      const t = lengthSquared ? Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / lengthSquared)) : 0;
      const ex = cx - (a.x + t * dx);
      const ey = cy - (a.y + t * dy);
      if (ex * ex + ey * ey <= brushRadius * brushRadius) {
        cleared[index] = 1;
        newlyCleared += 1;
      }
    }
  }
  return newlyCleared;
}

function canvasPoints(event: PointerEvent<HTMLCanvasElement>): Point[] {
  const bounds = event.currentTarget.getBoundingClientRect();
  const native = event.nativeEvent;
  // Coalesced events give every finger position since the last frame, so fast
  // swipes draw a smooth path instead of straight jumps.
  const samples = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
  return (samples.length ? samples : [native]).map((sample) => ({
    x: (sample.clientX - bounds.left) * width / bounds.width,
    y: (sample.clientY - bounds.top) * height / bounds.height,
  }));
}

type TileProps = { children: ReactNode; caption: string; foilLabel: string; revealed: boolean; onReveal: () => void };

function ScratchTile({ children, caption, foilLabel, revealed, onReveal }: TileProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const clearedRef = useRef<Uint8Array | null>(null);
  const clearedCountRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const tile = tileRef.current;
    if (!canvas || !tile) return;
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !contextRef.current) contextRef.current = prepareCanvas(canvas, tile, foilLabel);
    }, { rootMargin: "100px 0px" });
    visible.observe(tile);
    return () => visible.disconnect();
  }, [foilLabel]);

  function erase(context: CanvasRenderingContext2D, from: Point, points: Point[]) {
    const cleared = clearedRef.current ??= new Uint8Array(columns * rows);
    context.beginPath();
    context.moveTo(from.x, from.y);
    let previous = from;
    for (const point of points) {
      context.lineTo(point.x, point.y);
      clearedCountRef.current += markCleared(cleared, previous, point);
      previous = point;
    }
    // A zero-length round-capped line is still drawn as a dot, so a tap clears a circle.
    if (points.length === 1 && points[0] === from) context.lineTo(from.x + 0.01, from.y);
    context.stroke();
    if (!revealed && clearedCountRef.current / cleared.length >= revealThreshold) onReveal();
    return previous;
  }

  function startScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current || event.button !== 0) return;
    const context = contextRef.current ??= prepareCanvas(event.currentTarget, tileRef.current, foilLabel);
    if (!context) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const [point] = canvasPoints(event).slice(-1);
    erase(context, point, [point]);
    strokeRef.current = { ...point, pointerId: event.pointerId };
  }

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    const context = contextRef.current;
    const stroke = strokeRef.current;
    if (!context || !stroke || stroke.pointerId !== event.pointerId) return;
    const last = erase(context, stroke, canvasPoints(event));
    strokeRef.current = { ...last, pointerId: stroke.pointerId };
  }

  function finishScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current?.pointerId !== event.pointerId) return;
    strokeRef.current = null;
  }

  return (
    <div className="scratch-tile" ref={tileRef} data-revealed={revealed}>
      <div className="scratch-tile-face">
        <div className="scratch-tile-value">{children}</div>
        <div className="scratch-coating" aria-hidden="true">
          <canvas
            className="scratch-canvas"
            ref={canvasRef}
            width={width}
            height={height}
            aria-hidden="true"
            onPointerDown={startScratch}
            onPointerMove={scratch}
            onPointerUp={finishScratch}
            onPointerCancel={finishScratch}
            onLostPointerCapture={finishScratch}
          />
        </div>
      </div>
      <span className="scratch-tile-caption" aria-hidden="true">{caption}</span>
    </div>
  );
}

type ScratchDateProps = {
  date: { iso: string; full: string; weekday: string; day: string; month: string; year: string };
  label: string;
  keyboardLabel: string;
  captions: { day: string; month: string; year: string };
};

/** The date hidden under three gold scratch tiles: day, month and year. */
export default function ScratchDate({ date, label, keyboardLabel, captions }: ScratchDateProps) {
  const [revealed, setRevealed] = useState({ day: false, month: false, year: false });
  const dateRef = useRef<HTMLTimeElement>(null);
  const all = revealed.day && revealed.month && revealed.year;
  const reveal = (part: keyof typeof revealed) => () => setRevealed((current) => current[part] ? current : { ...current, [part]: true });

  return (
    <div className="scratch-date" data-revealed={all}>
      <p className="scratch-hint" aria-hidden="true">{label}</p>
      <time className="scratch-tiles" dateTime={date.iso} ref={dateRef} tabIndex={-1}>
        <span className="sr-only">{date.full}</span>
        <ScratchTile caption={captions.day} foilLabel={captions.day} revealed={revealed.day} onReveal={reveal("day")}>
          <span className="tile-day">{date.day}</span>
        </ScratchTile>
        <ScratchTile caption={captions.month} foilLabel={captions.month} revealed={revealed.month} onReveal={reveal("month")}>
          <span className="tile-month">{date.month}</span>
        </ScratchTile>
        <ScratchTile caption={captions.year} foilLabel={captions.year} revealed={revealed.year} onReveal={reveal("year")}>
          <span className="tile-year">{date.year}</span>
        </ScratchTile>
      </time>
      <p className="scratch-weekday" aria-hidden="true">{date.weekday}</p>
      {!all && (
        <button className="scratch-keyboard" type="button" onClick={() => {
          setRevealed({ day: true, month: true, year: true });
          dateRef.current?.focus({ preventScroll: true });
        }}>
          {keyboardLabel}
        </button>
      )}
    </div>
  );
}
