"use client";
/**
 * Theme preference: "light" (MindHolt Warm Stone default) or "dark" (Obsidian).
 * Persisted to localStorage and applied via data-theme on <html>.
 */
import { useSyncExternalStore } from "react";

export type ThemePref = "light" | "dark";
const KEY = "mindholt-mock:theme";
const listeners = new Set<() => void>();

function read(): ThemePref {
  try {
    const t = localStorage.getItem(KEY);
    return t === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function setTheme(pref: ThemePref): void {
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    /* private mode: theme still applies for this page view */
  }
  document.documentElement.dataset.theme = pref;
  for (const l of listeners) l();
}

export function resolvedTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "light",
  );
}

export function nextTheme(p: ThemePref): ThemePref {
  return p === "dark" ? "light" : "dark";
}
