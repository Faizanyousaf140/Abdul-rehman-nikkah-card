"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type NasheedTrack = { title: string; artist: string; sources: readonly string[] };

const START_LEVEL = 0.05;
const TARGET_LEVEL = 0.5;
const FADE_IN_MS = 2000;
const FADE_OUT_MS = 400;

type Gain = { context: AudioContext; gain: GainNode };

/**
 * Background music that only ever starts from a guest's tap.
 *
 * iPhone Safari ignores `audio.volume` (it is always 1), so on iOS the element is
 * routed through a Web Audio gain node to make the fade-in and 50% level work.
 */
export function useNasheed(track: NasheedTrack | null, audioRef: RefObject<HTMLAudioElement | null>) {
  const graph = useRef<Gain | null>(null);
  const fadeFrame = useRef(0);
  const fadeTimer = useRef(0);
  const request = useRef(0);
  const started = useRef(false);
  const wanted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(Boolean(track?.sources.length));

  function cancelFade() {
    cancelAnimationFrame(fadeFrame.current);
    window.clearTimeout(fadeTimer.current);
  }

  function setLevel(audio: HTMLAudioElement, level: number) {
    if (graph.current) {
      const { context, gain } = graph.current;
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(level, context.currentTime);
    } else {
      audio.volume = level;
    }
  }

  function fadeTo(audio: HTMLAudioElement, target: number, duration: number, done?: () => void) {
    cancelFade();
    if (graph.current) {
      const { context, gain } = graph.current;
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(target, now + duration / 1000);
      if (done) fadeTimer.current = window.setTimeout(done, duration);
      return;
    }
    const from = audio.volume;
    const begin = performance.now();
    const step = (time: number) => {
      const progress = Math.min(Math.max((time - begin) / duration, 0), 1);
      audio.volume = from + (target - from) * progress;
      if (progress < 1) fadeFrame.current = requestAnimationFrame(step);
      else done?.();
    };
    fadeFrame.current = requestAnimationFrame(step);
  }

  /** Must run inside the tap handler: iOS only allows an AudioContext to start from a gesture. */
  function connectGainIfVolumeIsFixed(audio: HTMLAudioElement) {
    if (graph.current) return;
    audio.volume = START_LEVEL;
    if (Math.abs(audio.volume - START_LEVEL) < 0.01) return;
    audio.volume = 1;
    try {
      const AudioContextClass = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      // Web Audio on iOS follows the silent switch by default; a plain <audio> element does not.
      // Ask for "playback" (iOS 17+) so the music behaves the same as before the gain node.
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
      const context = new AudioContextClass();
      const gain = context.createGain();
      gain.gain.value = START_LEVEL;
      context.createMediaElementSource(audio).connect(gain).connect(context.destination);
      graph.current = { context, gain };
    } catch {
      // Without Web Audio the music still plays, at the phone's own volume.
    }
  }

  function play() {
    const audio = audioRef.current;
    if (!audio || !track) return;
    cancelFade();
    const attempt = ++request.current;
    void graph.current?.context.resume().catch(() => {});
    setLevel(audio, START_LEVEL);
    audio.muted = false;
    setPlaying(true);
    // Called synchronously from the click handler so iPhone Safari treats it as user-initiated.
    audio.play().then(() => {
      if (attempt !== request.current) return;
      fadeTo(audio, TARGET_LEVEL, FADE_IN_MS);
      if ("mediaSession" in navigator && typeof MediaMetadata === "function") {
        navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist });
      }
    }).catch((error: DOMException) => {
      if (attempt !== request.current) return;
      setPlaying(false);
      if (error.name === "NotSupportedError") setAvailable(false);
    });
  }

  /** Call directly from the cover's tap handler. */
  function start() {
    const audio = audioRef.current;
    if (!audio || !track || started.current) return;
    started.current = true;
    wanted.current = true;
    audio.loop = true;
    connectGainIfVolumeIsFixed(audio);
    play();
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (wanted.current && playing) {
      wanted.current = false;
      request.current += 1;
      setPlaying(false);
      fadeTo(audio, 0, FADE_OUT_MS, () => audio.pause());
    } else {
      wanted.current = true;
      started.current = true;
      connectGainIfVolumeIsFixed(audio);
      play();
    }
  }

  useEffect(() => {
    const element = audioRef.current;
    function onVisibility() {
      const audio = audioRef.current;
      if (!audio || !started.current) return;
      if (document.hidden) {
        request.current += 1;
        cancelFade();
        audio.pause();
        setPlaying(false);
      } else if (wanted.current) {
        play();
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      cancelFade();
      element?.pause();
    };
    // play() only reads refs, so the listener can be registered once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    start,
    toggle,
    playing,
    available,
    onError: () => { setPlaying(false); setAvailable(false); },
  };
}
