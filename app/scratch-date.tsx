"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

// Each tile is a small gold-foil canvas the guest scratches away with a finger.
const width = 360;
const height = 400;
const brushSize = 70;
const revealThreshold = 0.5;

type Stroke = { pointerId: number; x: number; y: number; moves: number };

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
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    tile?.setAttribute("data-fallback", "");
    return null;
  }
  context.globalCompositeOperation = "source-over";
  paintFoil(context, label);
  canvas.dataset.painted = "";
  return context;
}

function enoughFoilRemoved(context: CanvasRenderingContext2D) {
  const pixels = context.getImageData(0, 0, width, height).data;
  let cleared = 0;
  let sampled = 0;
  for (let y = 6; y < height; y += 12) {
    for (let x = 6; x < width; x += 12) {
      sampled += 1;
      if (pixels[(y * width + x) * 4 + 3] < 48) cleared += 1;
    }
  }
  return cleared / sampled >= revealThreshold;
}

function canvasPoint(event: PointerEvent<HTMLCanvasElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * width / bounds.width,
    y: (event.clientY - bounds.top) * height / bounds.height,
  };
}

type TileProps = { children: ReactNode; caption: string; foilLabel: string; revealed: boolean; onReveal: () => void };

function ScratchTile({ children, caption, foilLabel, revealed, onReveal }: TileProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const strokeRef = useRef<Stroke | null>(null);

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

  function startScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current || event.button !== 0) return;
    const context = contextRef.current ??= prepareCanvas(event.currentTarget, tileRef.current, foilLabel);
    if (!context) return;
    const point = canvasPoint(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    strokeRef.current = { ...point, pointerId: event.pointerId, moves: 0 };
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = "#000";
    context.beginPath();
    context.arc(point.x, point.y, brushSize / 2, 0, 2 * Math.PI);
    context.fill();
  }

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    const context = contextRef.current;
    const stroke = strokeRef.current;
    if (!context || !stroke || stroke.pointerId !== event.pointerId) return;
    const point = canvasPoint(event);
    context.lineCap = "round";
    context.lineWidth = brushSize;
    context.strokeStyle = "#000";
    context.beginPath();
    context.moveTo(stroke.x, stroke.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    const moves = stroke.moves + 1;
    strokeRef.current = { ...point, pointerId: stroke.pointerId, moves };
    if (moves % 5 === 0 && enoughFoilRemoved(context)) onReveal();
  }

  function finishScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current?.pointerId !== event.pointerId) return;
    strokeRef.current = null;
    const context = contextRef.current;
    if (context && enoughFoilRemoved(context)) onReveal();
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
