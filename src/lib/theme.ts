import { useEffect, useState } from "react";

export type ThemePref = "dark" | "light" | "system";
export const THEME_KEY = "vishal-exe.theme";

// Runs in <head> before first paint so the theme never flashes.
export const themeBootScript = `(function(){try{var p=localStorage.getItem('${THEME_KEY}');if(p!=='dark'&&p!=='light')p='system';var d=p==='dark'||(p==='system'&&!window.matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`;

const resolve = (p: ThemePref) =>
  p === "dark" || (p === "system" && !window.matchMedia("(prefers-color-scheme: light)").matches);

export function applyTheme(p: ThemePref, animate = true) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 220);
  }
  root.classList.toggle("dark", resolve(p));
}

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>("system");
  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") setPref(stored);
  }, []);
  useEffect(() => {
    if (pref !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [pref]);
  const set = (p: ThemePref) => {
    setPref(p);
    try {
      if (p === "system") window.localStorage.removeItem(THEME_KEY);
      else window.localStorage.setItem(THEME_KEY, p);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
    applyTheme(p);
  };
  return { pref, set };
}
