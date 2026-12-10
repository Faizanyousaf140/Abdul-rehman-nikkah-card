"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type NasheedTrack = { title: string; artist: string; sources: readonly string[] };

export function useNasheed(
  track: NasheedTrack | null,
  audioRef: RefObject<HTMLAudioElement | null>,
) {
  const fadeTimer = useRef(0);
  const playback = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(Boolean(track?.sources.length));

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    function pauseHidden() {
      if (document.hidden && audio) {
        playback.current += 1;
        window.clearTimeout(fadeTimer.current);
        audio.pause();
        setPlaying(false);
      }
    }
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      playback.current += 1;
      window.clearTimeout(fadeTimer.current);
      document.removeEventListener("visibilitychange", pauseHidden);
      audio.pause();
    };
  }, [audioRef]);

  function remember(muted: boolean) {
    try { sessionStorage.setItem("baraat-nasheed-muted", String(muted)); } catch {}
  }

  function ramp(audio: HTMLAudioElement, target: number, duration: number, end?: () => void) {
    window.clearTimeout(fadeTimer.current);
    const start = audio.volume;
    const begin = performance.now();
    const tick = () => {
      const progress = Math.min((performance.now() - begin) / duration, 1);
      audio.volume = start + (target - start) * progress;
      if (progress === 1) end?.();
      else fadeTimer.current = window.setTimeout(tick, 40);
    };
    tick();
  }

  function start(fromEnvelope: boolean) {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (fromEnvelope) {
      try { if (sessionStorage.getItem("baraat-nasheed-muted") === "true") return; } catch {}
    }
    window.clearTimeout(fadeTimer.current);
    const request = ++playback.current;
    audio.volume = 0;
    audio.muted = false;
    setPlaying(true);
    void audio.play().then(() => {
      if (request !== playback.current || audio.paused || document.hidden) return;
      ramp(audio, 0.35, 2000);
      if ("mediaSession" in navigator && typeof MediaMetadata === "function") {
        navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist });
      }
    }).catch((error: DOMException) => {
      if (request !== playback.current) return;
      setPlaying(false);
      if (error.name === "NotSupportedError") setAvailable(false);
    });
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      playback.current += 1;
      setPlaying(false);
      remember(true);
      ramp(audio, 0, 600, () => { audio.muted = true; audio.pause(); });
    } else {
      remember(false);
      start(false);
    }
  }

  return { start, toggle, playing, available, onError: () => { setPlaying(false); setAvailable(false); } };
}
