"use client";

import React from "react";
import Link from "next/link";
import { ListOrdered, LogOut, Mail, Phone, PlusCircle } from "lucide-react";
import { DETKA_LANGS, type DetkaLang } from "./lang";
import { detkaText } from "./booking-i18n";

/* ------------------------------------------------------------------ */
/*  DETKA arculat – tüzes, erőteljes, szögletes                          */
/*  DETKA-vörös #AB1917 / #C8201A · éjkék #061429 / #091E3E             */
/*  láng-narancs #E8501C · parázs-borostyán #F58A1F                     */
/*  Formanyelv: sötét éjkék felület, alulról izzó tűzfény, szálló parázs. */
/* ------------------------------------------------------------------ */

export const SUPPORT = {
  name: "Balog Sebastian Máté",
  email: "balogh.sebastian@pannonguard.hu",
  phone: "+36 30 665 4135",
  phoneHref: "+36306654135",
};

/** Címsor-betű: vastag, feszes, nagybetűs groteszk – a DETKA-logó szögletes, erős karakteréhez. */
export const displayFont = {
  fontFamily:
    '"Rubik", "Segoe UI Variable Display", "Segoe UI", "Helvetica Neue", Helvetica, Arial, ui-sans-serif, system-ui, sans-serif',
  fontWeight: 800,
  letterSpacing: "0.01em",
  textTransform: "uppercase",
} as const;

/* eslint-disable @next/next/no-img-element */
export function PannonLogo({ className = "h-6" }: { className?: string }) {
  return (
    <img
      src="/brand/pannon-transfer-logo.png"
      alt="Pannon Transfer"
      width={387}
      height={79}
      className={`${className} w-auto`}
    />
  );
}

export function DetkaLogo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src="/partners/detka/logo.png"
      alt="DETKA"
      width={832}
      height={200}
      className={`${className} w-auto`}
    />
  );
}

const FLAME_PATH =
  "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z";

/** Láng-ikon (a szöveg színét veszi fel). */
export function DetkaMark({ className = "", strokeWidth: _sw }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d={FLAME_PATH} />
    </svg>
  );
}

/** Dekoratív láng-ornamens: egymásra rétegzett, izzó lángnyelvek szálló parázzsal. */
export function DetkaOrnament({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const id = tone === "light" ? "dtk-l" : "dtk-d";
  return (
    <svg viewBox="0 0 320 340" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#AB1917" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#E8501C" stopOpacity="0.85" />
          <stop offset="1" stopColor="#F58A1F" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#E8501C" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFC766" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g transform="translate(44 46) scale(11.5)" fill={`url(#${id}-a)`} opacity={tone === "light" ? 0.9 : 0.55}>
        <path d={FLAME_PATH} />
      </g>
      <g transform="translate(128 150) scale(6.6)" fill={`url(#${id}-b)`} opacity={0.85}>
        <path d={FLAME_PATH} />
      </g>
      <g transform="translate(8 196) scale(4.6)" fill={`url(#${id}-a)`} opacity={0.6}>
        <path d={FLAME_PATH} />
      </g>
      <g transform="translate(232 214) scale(3.6)" stroke="#F58A1F" strokeOpacity={0.7} strokeWidth={0.35}>
        <path d={FLAME_PATH} />
      </g>
      <g fill="#FFC766">
        <circle cx={70} cy={70} r={3} opacity={0.9} />
        <circle cx={262} cy={120} r={2.2} opacity={0.8} />
        <circle cx={228} cy={48} r={1.6} opacity={0.7} />
        <circle cx={24} cy={150} r={1.8} opacity={0.7} />
        <circle cx={296} cy={196} r={2.6} opacity={0.6} />
      </g>
    </svg>
  );
}

/** Tűzfény a sötét fejlécekhez: alulról izzó parázs, szálló szikrák, finom rács. A szülő legyen relative. */
export function DetkaFire({ radius = "rounded-[14px]" }: { radius?: string }) {
  const embers: [string, string, number, string][] = [
    ["8%", "22%", 5, "0s"], ["19%", "9%", 3, "0.6s"], ["33%", "30%", 4, "1.2s"], ["47%", "12%", 3, "0.3s"],
    ["58%", "38%", 5, "0.9s"], ["69%", "18%", 3, "1.5s"], ["78%", "44%", 4, "0.2s"], ["88%", "26%", 6, "1.1s"],
    ["94%", "58%", 3, "0.7s"], ["72%", "66%", 3, "1.8s"], ["41%", "52%", 2, "1.4s"],
  ];
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${radius}`} aria-hidden>
      <div className="absolute inset-0 bg-[#061429]" />
      <div className="absolute inset-0 opacity-[0.10] bg-[linear-gradient(#FFFFFF_1px,transparent_1px),linear-gradient(90deg,#FFFFFF_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(180deg,black,transparent_75%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[78%] bg-[radial-gradient(ellipse_at_72%_118%,rgba(245,138,31,0.85)_0%,rgba(232,80,28,0.62)_26%,rgba(171,25,23,0.40)_48%,transparent_72%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[60%] bg-[radial-gradient(ellipse_at_18%_130%,rgba(232,80,28,0.55)_0%,rgba(171,25,23,0.30)_38%,transparent_66%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#AB1917]/45 to-transparent" />
      {embers.map(([left, bottom, size, delay], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#FFC766] shadow-[0_0_10px_3px_rgba(245,138,31,0.75)] animate-pulse"
          style={{ left, bottom, width: size, height: size, animationDelay: delay, animationDuration: `${2.2 + (i % 4) * 0.5}s` }}
        />
      ))}
    </div>
  );
}

export function LangSwitch({
  lang,
  onChange,
  label,
}: {
  lang: DetkaLang;
  onChange: (l: DetkaLang) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center p-0.5 rounded-full bg-[#F3EFEA] border border-[#E6E0D9]"
    >
      {DETKA_LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onChange(l.id)}
          aria-pressed={lang === l.id}
          title={l.full}
          className={`h-7 min-w-9 px-3 rounded-full text-[11px] font-bold tracking-wider transition-all ${
            lang === l.id
              ? "bg-[#C8201A] text-white shadow-[0_2px_8px_rgba(200,32,26,0.35)]"
              : "text-[#637089] hover:text-[#091E3E]"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function DetkaHeader({
  lang,
  onLang,
  email,
  scrolled,
  active,
  onLogout,
}: {
  lang: DetkaLang;
  onLang: (l: DetkaLang) => void;
  email: string;
  scrolled: boolean;
  active: "booking" | "bookings";
  onLogout: () => void;
}) {
  const tx = (k: string) => detkaText(lang, k);
  const navLink = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-4 h-9 rounded-full text-[13px] font-semibold transition-all ${
      isActive
        ? "bg-[#FDECE6] text-[#091E3E] shadow-[inset_0_0_0_1px_rgba(200,32,26,0.18)]"
        : "text-[#4B5A73] hover:bg-[#F3EFEA] hover:text-[#091E3E]"
    }`;
  const initial = (email || "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FBFAF8]/90 backdrop-blur-xl border-b border-[#E6E0D9] shadow-[0_6px_24px_rgba(9,30,62,0.08)]"
          : "bg-[#FBFAF8]/70 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="shrink-0 h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center shadow-[0_1px_3px_rgba(9,30,62,0.08)]">
            <PannonLogo className="h-[18px] sm:h-5" />
          </div>
          <span className="hidden sm:block w-1 h-1 rounded-full bg-[#F58A1F]" aria-hidden />
          <DetkaLogo className="h-[18px] sm:h-[26px]" />
        </div>

        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary">
          <Link href="/detka" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/detka/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
          <div className="hidden xl:flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E8501C] to-[#AB1917] text-white text-[13px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
              {initial}
            </div>
            <span className="text-[12px] font-semibold text-[#1B2D4D] max-w-[180px] truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={tx("signOut")}
            aria-label={tx("signOut")}
            className="w-9 h-9 rounded-full bg-white border border-[#E6E0D9] flex items-center justify-center text-[#637089] hover:text-[#091E3E] hover:border-[#C8C0B5] hover:shadow-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:hidden border-t border-[#EDE8E2] px-4 sm:px-6">
        <div className="max-w-[1180px] mx-auto flex items-center gap-1.5 h-12">
          <Link href="/detka" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/detka/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function DetkaFooter({ lang }: { lang: DetkaLang }) {
  const tx = (k: string) => detkaText(lang, k);
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-[#E6E0D9] bg-[#F4F0EB]/80 backdrop-blur py-10 px-6">
      <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex items-center gap-4">
          <div className="h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center">
            <PannonLogo className="h-[18px]" />
          </div>
          <DetkaLogo className="h-6" />
        </div>
        <div className="text-[12px] text-[#637089] leading-relaxed">
          <div className="text-[#1B2D4D] font-semibold">
            {tx("needHelp")} {SUPPORT.name} · {tx("supportRole")}
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-3 gap-y-1 mt-0.5">
            <a href={`mailto:${SUPPORT.email}`} className="inline-flex items-center gap-1.5 hover:text-[#AB1917] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              {SUPPORT.email}
            </a>
            <a href={`tel:${SUPPORT.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-[#AB1917] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              {SUPPORT.phone}
            </a>
          </div>
          <div className="mt-1.5 text-[#8A94A8]">
            © {year} Pannon Transfer. {tx("rights")}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Világos, meleg háttér halvány tűzfénnyel és a logó szögletes vonalait idéző ék-mintával a széleken. */
export function DetkaBackdrop() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#F8F6F3]" />
      <div className="absolute -top-40 -left-32 w-[640px] h-[640px] rounded-full bg-[#FBDDD0]/50 blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[560px] h-[560px] rounded-full bg-[#FDE6CF]/55 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[360px] rounded-full bg-[#FCE9E0]/55 blur-3xl" />
      <svg className="hidden lg:block absolute -left-[60px] top-[30%] w-[380px] h-[520px]" viewBox="0 0 380 520" fill="none">
        <path d="M40 500 L200 120 L250 120 L90 500 Z" fill="#AB1917" fillOpacity={0.06} />
        <path d="M120 500 L280 120 L310 120 L150 500 Z" fill="#E8501C" fillOpacity={0.07} />
        <path d="M-20 420 L120 80" stroke="#AB1917" strokeOpacity={0.18} strokeWidth={1.5} />
        <path d="M190 500 L330 160" stroke="#F58A1F" strokeOpacity={0.28} strokeWidth={1.5} strokeDasharray="4 10" />
        <circle cx={150} cy={96} r={5} fill="#E8501C" fillOpacity={0.4} />
        <circle cx={296} cy={130} r={3} fill="#F58A1F" fillOpacity={0.6} />
      </svg>
      <svg className="hidden lg:block absolute -right-[60px] top-[46%] w-[380px] h-[520px]" viewBox="0 0 380 520" fill="none">
        <path d="M340 500 L180 120 L130 120 L290 500 Z" fill="#091E3E" fillOpacity={0.05} />
        <path d="M260 500 L100 120 L70 120 L230 500 Z" fill="#AB1917" fillOpacity={0.06} />
        <path d="M400 420 L260 80" stroke="#AB1917" strokeOpacity={0.18} strokeWidth={1.5} />
        <path d="M190 500 L50 160" stroke="#F58A1F" strokeOpacity={0.28} strokeWidth={1.5} strokeDasharray="4 10" />
        <circle cx={232} cy={96} r={5} fill="#E8501C" fillOpacity={0.4} />
        <circle cx={84} cy={130} r={3} fill="#F58A1F" fillOpacity={0.6} />
      </svg>
      <div className="absolute inset-0 opacity-[0.5] bg-[radial-gradient(#DDD5CB_1.1px,transparent_1.1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Belépő / aktiváló oldalak közös kerete (tüzes, sötét panel + világos oldal)    */
/* ------------------------------------------------------------------ */

export function AuthFrame({
  lang,
  onLang,
  panelEyebrow,
  panelTitle,
  panelText,
  panelExtra,
  children,
  footerNote,
  wide = false,
}: {
  lang: DetkaLang;
  onLang: (l: DetkaLang) => void;
  panelEyebrow: string;
  panelTitle: string;
  panelText: string;
  panelExtra?: React.ReactNode;
  children: React.ReactNode;
  footerNote?: string;
  wide?: boolean;
}) {
  const tx = (k: string) => detkaText(lang, k);
  const year = new Date().getFullYear();
  return (
    <div className="relative min-h-screen bg-[#F8F6F3] text-[#091E3E] [color-scheme:light] lg:grid lg:grid-cols-[minmax(400px,0.82fr)_1.18fr]">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#7E100F_0%,#AB1917_40%,#C8201A_70%,#F58A1F_100%)] text-white p-12 xl:p-14">
        <DetkaFire radius="rounded-none" />
        <DetkaOrnament className="absolute -bottom-12 -right-12 w-[400px] opacity-60 pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <PannonLogo className="h-5" />
          </div>
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <DetkaLogo className="h-[18px]" />
          </div>
        </div>

        <div className="relative max-w-[460px]">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold tracking-[0.2em] uppercase mb-6">
            {panelEyebrow}
          </div>
          <h1 className="text-[40px] leading-[1.08]" style={displayFont}>
            {panelTitle}
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-white/80">{panelText}</p>
          {panelExtra && <div className="mt-8">{panelExtra}</div>}
        </div>

        <div className="relative flex items-center gap-4 rounded-lg bg-white/10 border border-white/20 backdrop-blur-sm p-4 max-w-[460px]">
          <div className="h-11 w-11 shrink-0 rounded-full bg-white text-[#091E3E] text-[13px] font-bold flex items-center justify-center">BS</div>
          <div className="min-w-0 text-[13px] leading-relaxed">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{tx("needHelp")}</div>
            <div className="font-semibold">
              {SUPPORT.name} · {tx("supportRole")}
            </div>
            <a href={`mailto:${SUPPORT.email}`} className="text-white/85 hover:text-white">{SUPPORT.email}</a>
            <span className="text-white/50"> · </span>
            <a href={`tel:${SUPPORT.phoneHref}`} className="text-white/85 hover:text-white">{SUPPORT.phone}</a>
          </div>
        </div>
      </aside>

      <div className="relative flex flex-col min-h-screen">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-[#FBDDD0]/50 blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[420px] h-[360px] rounded-full bg-[#FDE6CF]/50 blur-3xl" />
        </div>
        <header className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-8 h-[68px]">
          <div className="flex items-center gap-3 lg:invisible">
            <div className="h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center">
              <PannonLogo className="h-[18px]" />
            </div>
            <DetkaLogo className="h-6" />
          </div>
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className={`w-full ${wide ? "max-w-[620px]" : "max-w-[460px]"}`}>{children}</div>
        </main>

        <footer className="relative z-10 px-5 sm:px-8 py-5 text-[11px] text-[#8A94A8] font-medium flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <span>
            © {year} Pannon Transfer. {tx("rights")}
          </span>
          {footerNote && <span className="tracking-wide">{footerNote}</span>}
        </footer>
      </div>
    </div>
  );
}

/** Egységes gomb- és beviteli osztályok az auth oldalakhoz. */
export const authInput =
  "w-full h-[54px] px-4 bg-[#FBFAF8] border border-[#E6E0D9] rounded-lg text-[15px] text-[#091E3E] placeholder:text-[#AEB5C2] font-medium outline-none transition-all hover:border-[#CFC7BD] focus:bg-white focus:border-[#E8501C] focus:ring-4 focus:ring-[#E8501C]/15";

export const authPrimaryBtn =
  "w-full h-[56px] rounded-lg bg-gradient-to-r from-[#AB1917] via-[#C8201A] to-[#E8501C] hover:from-[#7E100F] hover:via-[#AB1917] hover:to-[#C8201A] text-white text-[14px] font-semibold tracking-wide shadow-[0_12px_30px_rgba(171,25,23,0.34)] hover:shadow-[0_16px_38px_rgba(171,25,23,0.44)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authSecondaryBtn =
  "h-[56px] px-6 rounded-lg bg-white hover:bg-[#F5F2EE] text-[#1B2D4D] text-[14px] font-semibold border border-[#E6E0D9] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authCard =
  "rounded-[12px] border border-[#E6E0D9] bg-white shadow-[0_24px_60px_rgba(9,30,62,0.10)]";
