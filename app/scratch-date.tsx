"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { daysUntil } from "../invitation";

const width = 960;
const height = 270;
const brushSize = 105;
const revealThreshold = 0.55;

type Stroke = { pointerId: number; x: number; y: number; moves: number };

function paintFoil(context: CanvasRenderingContext2D, label: string) {
  const foil = context.createLinearGradient(0, height, width, 0);
  foil.addColorStop(0, "#c59c62");
  foil.addColorStop(0.55, "#f4deb2");
  foil.addColorStop(1, "#d0a66c");
  context.fillStyle = foil;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "#80572d85";
  context.strokeRect(14.5, 14.5, width - 29, height - 29);
  context.fillStyle = "#513223";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "600 39px Georgia, serif";
  context.fillText(label.toUpperCase(), width / 2, height / 2, width - 58);
}

function prepareCanvas(canvas: HTMLCanvasElement, panel: HTMLDivElement | null, label: string) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    panel?.setAttribute("data-fallback", "");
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

type ScratchDateProps = {
  children: ReactNode;
  label: string;
  keyboardLabel: string;
  countdown: { date: string; today: string; template: string; timezone: string } | null;
};

export default function ScratchDate({ children, label, keyboardLabel, countdown }: ScratchDateProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [countdownText, setCountdownText] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = panelRef.current;
    if (!canvas || !panel) return;

    const visible = new IntersectionObserver(([entry]) => {
      panel.toggleAttribute("data-visible", entry.isIntersecting);
      if (entry.isIntersecting && !contextRef.current) contextRef.current = prepareCanvas(canvas, panel, label);
    }, { rootMargin: "100px 0px" });
    visible.observe(panel);
    return () => visible.disconnect();
  }, [label]);

  useEffect(() => {
    if (!countdown) return;
    const update = () => {
      const days = daysUntil(countdown.date, new Date(), countdown.timezone);
      setCountdownText(days === 0 ? countdown.today : days > 0 ? countdown.template.replace("{days}", String(days)) : "");
    };
    const start = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [countdown]);

  function startScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current || event.button !== 0) return;
    const context = contextRef.current ??= prepareCanvas(event.currentTarget, panelRef.current, label);
    if (!context) return;

    const point = canvasPoint(event);
    panelRef.current?.setAttribute("data-interacted", "");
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
    if (moves % 5 === 0 && enoughFoilRemoved(context)) revealFromScratch();
  }

  function finishScratch(event: PointerEvent<HTMLCanvasElement>) {
    if (strokeRef.current?.pointerId !== event.pointerId) return;

    strokeRef.current = null;
    const context = contextRef.current;
    if (context && enoughFoilRemoved(context)) revealFromScratch();
  }

  function revealFromScratch() {
    if (revealed) return;
    setRevealed(true);
  }

  function revealWithKeyboard() {
    setRevealed(true);
    dateRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="scratch-date" ref={panelRef} data-revealed={revealed}>
      <div className="scratch-area">
        <div className="scratch-date-value" ref={dateRef} tabIndex={-1}>{children}</div>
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
          <span className="scratch-instruction" aria-hidden="true">{label}</span>
        </div>
      </div>
      {!revealed && (
        <button className="scratch-keyboard" type="button" onClick={revealWithKeyboard}>
          {keyboardLabel}
        </button>
      )}
      {countdownText && <p className="details-note countdown">{countdownText}</p>}
    </div>
  );
}
