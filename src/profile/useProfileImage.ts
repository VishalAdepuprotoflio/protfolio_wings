import { useEffect, useState } from "react";
import { PROFILE_IMAGE_TREATMENT, PROFILE_IMAGE_URL } from "@/data/profile-image";

export const PORTRAIT_KEY = "vishal-exe.portrait.local";
const EVENT = "vishal-exe:portrait";
export type Treatment = "mono" | "original";
export type PortraitState = { src: string | null; treatment: Treatment; local: boolean };

const configured: PortraitState = { src: PROFILE_IMAGE_URL, treatment: PROFILE_IMAGE_TREATMENT, local: false };

function read(): PortraitState {
  try {
    const raw = window.localStorage.getItem(PORTRAIT_KEY);
    if (!raw) return configured;
    const v: unknown = JSON.parse(raw);
    if (typeof v === "object" && v !== null && "src" in v && typeof v.src === "string") {
      const t = "treatment" in v && v.treatment === "original" ? "original" : "mono";
      return { src: v.src, treatment: t, local: true };
    }
  } catch {
    /* fall through */
  }
  return configured;
}

/** Saves a local preview on this device. Returns false when the browser refuses to store it. */
export function saveLocalPortrait(src: string, treatment: Treatment): boolean {
  try {
    window.localStorage.setItem(PORTRAIT_KEY, JSON.stringify({ src, treatment }));
    if (read().src !== src) return false;
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
export function removeLocalPortrait() {
  try {
    window.localStorage.removeItem(PORTRAIT_KEY);
  } catch {
    /* nothing stored */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useProfileImage(): PortraitState {
  const [state, setState] = useState<PortraitState>(configured);
  useEffect(() => {
    const sync = () => setState(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return state;
}
