"use client";

import { useSyncExternalStore } from "react";

export type DiehlLang = "hu" | "en";

export const DIEHL_LANG_STORAGE_KEY = "diehl_lang";
const LANG_EVENT = "diehl-lang-change";

export const DIEHL_LANGS: { id: DiehlLang; label: string; full: string }[] = [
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

function getSnapshot(): DiehlLang {
  try {
    return localStorage.getItem(DIEHL_LANG_STORAGE_KEY) === "en" ? "en" : "hu";
  } catch {
    return "hu";
  }
}

function getServerSnapshot(): DiehlLang {
  return "hu";
}

export function setDiehlLang(next: DiehlLang) {
  try {
    localStorage.setItem(DIEHL_LANG_STORAGE_KEY, next);
  } catch {}
  window.dispatchEvent(new Event(LANG_EVENT));
}

/** Aktív felületi nyelv (magyar / angol), a Diehl Aviation portál minden oldalán közös. */
export function useDiehlLang(): [DiehlLang, (next: DiehlLang) => void] {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [lang, setDiehlLang];
}
