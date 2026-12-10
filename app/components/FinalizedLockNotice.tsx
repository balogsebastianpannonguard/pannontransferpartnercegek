"use client";

import { Lock } from "lucide-react";
import { finalizedLockText } from "@/lib/booking-lock";

/** A "Módosítás" gomb helyén: a véglegesített foglalás online már nem módosítható (minden portálon ugyanígy). */
export default function FinalizedLockNotice({ lang, className = "" }: { lang?: string | null; className?: string }) {
  const text = finalizedLockText(lang);
  return (
    <span
      title={text.message}
      className={`flex-1 lg:flex-none h-10 px-3 rounded-lg border border-amber-400/40 bg-amber-400/10 text-amber-600 inline-flex items-center justify-center gap-1.5 text-xs font-bold cursor-help ${className}`}
    >
      <Lock className="w-3.5 h-3.5" />
      {text.badge}
    </span>
  );
}
