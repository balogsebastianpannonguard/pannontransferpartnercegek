"use client";

import React from "react";
import Link from "next/link";
import { ListOrdered, LogOut, Mail, Phone, PlusCircle } from "lucide-react";
import { KRONES_LANGS, type KronesLang } from "./lang";
import { kronesText } from "./booking-i18n";

/* ------------------------------------------------------------------ */
/*  Krones arculat – hűvös, precíz, ipari                                */
/*  Krones-kék #0060AD · mélykék #052A68 · világoskék #1269CF            */
/*  cián kiemelés #0099D6 · hideg fehér #F5F8FB                          */
/* ------------------------------------------------------------------ */

export const SUPPORT = {
  name: "Balog Sebastian Máté",
  email: "balogh.sebastian@pannonguard.hu",
  phone: "+36 30 665 4135",
  phoneHref: "+36306654135",
};

/** Címsor-betű: tömör, erős groteszk – a Krones arculat feszes, műszaki karakteréhez. */
export const displayFont = {
  fontFamily:
    '"Segoe UI Variable Display", "Segoe UI", "Helvetica Neue", Helvetica, Arial, ui-sans-serif, system-ui, sans-serif',
  fontWeight: 800,
  letterSpacing: "-0.025em",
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

export function KronesLogo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src="/partners/krones/logo.svg"
      alt="Krones"
      width={155}
      height={48}
      className={`${className} w-auto`}
    />
  );
}

/** A Krones-embléma két íve – a logó jelének pontos körvonala. */
const KRONES_MARK_LEFT =
  "m2.303 11.527-2.248 1.54a.125.125 0 0 0-.053.082.129.129 0 0 0 .02.095C3.352 18.04 5.11 23.696 5.11 29.597c0 5.876-1.758 11.521-5.086 16.326a.13.13 0 0 0-.02.094.125.125 0 0 0 .052.081l2.247 1.57a.125.125 0 0 0 .184-.048l8.85-17.966a.126.126 0 0 0 0-.113l-8.85-17.966a.123.123 0 0 0-.08-.065.121.121 0 0 0-.104.017";
const KRONES_MARK_RIGHT =
  "M21.87.001a.128.128 0 0 0-.088.056l-10.963 16.75a.125.125 0 0 0-.014.11l6.603 18.916a.123.123 0 0 0 .073.076.125.125 0 0 0 .105-.005l2.42-1.283a.122.122 0 0 0 .062-.074.126.126 0 0 0-.009-.097 28.563 28.563 0 0 1-3.067-16.825c.716-5.859 3.148-11.257 7.034-15.61a.128.128 0 0 0 .032-.092.13.13 0 0 0-.043-.088L21.97.032a.127.127 0 0 0-.1-.031";

/** A Krones-embléma kis ikonként (a szöveg színét veszi fel). */
export function KronesMark({ className = "", strokeWidth: _sw }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="-0.5 -0.5 26 49" className={className} aria-hidden fill="currentColor">
      <path d={KRONES_MARK_LEFT} />
      <path d={KRONES_MARK_RIGHT} />
    </svg>
  );
}

/** Dekoratív Krones-ornamens: a nagyított embléma finom, pontos mérővonalakkal. */
export function KronesOrnament({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const stroke = tone === "light" ? "rgba(255,255,255,0.55)" : "rgba(0,96,173,0.35)";
  const fill = tone === "light" ? "rgba(255,255,255,0.22)" : "rgba(18,105,207,0.18)";
  const faint = tone === "light" ? "rgba(255,255,255,0.28)" : "rgba(0,96,173,0.18)";
  return (
    <svg viewBox="0 0 320 340" className={className} aria-hidden fill="none">
      <g stroke={faint} strokeWidth={1}>
        <circle cx={196} cy={176} r={150} strokeDasharray="2 7" />
        <circle cx={196} cy={176} r={112} />
        <path d="M24 176H320M196 8V340" strokeDasharray="1 9" strokeLinecap="round" />
      </g>
      <g transform="translate(118 26) scale(6)" fill={fill} stroke={stroke} strokeWidth={0.22} strokeLinejoin="round">
        <path d={KRONES_MARK_LEFT} />
        <path d={KRONES_MARK_RIGHT} />
      </g>
    </svg>
  );
}

export function LangSwitch({
  lang,
  onChange,
  label,
}: {
  lang: KronesLang;
  onChange: (l: KronesLang) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center p-0.5 rounded-full bg-[#EDF2F7] border border-[#D9E2EC]"
    >
      {KRONES_LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onChange(l.id)}
          aria-pressed={lang === l.id}
          title={l.full}
          className={`h-7 min-w-9 px-3 rounded-full text-[11px] font-bold tracking-wider transition-all ${
            lang === l.id
              ? "bg-[#0060AD] text-white shadow-[0_2px_8px_rgba(0,96,173,0.35)]"
              : "text-[#5E6B7D] hover:text-[#0B1B33]"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function KronesHeader({
  lang,
  onLang,
  email,
  scrolled,
  active,
  onLogout,
}: {
  lang: KronesLang;
  onLang: (l: KronesLang) => void;
  email: string;
  scrolled: boolean;
  active: "booking" | "bookings";
  onLogout: () => void;
}) {
  const tx = (k: string) => kronesText(lang, k);
  const navLink = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-4 h-9 rounded-full text-[13px] font-semibold transition-all ${
      isActive
        ? "bg-[#E1EEFA] text-[#052A68] shadow-[inset_0_0_0_1px_rgba(0,96,173,0.18)]"
        : "text-[#4A586B] hover:bg-[#EDF2F7] hover:text-[#0B1B33]"
    }`;
  const initial = (email || "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#F8FAFC]/90 backdrop-blur-xl border-b border-[#D9E2EC] shadow-[0_6px_24px_rgba(5,42,104,0.08)]"
          : "bg-[#F8FAFC]/70 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="shrink-0 h-9 px-3 rounded-full bg-white border border-[#D9E2EC] flex items-center shadow-[0_1px_3px_rgba(5,42,104,0.08)]">
            <PannonLogo className="h-[18px] sm:h-5" />
          </div>
          <span className="hidden sm:block w-1 h-1 rounded-full bg-[#0099D6]" aria-hidden />
          <KronesLogo className="h-[22px] sm:h-8" />
        </div>

        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary">
          <Link href="/krones" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/krones/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
          <div className="hidden xl:flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1269CF] to-[#0E51A0] text-white text-[13px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
              {initial}
            </div>
            <span className="text-[12px] font-semibold text-[#1F2E45] max-w-[180px] truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={tx("signOut")}
            aria-label={tx("signOut")}
            className="w-9 h-9 rounded-full bg-white border border-[#D9E2EC] flex items-center justify-center text-[#5E6B7D] hover:text-[#0B1B33] hover:border-[#B4C2D2] hover:shadow-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:hidden border-t border-[#E4EBF2] px-4 sm:px-6">
        <div className="max-w-[1180px] mx-auto flex items-center gap-1.5 h-12">
          <Link href="/krones" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/krones/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function KronesFooter({ lang }: { lang: KronesLang }) {
  const tx = (k: string) => kronesText(lang, k);
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-[#D9E2EC] bg-[#EEF3F8]/80 backdrop-blur py-10 px-6">
      <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex items-center gap-4">
          <div className="h-9 px-3 rounded-full bg-white border border-[#D9E2EC] flex items-center">
            <PannonLogo className="h-[18px]" />
          </div>
          <KronesLogo className="h-8" />
        </div>
        <div className="text-[12px] text-[#5E6B7D] leading-relaxed">
          <div className="text-[#1F2E45] font-semibold">
            {tx("needHelp")} {SUPPORT.name} · {tx("supportRole")}
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-3 gap-y-1 mt-0.5">
            <a href={`mailto:${SUPPORT.email}`} className="inline-flex items-center gap-1.5 hover:text-[#0E51A0] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              {SUPPORT.email}
            </a>
            <a href={`tel:${SUPPORT.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-[#0E51A0] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              {SUPPORT.phone}
            </a>
          </div>
          <div className="mt-1.5 text-[#8490A0]">
            © {year} Pannon Transfer. {tx("rights")}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Hűvös, tiszta háttér (hideg fehér + halvány kék fények, finom műszaki rács). */
export function KronesBackdrop() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#F5F8FB]" />
      <div className="absolute -top-40 -left-32 w-[640px] h-[640px] rounded-full bg-[#CFE4F7]/45 blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[560px] h-[560px] rounded-full bg-[#CDEEFB]/45 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[360px] rounded-full bg-[#DCEBF8]/50 blur-3xl" />
      <div className="absolute inset-0 opacity-[0.5] bg-[linear-gradient(#DCE5EE_1px,transparent_1px),linear-gradient(90deg,#DCE5EE_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_68%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Belépő / aktiváló oldalak közös kerete (kék panel + világos oldal)    */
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
  lang: KronesLang;
  onLang: (l: KronesLang) => void;
  panelEyebrow: string;
  panelTitle: string;
  panelText: string;
  panelExtra?: React.ReactNode;
  children: React.ReactNode;
  footerNote?: string;
  wide?: boolean;
}) {
  const tx = (k: string) => kronesText(lang, k);
  const year = new Date().getFullYear();
  return (
    <div className="relative min-h-screen bg-[#F5F8FB] text-[#0B1B33] [color-scheme:light] lg:grid lg:grid-cols-[minmax(400px,0.82fr)_1.18fr]">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#031B45_0%,#052A68_38%,#0060AD_78%,#0099D6_100%)] text-white p-12 xl:p-14">
        <div className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <KronesOrnament className="absolute -bottom-12 -right-12 w-[400px] opacity-60 pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <PannonLogo className="h-5" />
          </div>
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <KronesLogo className="h-7" />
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

        <div className="relative flex items-center gap-4 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm p-4 max-w-[460px]">
          <div className="h-11 w-11 shrink-0 rounded-full bg-white text-[#052A68] text-[13px] font-bold flex items-center justify-center">BS</div>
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
          <div className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-[#CFE4F7]/50 blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[420px] h-[360px] rounded-full bg-[#CDEEFB]/50 blur-3xl" />
        </div>
        <header className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-8 h-[68px]">
          <div className="flex items-center gap-3 lg:invisible">
            <div className="h-9 px-3 rounded-full bg-white border border-[#D9E2EC] flex items-center">
              <PannonLogo className="h-[18px]" />
            </div>
            <KronesLogo className="h-8" />
          </div>
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className={`w-full ${wide ? "max-w-[620px]" : "max-w-[460px]"}`}>{children}</div>
        </main>

        <footer className="relative z-10 px-5 sm:px-8 py-5 text-[11px] text-[#8490A0] font-medium flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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
  "w-full h-[54px] px-4 bg-[#F8FAFC] border border-[#D9E2EC] rounded-[10px] text-[15px] text-[#0B1B33] placeholder:text-[#A6B0BD] font-medium outline-none transition-all hover:border-[#BCC9D8] focus:bg-white focus:border-[#1269CF] focus:ring-4 focus:ring-[#1269CF]/15";

export const authPrimaryBtn =
  "w-full h-[56px] rounded-[10px] bg-gradient-to-r from-[#052A68] via-[#0060AD] to-[#1269CF] hover:from-[#031B45] hover:via-[#0E51A0] hover:to-[#0060AD] text-white text-[14px] font-semibold tracking-wide shadow-[0_12px_30px_rgba(14,81,160,0.34)] hover:shadow-[0_16px_38px_rgba(14,81,160,0.44)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authSecondaryBtn =
  "h-[56px] px-6 rounded-[10px] bg-white hover:bg-[#F0F4F8] text-[#1F2E45] text-[14px] font-semibold border border-[#D9E2EC] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authCard =
  "rounded-[18px] border border-[#D9E2EC] bg-white shadow-[0_24px_60px_rgba(5,42,104,0.10)]";
