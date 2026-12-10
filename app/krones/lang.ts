"use client";

import { useSyncExternalStore } from "react";

export type KronesLang = "hu" | "en";

export const KRONES_LANG_STORAGE_KEY = "krones_lang";
const LANG_EVENT = "krones-lang-change";

export const KRONES_LANGS: { id: KronesLang; label: string; full: string }[] = [
  { id: "hu", label: "HU", full: "Magyar" },
  { id: "en", label: "EN", full: "English" },
];

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LANG_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LANG_EVENT, onChange);
  };
}

function getSnapshot(): KronesLang {
  try {
    return localStorage.getItem(KRONES_LANG_STORAGE_KEY) === "en" ? "en" : "hu";
  } catch {
    return "hu";
  }
}

function getServerSnapshot(): KronesLang {
  return "hu";
}

export function setKronesLang(next: KronesLang) {
  try {
    localStorage.setItem(KRONES_LANG_STORAGE_KEY, next);
  } catch {}
  window.dispatchEvent(new Event(LANG_EVENT));
}

/** Aktív felületi nyelv (magyar / angol), a Krones portál minden oldalán közös. */
export function useKronesLang(): [KronesLang, (next: KronesLang) => void] {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [lang, setKronesLang];
}
