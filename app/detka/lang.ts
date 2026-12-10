"use client";

import { useSyncExternalStore } from "react";

export type DetkaLang = "hu" | "en";

export const DETKA_LANG_STORAGE_KEY = "detka_lang";
const LANG_EVENT = "detka-lang-change";

export const DETKA_LANGS: { id: DetkaLang; label: string; full: string }[] = [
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

function getSnapshot(): DetkaLang {
  try {
    return localStorage.getItem(DETKA_LANG_STORAGE_KEY) === "en" ? "en" : "hu";
  } catch {
    return "hu";
  }
}

function getServerSnapshot(): DetkaLang {
  return "hu";
}

export function setDetkaLang(next: DetkaLang) {
  try {
    localStorage.setItem(DETKA_LANG_STORAGE_KEY, next);
  } catch {}
  window.dispatchEvent(new Event(LANG_EVENT));
}

/** Aktív felületi nyelv (magyar / angol), a DETKA portál minden oldalán közös. */
export function useDetkaLang(): [DetkaLang, (next: DetkaLang) => void] {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [lang, setDetkaLang];
}
