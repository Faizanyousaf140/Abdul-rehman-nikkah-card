"use client";

import { useSyncExternalStore } from "react";
import { Line } from "./motion";

const emptySearch = () => "";
const currentSearch = () => window.location.search;
function subscribeToSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

export function useGuest() {
  const search = useSyncExternalStore(subscribeToSearch, currentSearch, emptySearch);
  const query = new URLSearchParams(search);
  const cleaned = (query.get("to") ?? "").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").trim().replace(/\s+/gu, " ");
  return {
    name: Array.from(cleaned).slice(0, 40).join(""),
    urdu: query.get("lang") === "ur",
  };
}

export function GuestGreeting({ english, urdu }: { english: string; urdu?: string }) {
  const guest = useGuest();
  if (!guest.name) return null;

  const translation = guest.urdu ? urdu : undefined;
  const [start, end] = (translation || english).split("{name}");
  const nameLanguage = /\p{Script=Arabic}/u.test(guest.name) ? "ur" : undefined;
  return (
    <Line as="p" className="guest-greeting" lang={translation ? "ur" : undefined} dir={translation ? "rtl" : undefined}>
      {start}<bdi dir="auto" lang={nameLanguage}>{guest.name}</bdi>{end}
    </Line>
  );
}

export function GuestText({ english, urdu }: { english: string; urdu?: string }) {
  const guest = useGuest();
  return guest.urdu && urdu ? <span lang="ur" dir="rtl">{urdu}</span> : <>{english}</>;
}
