"use client";

import React from "react";
import Link from "next/link";
import { ListOrdered, LogOut, Mail, Phone, PlusCircle } from "lucide-react";
import { KETER_LANGS, type KeterLang } from "./lang";
import { keterText } from "./booking-i18n";

/* ------------------------------------------------------------------ */
/*  Keter arculat – meleg, barátságos, lekerekített                      */
/*  Keter-piros #D71920 · mélyvörös #B5121B · éjkék #1B1E34              */
/*  korall kiemelés #F0575C · meleg fehér #F8F6F3                        */
/*  Formanyelv: a logó „kapszulája” – teljesen lekerekített elemek.      */
/* ------------------------------------------------------------------ */

export const SUPPORT = {
  name: "Balog Sebastian Máté",
  email: "balogh.sebastian@pannonguard.hu",
  phone: "+36 30 665 4135",
  phoneHref: "+36306654135",
};

/** Címsor-betű: lágy, kerekded talpas betű – a Keter „Recoleta” jellegű címsoraihoz igazítva. */
export const displayFont = {
  fontFamily:
    'Recoleta, "Cooper BT", "Hoefler Text", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif',
  fontWeight: 700,
  letterSpacing: "-0.012em",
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

export function KeterLogo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src="/partners/keter/logo.png"
      alt="Keter"
      width={1240}
      height={474}
      className={`${className} w-auto`}
    />
  );
}

/** A Keter-kapszula kis ikonként: a logó lekerekített formája (a szöveg színét veszi fel). */
export function KeterMark({ className = "", strokeWidth: _sw }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <rect x={1.5} y={6.5} width={21} height={11} rx={5.5} fill="currentColor" />
      <circle cx={7.2} cy={12} r={1.7} fill="#FFFFFF" fillOpacity={0.9} />
    </svg>
  );
}

/** Dekoratív Keter-ornamens: egymásra rétegzett, döntött kapszulák – a logó formájából építve. */
export function KeterOrnament({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const stroke = tone === "light" ? "rgba(255,255,255,0.55)" : "rgba(215,25,32,0.35)";
  const fill = tone === "light" ? "rgba(255,255,255,0.16)" : "rgba(229,52,59,0.14)";
  const faint = tone === "light" ? "rgba(255,255,255,0.26)" : "rgba(215,25,32,0.16)";
  const solid = tone === "light" ? "rgba(255,255,255,0.9)" : "rgba(215,25,32,0.8)";
  return (
    <svg viewBox="0 0 320 340" className={className} aria-hidden fill="none">
      <g transform="rotate(-24 170 180)">
        <rect x={-30} y={38} width={330} height={92} rx={46} stroke={faint} strokeWidth={1.4} strokeDasharray="3 8" />
        <rect x={34} y={112} width={300} height={104} rx={52} fill={fill} stroke={stroke} strokeWidth={1.6} />
        <rect x={84} y={200} width={236} height={84} rx={42} stroke={stroke} strokeWidth={1.4} />
        <rect x={10} y={236} width={150} height={56} rx={28} fill={fill} />
        <circle cx={86} cy={164} r={20} fill={solid} fillOpacity={0.28} />
        <circle cx={126} cy={242} r={9} fill={solid} fillOpacity={0.55} />
        <circle cx={286} cy={84} r={6} fill={solid} fillOpacity={0.7} />
      </g>
    </svg>
  );
}

export function LangSwitch({
  lang,
  onChange,
  label,
}: {
  lang: KeterLang;
  onChange: (l: KeterLang) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center p-0.5 rounded-full bg-[#F3EFEA] border border-[#E6E0D9]"
    >
      {KETER_LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onChange(l.id)}
          aria-pressed={lang === l.id}
          title={l.full}
          className={`h-7 min-w-9 px-3 rounded-full text-[11px] font-bold tracking-wider transition-all ${
            lang === l.id
              ? "bg-[#D71920] text-white shadow-[0_2px_8px_rgba(215,25,32,0.35)]"
              : "text-[#6A6C7E] hover:text-[#1B1E34]"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function KeterHeader({
  lang,
  onLang,
  email,
  scrolled,
  active,
  onLogout,
}: {
  lang: KeterLang;
  onLang: (l: KeterLang) => void;
  email: string;
  scrolled: boolean;
  active: "booking" | "bookings";
  onLogout: () => void;
}) {
  const tx = (k: string) => keterText(lang, k);
  const navLink = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-4 h-9 rounded-full text-[13px] font-semibold transition-all ${
      isActive
        ? "bg-[#FCE9EA] text-[#1B1E34] shadow-[inset_0_0_0_1px_rgba(215,25,32,0.18)]"
        : "text-[#54566A] hover:bg-[#F3EFEA] hover:text-[#1B1E34]"
    }`;
  const initial = (email || "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FBFAF8]/90 backdrop-blur-xl border-b border-[#E6E0D9] shadow-[0_6px_24px_rgba(27,30,52,0.08)]"
          : "bg-[#FBFAF8]/70 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="shrink-0 h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center shadow-[0_1px_3px_rgba(27,30,52,0.08)]">
            <PannonLogo className="h-[18px] sm:h-5" />
          </div>
          <span className="hidden sm:block w-1 h-1 rounded-full bg-[#F0575C]" aria-hidden />
          <KeterLogo className="h-[22px] sm:h-8" />
        </div>

        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary">
          <Link href="/keter" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/keter/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
          <div className="hidden xl:flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E5343B] to-[#B5121B] text-white text-[13px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm">
              {initial}
            </div>
            <span className="text-[12px] font-semibold text-[#2A2D45] max-w-[180px] truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={tx("signOut")}
            aria-label={tx("signOut")}
            className="w-9 h-9 rounded-full bg-white border border-[#E6E0D9] flex items-center justify-center text-[#6A6C7E] hover:text-[#1B1E34] hover:border-[#C8C0B5] hover:shadow-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:hidden border-t border-[#EDE8E2] px-4 sm:px-6">
        <div className="max-w-[1180px] mx-auto flex items-center gap-1.5 h-12">
          <Link href="/keter" className={navLink(active === "booking")}>
            <PlusCircle className="w-4 h-4" />
            {tx("navBooking")}
          </Link>
          <Link href="/keter/bookings" className={navLink(active === "bookings")}>
            <ListOrdered className="w-4 h-4" />
            {tx("navMyBookings")}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function KeterFooter({ lang }: { lang: KeterLang }) {
  const tx = (k: string) => keterText(lang, k);
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-[#E6E0D9] bg-[#F4F0EB]/80 backdrop-blur py-10 px-6">
      <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex items-center gap-4">
          <div className="h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center">
            <PannonLogo className="h-[18px]" />
          </div>
          <KeterLogo className="h-8" />
        </div>
        <div className="text-[12px] text-[#6A6C7E] leading-relaxed">
          <div className="text-[#2A2D45] font-semibold">
            {tx("needHelp")} {SUPPORT.name} · {tx("supportRole")}
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-3 gap-y-1 mt-0.5">
            <a href={`mailto:${SUPPORT.email}`} className="inline-flex items-center gap-1.5 hover:text-[#B5121B] transition-colors">
              <Mail className="w-3.5 h-3.5" />
              {SUPPORT.email}
            </a>
            <a href={`tel:${SUPPORT.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-[#B5121B] transition-colors">
              <Phone className="w-3.5 h-3.5" />
              {SUPPORT.phone}
            </a>
          </div>
          <div className="mt-1.5 text-[#8E8F9E]">
            © {year} Pannon Transfer. {tx("rights")}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Meleg, világos háttér (meleg fehér + halvány piros-barack fények, finom pöttyrács). */
export function KeterBackdrop() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#F8F6F3]" />
      <div className="absolute -top-40 -left-32 w-[640px] h-[640px] rounded-full bg-[#F9D9DB]/45 blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[560px] h-[560px] rounded-full bg-[#FBE3DC]/50 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[360px] rounded-full bg-[#FAE6E6]/50 blur-3xl" />
      {/* Nagy, halvány kapszulák a széleken – széles kijelzőn töltik ki az üres teret */}
      <svg className="hidden lg:block absolute -left-[150px] top-[22%] w-[520px] h-[520px] opacity-80" viewBox="0 0 520 520" fill="none">
        <g transform="rotate(-28 260 260)">
          <rect x={10} y={150} width={470} height={120} rx={60} stroke="#D71920" strokeOpacity={0.16} strokeWidth={1.6} />
          <rect x={70} y={290} width={330} height={90} rx={45} fill="#D71920" fillOpacity={0.05} />
          <rect x={150} y={60} width={300} height={70} rx={35} stroke="#D71920" strokeOpacity={0.12} strokeWidth={1.4} strokeDasharray="3 9" />
          <circle cx={70} cy={210} r={26} fill="#D71920" fillOpacity={0.09} />
          <circle cx={430} cy={335} r={8} fill="#D71920" fillOpacity={0.3} />
        </g>
      </svg>
      <svg className="hidden lg:block absolute -right-[170px] top-[48%] w-[560px] h-[560px] opacity-80" viewBox="0 0 560 560" fill="none">
        <g transform="rotate(-28 280 280)">
          <rect x={40} y={170} width={480} height={130} rx={65} fill="#1B1E34" fillOpacity={0.035} stroke="#1B1E34" strokeOpacity={0.1} strokeWidth={1.4} />
          <rect x={0} y={330} width={360} height={84} rx={42} stroke="#D71920" strokeOpacity={0.16} strokeWidth={1.6} />
          <rect x={160} y={80} width={280} height={64} rx={32} fill="#F0575C" fillOpacity={0.07} />
          <circle cx={110} cy={235} r={30} fill="#D71920" fillOpacity={0.08} />
          <circle cx={40} cy={130} r={7} fill="#D71920" fillOpacity={0.32} />
        </g>
      </svg>
      <div className="absolute inset-0 opacity-[0.55] bg-[radial-gradient(#DDD5CB_1.1px,transparent_1.1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Belépő / aktiváló oldalak közös kerete (piros panel + világos oldal)    */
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
  lang: KeterLang;
  onLang: (l: KeterLang) => void;
  panelEyebrow: string;
  panelTitle: string;
  panelText: string;
  panelExtra?: React.ReactNode;
  children: React.ReactNode;
  footerNote?: string;
  wide?: boolean;
}) {
  const tx = (k: string) => keterText(lang, k);
  const year = new Date().getFullYear();
  return (
    <div className="relative min-h-screen bg-[#F8F6F3] text-[#1B1E34] [color-scheme:light] lg:grid lg:grid-cols-[minmax(400px,0.82fr)_1.18fr]">
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#8E0E18_0%,#C0141C_40%,#D71920_70%,#F0575C_100%)] text-white p-12 xl:p-14">
        <div className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <KeterOrnament className="absolute -bottom-12 -right-12 w-[400px] opacity-60 pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <PannonLogo className="h-5" />
          </div>
          <div className="h-10 px-3.5 rounded-full bg-white flex items-center shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
            <KeterLogo className="h-7" />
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

        <div className="relative flex items-center gap-4 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-4 max-w-[460px]">
          <div className="h-11 w-11 shrink-0 rounded-full bg-white text-[#1B1E34] text-[13px] font-bold flex items-center justify-center">BS</div>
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
          <div className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-[#F9D9DB]/50 blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[420px] h-[360px] rounded-full bg-[#FBE3DC]/50 blur-3xl" />
        </div>
        <header className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-8 h-[68px]">
          <div className="flex items-center gap-3 lg:invisible">
            <div className="h-9 px-3 rounded-full bg-white border border-[#E6E0D9] flex items-center">
              <PannonLogo className="h-[18px]" />
            </div>
            <KeterLogo className="h-8" />
          </div>
          <LangSwitch lang={lang} onChange={onLang} label={tx("language")} />
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className={`w-full ${wide ? "max-w-[620px]" : "max-w-[460px]"}`}>{children}</div>
        </main>

        <footer className="relative z-10 px-5 sm:px-8 py-5 text-[11px] text-[#8E8F9E] font-medium flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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
  "w-full h-[54px] px-4 bg-[#FBFAF8] border border-[#E6E0D9] rounded-2xl text-[15px] text-[#1B1E34] placeholder:text-[#B1B0BA] font-medium outline-none transition-all hover:border-[#CFC7BD] focus:bg-white focus:border-[#E5343B] focus:ring-4 focus:ring-[#E5343B]/15";

export const authPrimaryBtn =
  "w-full h-[56px] rounded-full bg-gradient-to-r from-[#B5121B] via-[#D71920] to-[#E5343B] hover:from-[#8E0E18] hover:via-[#B5121B] hover:to-[#D71920] text-white text-[14px] font-semibold tracking-wide shadow-[0_12px_30px_rgba(181,18,27,0.34)] hover:shadow-[0_16px_38px_rgba(181,18,27,0.44)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authSecondaryBtn =
  "h-[56px] px-6 rounded-full bg-white hover:bg-[#F5F2EE] text-[#2A2D45] text-[14px] font-semibold border border-[#E6E0D9] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";

export const authCard =
  "rounded-[28px] border border-[#E6E0D9] bg-white shadow-[0_24px_60px_rgba(27,30,52,0.10)]";
