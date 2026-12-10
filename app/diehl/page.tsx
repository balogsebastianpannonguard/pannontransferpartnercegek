"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Briefcase,
  Building,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ListOrdered,
  Loader2,
  Luggage,
  Mail,
  Map,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Plane,
  Plus,
  ShieldCheck,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getTravelConditions } from "@/lib/travel-conditions";
import DiehlPremiumLogin from "./components/DiehlPremiumLogin";
import { useDiehlLang, type DiehlLang } from "./lang";
import { diehlText, translateDiehlServerMessage } from "./booking-i18n";
import {
  DiehlMark,
  DiehlSky,
  DiehlBackdrop,
  PannonLogo,
  DiehlFooter,
  DiehlHeader,
  DiehlLogo,
  DiehlOrnament,
  displayFont,
} from "./ui";

interface DiehlPortalUser {
  email: string;
  company?: string;
  role?: string;
}

type TransferType = "standard" | "executive";
type PlaceType = "airport" | "other";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONDITIONS = getTravelConditions("diehl");
const COMPANY = "Diehl Aviation";

const inputShell = (invalid: boolean) =>
  `group w-full rounded-md bg-[#F9FAFB] border px-4 py-3.5 flex items-center gap-3 transition-all duration-200 ${
    invalid
      ? "border-red-400 bg-red-50/40 ring-4 ring-red-500/10"
      : "border-[#DCE1E6] hover:border-[#BFC8D0] focus-within:bg-white focus-within:border-[#0096DC] focus-within:ring-4 focus-within:ring-[#0096DC]/15"
  }`;

const inputBase =
  "bg-transparent border-none outline-none w-full text-[15px] font-medium text-[#15191E] placeholder:text-[#B4BBC1]";

const iconCls = (invalid: boolean) =>
  `w-4 h-4 shrink-0 transition-colors ${invalid ? "text-red-500" : "text-[#A4ACB3] group-focus-within:text-[#007DBA]"}`;

function todayLocal(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function Label({
  htmlFor,
  children,
  required,
  optionalText,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
  optionalText?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#6F7D87] mb-2 ml-1"
    >
      <span>{children}</span>
      {required && <span className="text-[#5CC3F0]">*</span>}
      {optionalText && (
        <span className="normal-case tracking-normal font-medium text-[#A4ACB3]">· {optionalText}</span>
      )}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message: string | null }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-2 ml-1 text-[12px] text-red-600 font-medium flex items-center gap-1.5 overflow-hidden"
        >
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function SectionHeader({
  index,
  icon,
  title,
  subtitle,
}: {
  index: number;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-4 mb-7">
      <div className="relative shrink-0 w-12 h-12 rounded-md bg-gradient-to-br from-[#0096DC] to-[#00639A] flex items-center justify-center text-white shadow-[0_10px_24px_rgba(0,99,154,0.28)]">
        {icon}
        <span className="absolute -top-2 -right-2 w-[22px] h-[22px] rounded-full bg-[#5CC3F0] border-2 border-white text-[10px] font-black flex items-center justify-center text-white">
          {index}
        </span>
      </div>
      <div className="min-w-0 pt-0.5">
        <h2 className="text-[22px] leading-tight text-[#15191E]" style={displayFont}>
          {title}
        </h2>
        <p className="text-[13px] text-[#6F7D87] mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string; icon: React.ReactNode }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#EDF0F3] border border-[#DCE1E6]">
      {options.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.id)}
            className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px] font-semibold transition-all duration-200 ${
              selected
                ? "bg-[#007DBA] text-white shadow-[0_4px_14px_rgba(0,125,186,0.35)]"
                : "text-[#6F7D87] hover:text-[#15191E] hover:bg-white/70"
            }`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Counter({
  id,
  icon,
  value,
  min,
  max,
  onChange,
  decreaseLabel,
  increaseLabel,
}: {
  id: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
}) {
  const btn =
    "w-10 h-10 rounded-full bg-white border border-[#DCE1E6] flex items-center justify-center text-[#00639A] transition-all hover:bg-[#E3F3FC] hover:border-[#73C2EC] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-[#DCE1E6]";
  return (
    <div className="w-full rounded-md bg-[#F9FAFB] border border-[#DCE1E6] px-3 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-3 pl-1.5 text-[#A4ACB3]">
        {icon}
        <output id={id} className="text-xl font-bold text-[#15191E] tabular-nums min-w-6">
          {value}
        </output>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={decreaseLabel} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={btn}>
          <Minus className="w-4 h-4" />
        </button>
        <button type="button" aria-label={increaseLabel} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className={btn}>
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function DiehlLandingPage() {
  const router = useRouter();
  const [lang, setLang] = useDiehlLang();
  const tx = (key: string, params?: Record<string, string | number>) => diehlText(lang, key, params);

  const [scrolled, setScrolled] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authedUser, setAuthedUser] = useState<DiehlPortalUser | null>(null);
  const [bootDone, setBootDone] = useState(false);

  const [formLoading, setFormLoading] = useState(false);
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastBookingCode, setLastBookingCode] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [blurred, setBlurred] = useState<Record<string, boolean>>({});

  const [travelerEmail, setTravelerEmail] = useState("");
  const [travelerName, setTravelerName] = useState("");
  const [travelerPhone, setTravelerPhone] = useState("");
  const [secondTravelerEmail, setSecondTravelerEmail] = useState("");
  const [secondTravelerPhone, setSecondTravelerPhone] = useState("");
  const [fromAddress, setFromAddress] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [commentText, setCommentText] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank">("card");
  const [fromType, setFromType] = useState<PlaceType>("airport");
  const [toType, setToType] = useState<PlaceType>("other");
  const [travelers, setTravelers] = useState(1);
  const [luggage, setLuggage] = useState(1);
  const [transferType, setTransferType] = useState<TransferType>("standard");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!authedUser || bootDone) return;
    const timer = setTimeout(() => setBootDone(true), 1500);
    return () => clearTimeout(timer);
  }, [authedUser, bootDone]);

  const portalBooting = !!authedUser && !bootDone;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/diehl-auth/session", { cache: "no-store" });
        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          if (json?.success && json?.user) setAuthedUser(json.user);
        }
      } catch {}
      if (active) setAuthChecked(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/diehl-auth/logout", { method: "POST" });
    } catch {}
    setAuthedUser(null);
    setBootDone(false);
  };

  const maxPax = CONDITIONS.maxPax[transferType];
  const maxLuggage = travelers * CONDITIONS.maxLuggagePerPax[transferType];

  const changeTransferType = (next: TransferType) => {
    setTransferType(next);
    const nextTravelers = Math.min(travelers, CONDITIONS.maxPax[next]);
    setTravelers(nextTravelers);
    setLuggage((l) => Math.min(l, nextTravelers * CONDITIONS.maxLuggagePerPax[next]));
  };

  const changeTravelers = (next: number) => {
    setTravelers(next);
    setLuggage((l) => Math.min(l, next * CONDITIONS.maxLuggagePerPax[transferType]));
  };

  const fieldLabels: Record<string, string> = {
    travelerEmail: tx("fEmail"),
    travelerName: tx("fName"),
    travelerPhone: tx("fPhone"),
    fromAddress: tx("fFromAddress"),
    toAddress: tx("fToAddress"),
    flightNumber: tx("fFlight"),
    pickupDate: tx("fDate"),
    pickupTime: tx("fTime"),
  };

  const fieldValues: Record<string, string> = {
    travelerEmail,
    travelerName,
    travelerPhone,
    fromAddress,
    toAddress,
    flightNumber,
    pickupDate,
    pickupTime,
  };

  const fieldError = (key: string, force = false): string | null => {
    if (!force && !attempted && !blurred[key]) return null;
    const value = (fieldValues[key] || "").trim();
    if (!value) return tx("errRequired", { field: fieldLabels[key] });
    if (key === "travelerEmail" && !EMAIL_REGEX.test(value)) return tx("errEmail");
    return null;
  };

  const validKeys = Object.keys(fieldValues).filter((key) => {
    const value = fieldValues[key].trim();
    if (!value) return false;
    if (key === "travelerEmail") return EMAIL_REGEX.test(value);
    return true;
  });
  const requiredTotal = Object.keys(fieldValues).length;
  const progressPct = Math.round((validKeys.length / requiredTotal) * 100);

  const markBlurred = (key: string) => setBlurred((prev) => ({ ...prev, [key]: true }));

  const resetForm = () => {
    setTravelerEmail("");
    setTravelerName("");
    setTravelerPhone("");
    setSecondTravelerEmail("");
    setSecondTravelerPhone("");
    setFromAddress("");
    setToAddress("");
    setFlightNumber("");
    setPickupDate("");
    setPickupTime("");
    setCommentText("");
    setPaymentMethod("card");
    setFromType("airport");
    setToType("other");
    setTravelers(1);
    setLuggage(1);
    setTransferType("standard");
    setSubmitErrors([]);
    setSubmitSuccess(false);
    setLastBookingCode(null);
    setAttempted(false);
    setBlurred({});
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (formLoading) return;
    setSubmitErrors([]);
    setAttempted(true);

    const problems = Object.keys(fieldValues)
      .filter((key) => fieldError(key, true) !== null)
      .map((key) => `field:${key}`);
    if (problems.length > 0) {
      setSubmitErrors(problems);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setFormLoading(true);
    try {
      const payload = {
        travelerEmail: travelerEmail.trim(),
        travelerName: travelerName.trim(),
        travelerPhone: travelerPhone.trim(),
        secondTravelerEmail: secondTravelerEmail.trim() || undefined,
        secondTravelerPhone: secondTravelerPhone.trim() || undefined,
        companyName: COMPANY,
        paymentMethod,
        transferType,
        fromType,
        fromAddress: fromAddress.trim(),
        toType,
        toAddress: toAddress.trim(),
        flightNumber: flightNumber.trim(),
        pickupDate,
        pickupTime,
        travelers,
        luggage,
        comment: commentText.trim() || undefined,
        language: lang,
      };
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-partner-portal": "diehl" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201 && data?.success && data?.booking) {
        setSubmitSuccess(true);
        setLastBookingCode(data.booking.bookingCode);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.status === 400) {
        const errs: string[] =
          data?.errors && Array.isArray(data.errors) && data.errors.length
            ? data.errors.map((m: string) => `srv:${m}`)
            : ["i18n:errInvalid"];
        setSubmitErrors(errs);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.status === 401) {
        setAuthedUser(null);
        setBootDone(false);
      } else if (res.status === 500) {
        setSubmitErrors(["i18n:errServer"]);
      } else {
        setSubmitErrors(["i18n:errUnexpected"]);
      }
    } catch {
      setSubmitErrors(["i18n:errNetwork"]);
    } finally {
      setFormLoading(false);
    }
  };

  const renderSubmitError = (token: string): string => {
    if (token.startsWith("field:")) return fieldError(token.slice(6), true) || "";
    if (token.startsWith("srv:")) return translateDiehlServerMessage(lang, token.slice(4));
    if (token.startsWith("i18n:")) return tx(token.slice(5));
    return token;
  };

  const minDate = useMemo(() => todayLocal(), []);

  if (!authChecked) {
    return (
      <div className="relative min-h-screen bg-[#F2F4F6] text-[#15191E] flex flex-col [color-scheme:light]">
        <DiehlBackdrop />
        <div className="relative z-10 w-full border-b border-[#DCE1E6] bg-[#F9FAFB]/80 backdrop-blur-md">
          <div className="max-w-[1180px] mx-auto px-6 h-[68px] flex items-center gap-4">
            <div className="h-9 px-3 rounded-full bg-white border border-[#DCE1E6] flex items-center">
              <PannonLogo className="h-5" />
            </div>
            <span className="w-1 h-1 rounded-full bg-[#5CC3F0]" />
            <DiehlLogo className="h-8" />
          </div>
        </div>
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center gap-5"
          >
            <div className="w-14 h-14 rounded-md bg-[#E3F3FC] border border-[#A5D8F3] flex items-center justify-center">
              <DiehlMark className="w-7 h-7 text-[#007DBA] animate-pulse" />
            </div>
            <div className="flex items-center gap-2.5">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
                className="w-5 h-5 rounded-full border-2 border-[#DCE1E6] border-t-[#007DBA]"
              />
              <p className="text-[14px] text-[#596068] font-semibold tracking-wide">{tx("checkingAccess")}</p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (!authedUser) {
    return <DiehlPremiumLogin _onSuccess={setAuthedUser} />;
  }

  if (portalBooting) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#F2F4F6] flex flex-col items-center justify-center overflow-hidden [color-scheme:light]">
        <DiehlBackdrop />
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center"
        >
          <div className="relative mb-9">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 14, ease: "linear", repeat: Infinity }}
              className="absolute -inset-6 rounded-full border border-dashed border-[#73C2EC]"
            />
            <div className="relative h-24 w-24 rounded-full bg-white border border-[#DCE1E6] shadow-[0_18px_50px_rgba(0,125,186,0.18)] flex items-center justify-center">
              <DiehlLogo className="h-9" />
            </div>
          </div>
          <div className="flex items-center gap-4 mb-3">
            <span className="text-2xl tracking-[0.25em] text-[#2D3034]" style={displayFont}>
              PANNON
            </span>
            <span className="w-px h-6 bg-[#C5CDD4]" />
            <span className="text-2xl font-black tracking-[0.18em] text-[#007DBA]">Diehl Aviation</span>
          </div>
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#8C969E] font-medium">{tx("premiumTag")}</p>
          <div className="mt-10 w-60">
            <div className="h-[3px] w-full bg-[#E2E7EB] relative overflow-hidden rounded-full">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.1, ease: [0.7, 0, 0.3, 1], delay: 0.2 }}
                className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-[#73C2EC] to-[#007DBA]"
              />
            </div>
            <motion.div
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="mt-4 text-center text-[10px] tracking-[0.25em] text-[#007DBA] uppercase font-bold"
            >
              {tx("preparing")}
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  const errorId = (key: string) => `err-${key}`;
  const describedBy = (key: string) => (fieldError(key) ? errorId(key) : undefined);

  return (
    <div className="relative min-h-screen text-[#2D3034] font-sans selection:bg-[#0096DC]/30 overflow-x-hidden [color-scheme:light]">
      <DiehlBackdrop />

      <DiehlHeader
        lang={lang}
        onLang={(l: DiehlLang) => setLang(l)}
        email={authedUser.email}
        scrolled={scrolled}
        active="booking"
        onLogout={handleLogout}
      />

      <main id="booking" className="relative z-10 pt-[124px] lg:pt-[92px] pb-24 px-4 sm:px-6">
        <div className="max-w-[1000px] mx-auto w-full">
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-[6px] bg-[#0B0D10] px-7 sm:px-12 pt-10 pb-[104px] shadow-[0_30px_70px_rgba(0,99,154,0.30)]"
          >
            <DiehlSky />
            <DiehlOrnament className="absolute -bottom-10 right-0 sm:right-4 w-56 sm:w-[330px] opacity-90 pointer-events-none" />

            {/* Díszítő „útvonal” kártya – csak széles kijelzőn */}
            <motion.div
              initial={{ opacity: 0, y: 12, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block absolute right-10 top-9 w-[272px] rounded-[6px] bg-[#0B0D10]/60 border border-[#5CC3F0]/35 backdrop-blur-md p-4 shadow-[0_18px_44px_rgba(0,0,0,0.35)]"
              aria-hidden
            >
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/75">{tx("heroRouteLabel")}</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="w-10 h-10 rounded-full bg-white text-[#007DBA] flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.3)]">
                    <Plane className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-white/90">{tx("heroRouteFrom")}</span>
                </div>
                <div className="relative flex-1 h-10 -mt-5">
                  <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#5CC3F0]/60" />
                  <motion.span
                    animate={{ left: ["4%", "82%", "4%"] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#5CC3F0] shadow-[0_0_14px_4px_rgba(0,150,220,0.8)]"
                  />
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5CC3F0] to-[#007DBA] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(0,150,220,0.5)]">
                    <MapPin className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-white/90">{tx("heroRouteTo")}</span>
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2 rounded-full bg-white/[0.16] border border-white/25 px-3 py-1.5 text-[11px] font-semibold text-white/95">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                {tx("heroRouteNote")}
              </div>
            </motion.div>

            <div className="relative max-w-[560px]">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold tracking-[0.2em] uppercase text-white/95 mb-5">
                <DiehlMark className="w-3.5 h-3.5" />
                {tx("heroEyebrow")}
              </div>
              <h1 className="text-[30px] sm:text-[44px] leading-[1.08] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]" style={displayFont}>
                {tx("heroTitle")}
              </h1>
              <div className="mt-4 h-[3px] w-24 bg-gradient-to-r from-[#0096DC] to-[#5CC3F0]" aria-hidden />
              <p className="mt-4 text-[15px] sm:text-base text-white/85 leading-relaxed">{tx("heroSubtitle")}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { icon: <Plane className="w-3.5 h-3.5" />, label: tx("heroChip1") },
                  { icon: <Mail className="w-3.5 h-3.5" />, label: tx("heroChip2") },
                  { icon: <ListOrdered className="w-3.5 h-3.5" />, label: tx("heroChip3") },
                ].map((chip) => (
                  <span
                    key={chip.label}
                    className="inline-flex items-center gap-2 h-8 pl-1.5 pr-3.5 rounded-full bg-white/[0.13] border border-white/25 text-[12px] font-semibold text-white"
                  >
                    <span className="w-5 h-5 rounded-full bg-white text-[#007DBA] flex items-center justify-center">{chip.icon}</span>
                    {chip.label}
                  </span>
                ))}
              </div>
            </div>
          </motion.section>

          {submitSuccess ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative -mt-14 mx-auto max-w-[820px] overflow-hidden rounded-[6px] bg-white border border-[#DCE1E6] shadow-[0_30px_80px_rgba(21,25,30,0.14)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#73C2EC] via-[#007DBA] to-[#5CC3F0]" />
              <div className="p-8 sm:p-14 flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0, rotate: -120 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                  className="w-24 h-24 rounded-full bg-[#E3F3FC] flex items-center justify-center border border-[#A5D8F3] shadow-[0_0_50px_rgba(0,150,220,0.25)] mb-8"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#007DBA]" strokeWidth={2.2} />
                </motion.div>
                <h2 className="text-[30px] text-[#15191E] mb-3" style={displayFont}>
                  {tx("okTitle")}
                </h2>
                <p className="text-[#6F7D87] text-[15px] mb-8">{tx("okSub")}</p>

                <div className="mb-8">
                  <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8C969E] mb-2 block">{tx("okCode")}</span>
                  <div className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#F1F9FE] border border-[#A5D8F3]">
                    <span className="text-3xl sm:text-4xl font-black text-[#15191E] tracking-wider font-mono">#{lastBookingCode}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 max-w-md mb-10 p-4 rounded-md bg-[#F3FAFE] border border-[#D6ECF8] text-left">
                  <ShieldCheck className="w-4 h-4 text-[#5CC3F0] shrink-0 mt-0.5" />
                  <p className="text-[13px] text-[#596068] leading-relaxed">{tx("okNote")}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                  <button
                    type="button"
                    onClick={() => router.push("/diehl/bookings")}
                    className="py-3.5 px-5 rounded-full bg-gradient-to-r from-[#007DBA] to-[#0096DC] hover:from-[#00639A] hover:to-[#007DBA] text-white font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(0,125,186,0.35)] active:scale-[0.98]"
                  >
                    <ListOrdered className="w-4 h-4" />
                    {tx("okMyBookings")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="py-3.5 px-5 rounded-full bg-white border border-[#DCE1E6] hover:bg-[#F0F3F5] text-[#2D3034] font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <Plus className="w-4 h-4" />
                    {tx("okNew")}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.form
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative -mt-14 mx-auto max-w-[820px] overflow-hidden rounded-[6px] bg-white border border-[#DCE1E6] shadow-[0_30px_80px_rgba(21,25,30,0.14)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#73C2EC] via-[#007DBA] to-[#5CC3F0]" aria-hidden />
              <div className="px-6 sm:px-10 pt-6 pb-5 border-b border-[#E8ECEF] bg-[#FCFDFD]">
                <div className="flex items-center justify-between text-[12px] font-medium mb-2.5">
                  <span className="text-[#6F7D87]">{tx("progress")}</span>
                  <span className="tabular-nums text-[#15191E] font-bold">
                    {validKeys.length}/{requiredTotal}
                  </span>
                </div>
                <div
                  className="h-2 rounded-full bg-[#E8ECEF] overflow-hidden"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPct}
                  aria-label={tx("progress")}
                >
                  <motion.div
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-[#73C2EC] via-[#0096DC] to-[#007DBA]"
                  />
                </div>
              </div>

              <div className="px-6 sm:px-10 py-9 space-y-12">
                <AnimatePresence initial={false}>
                  {submitErrors.length > 0 && (
                    <motion.div
                      key="errors"
                      role="alert"
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-md bg-red-50 border border-red-200 p-5">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                            <XCircle className="w-4 h-4 text-red-500" />
                          </div>
                          <p className="text-[14px] font-semibold text-red-700">{tx("errFixTitle")}</p>
                        </div>
                        <ul className="space-y-1.5 pl-11">
                          {submitErrors.map((err, idx) => (
                            <li key={idx} className="text-[13px] text-red-700/90 flex items-start gap-2 leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
                              <span>{renderSubmitError(err)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 1 — Utas és cég */}
                <section aria-labelledby="sec-traveler">
                  <div id="sec-traveler">
                    <SectionHeader index={1} icon={<Users className="w-5 h-5" />} title={tx("secTraveler")} subtitle={tx("secTravelerSub")} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <Label htmlFor="diehl-email" required>{tx("fEmail")}</Label>
                      <div className={inputShell(!!fieldError("travelerEmail"))}>
                        <Mail className={iconCls(!!fieldError("travelerEmail"))} />
                        <input
                          id="diehl-email"
                          type="email"
                          autoComplete="email"
                          value={travelerEmail}
                          onChange={(e) => setTravelerEmail(e.target.value)}
                          onBlur={() => markBlurred("travelerEmail")}
                          placeholder={tx("fEmailPh")}
                          aria-invalid={!!fieldError("travelerEmail")}
                          aria-describedby={describedBy("travelerEmail")}
                          className={inputBase}
                        />
                      </div>
                      <FieldError id={errorId("travelerEmail")} message={fieldError("travelerEmail")} />
                    </div>

                    <div>
                      <Label htmlFor="diehl-name" required>{tx("fName")}</Label>
                      <div className={inputShell(!!fieldError("travelerName"))}>
                        <Users className={iconCls(!!fieldError("travelerName"))} />
                        <input
                          id="diehl-name"
                          type="text"
                          autoComplete="name"
                          value={travelerName}
                          onChange={(e) => setTravelerName(e.target.value)}
                          onBlur={() => markBlurred("travelerName")}
                          placeholder={tx("fNamePh")}
                          aria-invalid={!!fieldError("travelerName")}
                          aria-describedby={describedBy("travelerName")}
                          className={inputBase}
                        />
                      </div>
                      <FieldError id={errorId("travelerName")} message={fieldError("travelerName")} />
                    </div>

                    <div>
                      <Label htmlFor="diehl-company">{tx("fCompany")}</Label>
                      <div className="w-full rounded-md bg-[#F1F9FE] border border-[#C9E6F7] px-4 py-3.5 flex items-center gap-3">
                        <Briefcase className="w-4 h-4 text-[#0096DC] shrink-0" />
                        <input
                          id="diehl-company"
                          type="text"
                          value={COMPANY}
                          readOnly
                          tabIndex={-1}
                          className="bg-transparent border-none outline-none w-full text-[15px] font-bold text-[#15191E] cursor-not-allowed"
                        />
                        <Check className="w-4 h-4 text-[#007DBA] shrink-0" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="diehl-phone" required>{tx("fPhone")}</Label>
                      <div className={inputShell(!!fieldError("travelerPhone"))}>
                        <Phone className={iconCls(!!fieldError("travelerPhone"))} />
                        <input
                          id="diehl-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={travelerPhone}
                          onChange={(e) => setTravelerPhone(e.target.value)}
                          onBlur={() => markBlurred("travelerPhone")}
                          placeholder={tx("fPhonePh")}
                          aria-invalid={!!fieldError("travelerPhone")}
                          aria-describedby={describedBy("travelerPhone")}
                          className={inputBase}
                        />
                      </div>
                      <p className="mt-2 ml-1 text-[12px] text-[#8C969E]">{tx("fPhoneHint")}</p>
                      <FieldError id={errorId("travelerPhone")} message={fieldError("travelerPhone")} />
                    </div>
                  </div>

                  <div className="mt-6 rounded-lg bg-[#F3FAFE] border border-[#D6ECF8] p-5">
                    <div className="flex items-center gap-2.5 mb-4 text-[12px] font-bold tracking-[0.14em] uppercase text-[#6F7D87]">
                      <UserPlus className="w-4 h-4 text-[#5CC3F0]" />
                      {tx("secondTraveler")}
                      <span className="normal-case tracking-normal font-medium text-[#A4ACB3]">· {tx("optional")}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="diehl-email2">{tx("fSecondEmail")}</Label>
                        <div className={inputShell(false)}>
                          <Mail className={iconCls(false)} />
                          <input
                            id="diehl-email2"
                            type="email"
                            value={secondTravelerEmail}
                            onChange={(e) => setSecondTravelerEmail(e.target.value)}
                            placeholder={tx("optionalPh")}
                            className={inputBase}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="diehl-phone2">{tx("fSecondPhone")}</Label>
                        <div className={inputShell(false)}>
                          <Phone className={iconCls(false)} />
                          <input
                            id="diehl-phone2"
                            type="tel"
                            inputMode="tel"
                            value={secondTravelerPhone}
                            onChange={(e) => setSecondTravelerPhone(e.target.value)}
                            placeholder={tx("optionalPh")}
                            className={inputBase}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2 — Szolgáltatás és fizetés */}
                <section aria-labelledby="sec-service">
                  <div id="sec-service">
                    <SectionHeader index={2} icon={<CreditCard className="w-5 h-5" />} title={tx("secService")} subtitle={tx("secServiceSub")} />
                  </div>

                  <div className="space-y-6">
                    <div>
                      <Label required>{tx("fTransferType")}</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label={tx("fTransferType")}>
                        {(
                          [
                            { id: "standard", title: tx("typeStandard"), sub: tx("typeStandardSub") },
                            { id: "executive", title: tx("typeExecutive"), sub: tx("typeExecutiveSub") },
                          ] as { id: TransferType; title: string; sub: string }[]
                        ).map((opt) => {
                          const selected = transferType === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => changeTransferType(opt.id)}
                              className={`relative text-left rounded-lg border-2 px-5 py-4 transition-all duration-200 active:scale-[0.99] ${
                                selected
                                  ? "bg-[#F1F9FE] border-[#0096DC] shadow-[0_12px_30px_rgba(0,125,186,0.16)]"
                                  : "bg-white border-[#DCE1E6] hover:border-[#8FCFF0]"
                              }`}
                            >
                              <span
                                className={`absolute top-4 right-4 w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                                  selected ? "bg-[#007DBA] border-[#007DBA] text-white" : "border-[#C5CDD4] text-transparent"
                                }`}
                              >
                                <Check className="w-3 h-3" strokeWidth={3} />
                              </span>
                              <span className="block text-[17px] text-[#15191E]" style={displayFont}>{opt.title}</span>
                              <span className="block text-[12px] text-[#6F7D87] mt-0.5">{opt.sub}</span>
                              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#007DBA]">
                                <Users className="w-3.5 h-3.5" />
                                {tx("upToPax", { n: CONDITIONS.maxPax[opt.id] })}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Label required>{tx("fPayment")}</Label>
                      <Segmented<"card" | "bank">
                        label={tx("fPayment")}
                        value={paymentMethod}
                        onChange={setPaymentMethod}
                        options={[
                          { id: "card", label: tx("payCard"), icon: <CreditCard className="w-4 h-4" /> },
                          { id: "bank", label: tx("payBank"), icon: <Building className="w-4 h-4" /> },
                        ]}
                      />
                    </div>
                  </div>
                </section>

                {/* 3 — Útvonal és időpont */}
                <section aria-labelledby="sec-route">
                  <div id="sec-route">
                    <SectionHeader index={3} icon={<MapPin className="w-5 h-5" />} title={tx("secRoute")} subtitle={tx("secRouteSub")} />
                  </div>

                  <div className="relative space-y-3">
                    <div className="rounded-lg bg-[#F3FAFE] border border-[#D6ECF8] p-5 space-y-4">
                      <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#6F7D87]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0096DC] ring-4 ring-[#0096DC]/20" />
                        {tx("fFrom")}
                      </div>
                      <Segmented<PlaceType>
                        label={tx("fFrom")}
                        value={fromType}
                        onChange={setFromType}
                        options={[
                          { id: "airport", label: tx("typeAirport"), icon: <Plane className="w-4 h-4" /> },
                          { id: "other", label: tx("typeOther"), icon: <Map className="w-4 h-4" /> },
                        ]}
                      />
                      <div>
                        <Label htmlFor="diehl-from" required>{tx("fFromAddress")}</Label>
                        <div className={inputShell(!!fieldError("fromAddress"))}>
                          <MapPin className={iconCls(!!fieldError("fromAddress"))} />
                          <input
                            id="diehl-from"
                            type="text"
                            value={fromAddress}
                            onChange={(e) => setFromAddress(e.target.value)}
                            onBlur={() => markBlurred("fromAddress")}
                            placeholder={fromType === "airport" ? tx("phFromAirport") : tx("phFromOther")}
                            aria-invalid={!!fieldError("fromAddress")}
                            aria-describedby={describedBy("fromAddress")}
                            className={inputBase}
                          />
                        </div>
                        <FieldError id={errorId("fromAddress")} message={fieldError("fromAddress")} />
                      </div>
                    </div>

                    <div className="flex justify-center -my-1.5 relative z-10" aria-hidden>
                      <div className="w-9 h-9 rounded-full bg-[#007DBA] border-4 border-white flex items-center justify-center shadow-[0_6px_18px_rgba(0,125,186,0.4)]">
                        <ArrowDown className="w-4 h-4 text-white" />
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#F3FAFE] border border-[#D6ECF8] p-5 space-y-4">
                      <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#6F7D87]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#5CC3F0] ring-4 ring-[#5CC3F0]/20" />
                        {tx("fTo")}
                      </div>
                      <Segmented<PlaceType>
                        label={tx("fTo")}
                        value={toType}
                        onChange={setToType}
                        options={[
                          { id: "airport", label: tx("typeAirport"), icon: <Plane className="w-4 h-4" /> },
                          { id: "other", label: tx("typeOther"), icon: <Map className="w-4 h-4" /> },
                        ]}
                      />
                      <div>
                        <Label htmlFor="diehl-to" required>{tx("fToAddress")}</Label>
                        <div className={inputShell(!!fieldError("toAddress"))}>
                          <MapPin className={iconCls(!!fieldError("toAddress"))} />
                          <input
                            id="diehl-to"
                            type="text"
                            value={toAddress}
                            onChange={(e) => setToAddress(e.target.value)}
                            onBlur={() => markBlurred("toAddress")}
                            placeholder={toType === "airport" ? tx("phToAirport") : tx("phToOther")}
                            aria-invalid={!!fieldError("toAddress")}
                            aria-describedby={describedBy("toAddress")}
                            className={inputBase}
                          />
                        </div>
                        <FieldError id={errorId("toAddress")} message={fieldError("toAddress")} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Label htmlFor="diehl-flight" required>{tx("fFlight")}</Label>
                    <div className={inputShell(!!fieldError("flightNumber"))}>
                      <Plane className={iconCls(!!fieldError("flightNumber"))} />
                      <input
                        id="diehl-flight"
                        type="text"
                        autoCapitalize="characters"
                        autoComplete="off"
                        value={flightNumber}
                        onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                        onBlur={() => markBlurred("flightNumber")}
                        placeholder={tx("phFlight")}
                        aria-invalid={!!fieldError("flightNumber")}
                        aria-describedby={describedBy("flightNumber")}
                        className={`${inputBase} uppercase tracking-wide`}
                      />
                    </div>
                    <p className="mt-2 ml-1 text-[12px] text-[#8C969E]">{tx("flightHint")}</p>
                    <FieldError id={errorId("flightNumber")} message={fieldError("flightNumber")} />
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <Label htmlFor="diehl-date" required>{tx("fDate")}</Label>
                      <div className={inputShell(!!fieldError("pickupDate"))}>
                        <Calendar className={iconCls(!!fieldError("pickupDate"))} />
                        <input
                          id="diehl-date"
                          type="date"
                          min={minDate}
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          onBlur={() => markBlurred("pickupDate")}
                          aria-invalid={!!fieldError("pickupDate")}
                          aria-describedby={describedBy("pickupDate")}
                          className={`${inputBase} [color-scheme:light]`}
                        />
                      </div>
                      <FieldError id={errorId("pickupDate")} message={fieldError("pickupDate")} />
                    </div>
                    <div>
                      <Label htmlFor="diehl-time" required>{tx("fTime")}</Label>
                      <div className={inputShell(!!fieldError("pickupTime"))}>
                        <Clock className={iconCls(!!fieldError("pickupTime"))} />
                        <input
                          id="diehl-time"
                          type="time"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          onBlur={() => markBlurred("pickupTime")}
                          aria-invalid={!!fieldError("pickupTime")}
                          aria-describedby={describedBy("pickupTime")}
                          className={`${inputBase} [color-scheme:light]`}
                        />
                      </div>
                      <FieldError id={errorId("pickupTime")} message={fieldError("pickupTime")} />
                    </div>
                  </div>
                  <p className="mt-2.5 ml-1 text-[12px] text-[#8C969E] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {tx("advanceHint", { h: CONDITIONS.minAdvanceHours })}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <Label htmlFor="diehl-travelers" required>{tx("fTravelers")}</Label>
                      <Counter
                        id="diehl-travelers"
                        icon={<Users className="w-4 h-4" />}
                        value={travelers}
                        min={1}
                        max={maxPax}
                        onChange={changeTravelers}
                        decreaseLabel={tx("decrease")}
                        increaseLabel={tx("increase")}
                      />
                      <p className="mt-2 ml-1 text-[12px] text-[#8C969E]">{tx("upToPax", { n: maxPax })}</p>
                    </div>
                    <div>
                      <Label htmlFor="diehl-luggage" required>{tx("fLuggage")}</Label>
                      <Counter
                        id="diehl-luggage"
                        icon={<Luggage className="w-4 h-4" />}
                        value={luggage}
                        min={0}
                        max={maxLuggage}
                        onChange={setLuggage}
                        decreaseLabel={tx("decrease")}
                        increaseLabel={tx("increase")}
                      />
                      <p className="mt-2 ml-1 text-[12px] text-[#8C969E]">{tx("luggageHint", { n: maxLuggage })}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Label htmlFor="diehl-comment" optionalText={tx("optional")}>{tx("fComment")}</Label>
                    <div className={`${inputShell(false)} items-start`}>
                      <MessageSquare className="w-4 h-4 text-[#A4ACB3] shrink-0 mt-1 group-focus-within:text-[#007DBA]" />
                      <textarea
                        id="diehl-comment"
                        rows={3}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={tx("phComment")}
                        className={`${inputBase} resize-none`}
                      />
                    </div>
                  </div>
                </section>

                <div className="pt-8 border-t border-dashed border-[#CCD3D9]">
                  <button
                    type="submit"
                    disabled={formLoading}
                    className={`w-full rounded-full font-semibold text-[15px] tracking-wide transition-all duration-300 flex justify-center items-center gap-3 py-4 active:scale-[0.99] ${
                      formLoading
                        ? "bg-[#0096DC]/60 text-white/90 cursor-not-allowed"
                        : "bg-gradient-to-r from-[#00639A] via-[#007DBA] to-[#0096DC] hover:from-[#15191E] hover:via-[#00639A] hover:to-[#007DBA] text-white shadow-[0_14px_34px_rgba(0,99,154,0.38)] hover:shadow-[0_18px_42px_rgba(0,99,154,0.48)]"
                    }`}
                  >
                    {formLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {tx("sending")}
                      </>
                    ) : (
                      <>
                        {tx("submit")}
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                  <p className="mt-4 text-center text-[12px] text-[#8C969E]">{tx("submitHint")}</p>
                </div>
              </div>
            </motion.form>
          )}
        </div>
      </main>

      <DiehlFooter lang={lang} />
    </div>
  );
}
