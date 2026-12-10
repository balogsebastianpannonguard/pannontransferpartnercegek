"use client";

import { useSyncExternalStore } from "react";

export type KeterLang = "hu" | "en";

export const KETER_LANG_STORAGE_KEY = "keter_lang";
const LANG_EVENT = "keter-lang-change";

export const KETER_LANGS: { id: KeterLang; label: string; full: string }[] = [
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

function getSnapshot(): KeterLang {
  try {
    return localStorage.getItem(KETER_LANG_STORAGE_KEY) === "en" ? "en" : "hu";
  } catch {
    return "hu";
  }
}

function getServerSnapshot(): KeterLang {
  return "hu";
}

export function setKeterLang(next: KeterLang) {
  try {
    localStorage.setItem(KETER_LANG_STORAGE_KEY, next);
  } catch {}
  window.dispatchEvent(new Event(LANG_EVENT));
}

/** Aktív felületi nyelv (magyar / angol), a Keter portál minden oldalán közös. */
export function useKeterLang(): [KeterLang, (next: KeterLang) => void] {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [lang, setKeterLang];
}
