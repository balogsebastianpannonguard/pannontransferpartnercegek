"use client";

import React from "react";
import Link from "next/link";
import { ListOrdered, LogOut, Mail, Phone, PlusCircle } from "lucide-react";
import { DIEHL_LANGS, type DiehlLang } from "./lang";
import { diehlText } from "./booking-i18n";

/* ------------------------------------------------------------------ */
/*  Diehl Aviation arculat – repülőgépipari, precíz, szögletes           */
/*  grafit-fekete #0B0D10 / #15191E · Diehl-szürke #6F7D87              */
/*  aviation-kék #0096DC / #007DBA · hideg világosszürke #F2F4F6         */
/*  Formanyelv: utastér-ablakok sora, repülési ív, éles sarkok.          */
/* ------------------------------------------------------------------ */

export const SUPPORT = {
  name: "Balog Sebastian Máté",
  email: "balogh.sebastian@pannonguard.hu",
  phone: "+36 30 665 4135",
  phoneHref: "+36306654135",
};

/** Címsor-betű: szögletes, technikai hatású, nagybetűs groteszk – a Diehl honlap címsoraihoz igazítva. */
export const displayFont = {
  fontFamily:
    '"Barlow", "Montserrat", "Segoe UI Variable Display", "Segoe UI", "Helvetica Neue", Helvetica, Arial, ui-sans-serif, system-ui, sans-serif',
  fontWeight: 700,
  letterSpacing: "0.02em",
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

export function DiehlLogo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src="/partners/diehl/logo.png"
      alt="Diehl Aviation"
      width={971}
      height={327}
      className={`${className} w-auto`}
    />
  );
}

/** Utastér-ablak ikon (a szöveg színét veszi fel) – a Diehl Aviation kabinelemeire utal. */
export function DiehlMark({ className = "", strokeWidth: _sw }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <rect x={5.5} y={2.5} width={13} height={19} rx={6.5} stroke="currentColor" strokeWidth={2.4} />
      <path d="M8.2 10.5h7.6" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}

/** Dekoratív ornamens: utastér-ablakok sora és egy felszálló repülési ív. */
export function DiehlOrnament({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const line = tone === "light" ? "rgba(255,255,255,0.5)" : "rgba(0,125,186,0.4)";
  const faint = tone === "light" ? "rgba(255,255,255,0.2)" : "rgba(0,125,186,0.16)";
  const glass = tone === "light" ? "rgba(92,195,240,0.22)" : "rgba(0,150,220,0.12)";
  const windows = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 320 340" className={className} aria-hidden fill="none">
      {/* törzs-ív */}
      <path d="M-10 250 C80 236 200 232 330 244" stroke={faint} strokeWidth={1.4} />
      <path d="M-10 118 C80 104 200 100 330 112" stroke={faint} strokeWidth={1.4} />
      {windows.map((i) => (
        <g key={i} transform={`translate(${22 + i * 76} ${138 - i * 2})`}>
          <rect width={52} height={78} rx={24} fill={glass} stroke={line} strokeWidth={1.6} />
          <rect x={6} y={6} width={40} height={66} rx={19} stroke={faint} strokeWidth={1} />
          <path d={`M6 ${22 + i * 9}h40`} stroke={line} strokeWidth={1.2} />
        </g>
      ))}
      {/* repülési ív */}
      <path d="M14 316 C110 300 214 214 300 40" stroke="#5CC3F0" strokeOpacity={0.85} strokeWidth={1.8} strokeDasharray="2 9" strokeLinecap="round" />
      <g transform="translate(300 40) rotate(-62)">
        <path d="M0 0 L-16 -6 L-13 0 L-16 6 Z" fill="#5CC3F0" />
      </g>
      <circle cx={14} cy={316} r={4} fill="#5CC3F0" fillOpacity={0.8} />
    </svg>
  );
}

/** Sötét, grafit fejléc-háttér kék műszerfény-derengéssel, finom ráccsal és horizontvonallal. A szülő legyen relative. */
export function DiehlSky({ radius = "rounded-[6px]" }: { radius?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${radius}`} aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0B0D10_0%,#15191E_46%,#1D2831_100%)]" />
      <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(#FFFFFF_1px,transparent_1px),linear-gradient(90deg,#FFFFFF_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(115deg,black,transparent_70%)]" />
      <div className="absolute -top-32 right-[-8%] w-[560px] h-[420px] rounded-full bg-[#0096DC]/30 blur-[90px]" />
      <div className="absolute -bottom-40 left-[10%] w-[520px] h-[320px] rounded-full bg-[#007DBA]/25 blur-[90px]" />
      <div className="absolute inset-y-0 left-[44%] w-44 -skew-x-[24deg] bg-gradient-to-r from-white/0 via-white/[0.05] to-white/0" />
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#0096DC] via-[#5CC3F0] to-transparent" />
      <div className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-[#0096DC] to-transparent" />
    </div>
  );
}

export function LangSwitch({
  lang,
  onChange,
  label,
}: {
  lang: DiehlLang;
  onChange: (l: DiehlLang) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center p-0.5 rounded-full bg-[#EDF0F3] border border-[#DCE1E6]"
    >
      {DIEHL_LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onChange(l.id)}
          aria-pressed={lang === l.id}
          title={l.full}
          className={`h-7 min-w-9 px-3 rounded-full text-[11px] font-bold tracking-wider transition-all ${
            lang === l.id
              ? "bg-[#007DBA] text-white shadow-[0_2px_8px_rgba(0,125,186,0.35)]"
              : "text-[#6F7D87] hover:text-[#15191E]"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function DiehlHeader({
  lang,
  onLang,
  email,
  scrolled,
  active,
  onLogout,
}: {
  lang: DiehlLang;
  onLang: (l: DiehlLang) => void;
  email: string;
  scrolled: boolean;
  active: "booking" | "bookings";
  onLogout: () => void;
}) {
  const tx = (k: string) => diehlText(lang, k);
  const navLink = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-4 h-9 rounded-full text-[13px] font-semibold transition-all ${
      isActive
        ? "bg-[#E3F3FC] text-[#15191E] shadow-[inset_0_0_0_1px_rgba(0,125,186,0.18)]"
        : "text-[#596068] hover:bg-[#EDF0F3] hover:text-[#15191E]"
    }`;
  const initial = (email || "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#F9FAFB]/90 backdrop-blur-xl border-b border-[#DCE1E6] shadow-[0_6px_24px_rgba(21,25,30,0.08)]"
          : "bg-[#F9FAFB]/70 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="shrink-0 h-9 px-3 rounded-full bg-white border border-[#DCE1E6] flex items-center shadow-[0_1px_3px_rgba(21,25,30,0.08)]">
            <PannonLogo className="h-[18px] sm:h-5" />
          </div>
          <span className="hidden sm:block w-1 h-1 rounded-full bg-[#5CC3F0]" aria-hidden />
          <DiehlLogo className="h-[24px] sm:h-[34px]" />
        </div>

        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary">
          <Link href="/diehl" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/diehl/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
          <div className="hidden xl:flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0096DC] to-[#00639A] text-white text-[13px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
              {initial}
            </div>
            <span className="text-[12px] font-semibold text-[#2D3034] max-w-[180px] truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={tx("signOut")}
            aria-label={tx("signOut")}
            className="w-9 h-9 rounded-full bg-white border border-[#DCE1E6] flex items-center justify-center text-[#6F7D87] hover:text-[#15191E] hover:border-[#B6C0C9] hover:shadow-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:hidden border-t border-[#E6EAEE] px-4 sm:px-6">
        <div className="max-w-[1180px] mx-auto flex items-center gap-1.5 h-12">
          <Link href="/diehl" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/diehl/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function DiehlFooter({ lang }: { lang: DiehlLang }) {
  const tx = (k: string) => diehlText(lang, k);
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-[#DCE1E6] bg-[#EEF1F4]/80 backdrop-blur py-10 px-6">
      <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex items-center gap-4">
          <div className="h-9 px-3 rounded-full bg-white border border-[#DCE1E6] flex items-center">
            <PannonLogo className="h-[18px]" />
          </div>
          <DiehlLogo className="h-8" />
        </div>
        <div className="text-[12px] text-[#6F7D87] leading-relaxed">
          <div className="text-[#2D3034] font-semibold">
            {tx("needHelp")} {SUPPORT.name} · {tx("supportRole")}
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-3 gap-y-1 mt-0.5">
            <a href={`mailto:${SUPPORT.email}`} className="inline-flex items-center gap-1.5 hover:text-[#00639A] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              {SUPPORT.email}
            </a>
            <a href={`tel:${SUPPORT.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-[#00639A] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              {SUPPORT.phone}
            </a>
          </div>
          <div className="mt-1.5 text-[#8C969E]">
            © {year} Pannon Transfer. {tx("rights")}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Hideg, világos háttér halvány kék fényekkel, finom műszaki ráccsal és repülési ívekkel a széleken. */
export function DiehlBackdrop() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#F2F4F6]" />
      <div className="absolute -top-40 -left-32 w-[640px] h-[640px] rounded-full bg-[#CFE9F8]/45 blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[560px] h-[560px] rounded-full bg-[#D8EEF9]/50 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[360px] rounded-full bg-[#DDE3EA]/60 blur-3xl" />
      <div className="absolute inset-0 opacity-[0.55] bg-[linear-gradient(#DCE1E6_1px,transparent_1px),linear-gradient(90deg,#DCE1E6_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_68%)]" />
      <svg className="hidden lg:block absolute left-0 top-[26%] w-[360px] h-[560px]" viewBox="0 0 360 560" fill="none">
        <path d="M-20 540 C120 480 240 300 300 40" stroke="#007DBA" strokeOpacity={0.28} strokeWidth={1.6} strokeDasharray="3 10" strokeLinecap="round" />
        <path d="M-40 470 C80 420 180 280 230 90" stroke="#6F7D87" strokeOpacity={0.22} strokeWidth={1.2} />
        <g transform="translate(300 40) rotate(-72)"><path d="M0 0 L-18 -7 L-14 0 L-18 7 Z" fill="#007DBA" fillOpacity={0.55} /></g>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={40 + i * 58} y={380 - i * 70} width={38} height={58} rx={17} stroke="#6F7D87" strokeOpacity={0.22} strokeWidth={1.4} fill="#0096DC" fillOpacity={0.04} />
        ))}
      </svg>
      <svg className="hidden lg:block absolute right-0 top-[44%] w-[360px] h-[560px]" viewBox="0 0 360 560" fill="none">
        <path d="M380 540 C240 480 120 300 60 40" stroke="#007DBA" strokeOpacity={0.28} strokeWidth={1.6} strokeDasharray="3 10" strokeLinecap="round" />
        <path d="M400 470 C280 420 180 280 130 90" stroke="#6F7D87" strokeOpacity={0.22} strokeWidth={1.2} />
        <g transform="translate(60 40) rotate(-108)"><path d="M0 0 L-18 -7 L-14 0 L-18 7 Z" fill="#007DBA" fillOpacity={0.55} /></g>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={282 - i * 58} y={380 - i * 70} width={38} height={58} rx={17} stroke="#6F7D87" strokeOpacity={0.22} strokeWidth={1.4} fill="#0096DC" fillOpacity={0.04} />
        ))}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Belépő / aktiváló oldalak közös kerete (grafit panel + világos oldal)    */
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
  lang: DiehlLang;
  onLang: (l: DiehlLang) => void;
  panelEyebrow: string;
  panelTitle: string;
  panelText: string;
  panelExtra?: React.ReactNode;
  children: React.ReactNode;
  footerNote?: string;
  wide?: boolean;
}) {
  const tx = (k: string) => diehlText(lang, k);
  const year = new Date().getFullYear();
  return (
    <div className="relative min-h-screen bg-[#F2F4F6] text-[#15191E] [color-scheme:light] lg:grid lg:grid-cols-[minmax(400px,0.82fr)_1.18fr]">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B0D10] text-white p-12 xl:p-14">
        <DiehlSky radius="rounded-none" />
        <DiehlOrnament className="absolute -bottom-12 -right-12 w-[400px] opacity-60 pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <PannonLogo className="h-5" />
          </div>
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <DiehlLogo className="h-7" />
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

        <div className="relative flex items-center gap-4 rounded-md bg-white/10 border border-white/20 backdrop-blur-sm p-4 max-w-[460px]">
          <div className="h-11 w-11 shrink-0 rounded-full bg-white text-[#15191E] text-[13px] font-bold flex items-center justify-center">BS</div>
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
          <div className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-[#CFE9F8]/50 blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[420px] h-[360px] rounded-full bg-[#D8EEF9]/50 blur-3xl" />
        </div>
        <header className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-8 h-[68px]">
          <div className="flex items-center gap-3 lg:invisible">
            <div className="h-9 px-3 rounded-full bg-white border border-[#DCE1E6] flex items-center">
              <PannonLogo className="h-[18px]" />
            </div>
            <DiehlLogo className="h-8" />
          </div>
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className={`w-full ${wide ? "max-w-[620px]" : "max-w-[460px]"}`}>{children}</div>
        </main>

        <footer className="relative z-10 px-5 sm:px-8 py-5 text-[11px] text-[#8C969E] font-medium flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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
  "w-full h-[54px] px-4 bg-[#F9FAFB] border border-[#DCE1E6] rounded-md text-[15px] text-[#15191E] placeholder:text-[#B4BBC1] font-medium outline-none transition-all hover:border-[#BFC8D0] focus:bg-white focus:border-[#0096DC] focus:ring-4 focus:ring-[#0096DC]/15";

export const authPrimaryBtn =
  "w-full h-[56px] rounded-[4px] bg-gradient-to-r from-[#00639A] via-[#007DBA] to-[#0096DC] hover:from-[#0A4466] hover:via-[#00639A] hover:to-[#007DBA] text-white text-[14px] font-semibold tracking-wide shadow-[0_12px_30px_rgba(0,99,154,0.34)] hover:shadow-[0_16px_38px_rgba(0,99,154,0.44)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authSecondaryBtn =
  "h-[56px] px-6 rounded-[4px] bg-white hover:bg-[#F0F3F5] text-[#2D3034] text-[14px] font-semibold border border-[#DCE1E6] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authCard =
  "rounded-[6px] border border-[#DCE1E6] bg-white shadow-[0_24px_60px_rgba(21,25,30,0.10)]";
