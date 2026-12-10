"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, Loader2, MapPin, MapPinOff, Send, User } from "lucide-react";
import { needsHouseNumber, normalizeAddress, type AddressField } from "@/lib/address-check";

/**
 * Címmegadó oldal: a diszpécser által bekért pontos címet (utca + házszám) itt adja meg az utas vagy a foglaló.
 * Bejelentkezés nélkül, a levélben kapott egyedi linkről nyílik, a foglalás cégének arculatával.
 */

type Lang = "hu" | "en" | "ko" | "zh";

interface PublicField {
  field: AddressField;
  address: string;
  missingNumber: boolean;
}

interface PublicBooking {
  portal: string | null;
  language: string | null;
  bookingCode: string;
  travelerName: string;
  pickupDate: string;
  pickupTime: string;
  fromAddress: string;
  toAddress: string;
  state: "open" | "resolved" | "closed";
  fields: PublicField[];
}

type FieldDraft = { address: string; noNumber: boolean; note: string };

const THEMES: Record<string, { name: string; logo?: string; primary: string; dark: string; soft: string; langs: Lang[] }> = {
  catl: { name: "CATL", logo: "/partners/catl/logo.png", primary: "#0047BA", dark: "#00308A", soft: "#EEF4FF", langs: ["en", "zh"] },
  tama: { name: "TAMA Hungary Kft.", logo: "/partners/tama/logo.png", primary: "#5F8016", dark: "#4B6A0E", soft: "#F6F2E4", langs: ["hu", "en"] },
  krones: { name: "Krones", logo: "/partners/krones/logo.png", primary: "#0060AD", dark: "#052A68", soft: "#EEF3F8", langs: ["hu", "en"] },
  keter: { name: "Keter", logo: "/partners/keter/logo.png", primary: "#D71920", dark: "#1B1E34", soft: "#F4F0EB", langs: ["hu", "en"] },
  diehl: { name: "Diehl Aviation", logo: "/partners/diehl/logo.png", primary: "#007DBA", dark: "#15191E", soft: "#EEF1F4", langs: ["hu", "en"] },
  detka: { name: "DETKA", logo: "/partners/detka/logo.png", primary: "#C8201A", dark: "#091E3E", soft: "#F4F0EB", langs: ["hu", "en"] },
  ecoprobm: { name: "Ecopro BM", logo: "/partners/ecoprobm/logo.png", primary: "#1E73BE", dark: "#071B38", soft: "#EAF0F8", langs: ["hu", "en", "ko"] },
  ecoproinnovation: {
    name: "Ecopro Innovation",
    logo: "/partners/ecoproinnovation/logo.png",
    primary: "#0E86D4",
    dark: "#0B3F8F",
    soft: "#EAF3FB",
    langs: ["hu", "en", "ko"],
  },
  ibusz: { name: "IBUSZ Hungary Kft.", logo: "/partners/ibusz/logo.png", primary: "#004A8D", dark: "#00386B", soft: "#E8F1FA", langs: ["hu", "en"] },
  schaefflermotion: {
    name: "Schaeffler Motion",
    logo: "/partners/schaefflermotion/logo.png",
    primary: "#00893D",
    dark: "#0E1412",
    soft: "#F4F8F5",
    langs: ["hu", "en"],
  },
  schaefflerdebrecen: {
    name: "Schaeffler Debrecen",
    logo: "/partners/schaefflerdebrecen/logo.png",
    primary: "#00893D",
    dark: "#0B3D2A",
    soft: "#F2F8F4",
    langs: ["hu", "en"],
  },
  ni: { name: "NI | Emerson", logo: "/partners/ni/logo.png", primary: "#163669", dark: "#0B172D", soft: "#EEF2F8", langs: ["hu", "en"] },
};
const DEFAULT_THEME = { name: "", logo: undefined, primary: "#163669", dark: "#0B172D", soft: "#EEF2F8", langs: ["hu", "en"] as Lang[] };

const LANG_LABELS: Record<Lang, string> = { hu: "Magyar", en: "English", ko: "한국어", zh: "中文" };

const T: Record<Lang, {
  eyebrow: string;
  title: string;
  intro: string;
  booking: string;
  passenger: string;
  pickupAt: string;
  fromLabel: string;
  toLabel: string;
  current: string;
  inputLabel: string;
  placeholder: string;
  hint: string;
  noNumber: string;
  noteLabel: string;
  notePlaceholder: string;
  submit: string;
  sending: string;
  errEmpty: string;
  errNumber: string;
  errUnchanged: string;
  errNote: string;
  errTooLong: string;
  errGeneric: string;
  doneTitle: string;
  doneText: string;
  savedAs: string;
  resolvedTitle: string;
  resolvedText: string;
  closedTitle: string;
  closedText: string;
  notFoundTitle: string;
  notFoundText: string;
  footer: string;
  loading: string;
}> = {
  hu: {
    eyebrow: "Pontos cím szükséges",
    title: "Kérjük, adja meg a pontos címet",
    intro: "A foglalásban megadott címből hiányzik a házszám, így sofőrünk nem tudja, pontosan hol várja Önt. Kérjük, egészítse ki.",
    booking: "Foglalás",
    passenger: "Utas",
    pickupAt: "Indulás",
    fromLabel: "Felvételi cím",
    toLabel: "Érkezési cím",
    current: "Jelenleg megadva",
    inputLabel: "Pontos cím (település, utca, házszám)",
    placeholder: "pl. Debrecen, Tisza István utca 12.",
    hint: "Írja az utcanév után a házszámot (emelet, ajtó is megadható).",
    noNumber: "Ennek a címnek nincs házszáma",
    noteLabel: "Hol találja Önt a sofőr?",
    notePlaceholder: "pl. a sarki pékség előtt, a kék kapunál",
    submit: "Cím elküldése",
    sending: "Küldés…",
    errEmpty: "Kérjük, adja meg a címet.",
    errNumber: "Hiányzik a házszám. Írja be az utcanév után, vagy jelölje be, hogy a címnek nincs házszáma.",
    errUnchanged: "A cím nem változott. Kérjük, egészítse ki a házszámmal.",
    errNote: "Kérjük, írja le pár szóban, hol találja Önt a sofőr.",
    errTooLong: "A megadott szöveg túl hosszú.",
    errGeneric: "A mentés nem sikerült. Kérjük, próbálja újra.",
    doneTitle: "Köszönjük, megkaptuk!",
    doneText: "A pontos címet rögzítettük, diszpécserünk értesítést kapott. Több emlékeztetőt nem küldünk.",
    savedAs: "Rögzített cím",
    resolvedTitle: "A pontos cím már megérkezett",
    resolvedText: "Ehhez a foglaláshoz már megkaptuk a pontos címet, nincs további teendője. Ha mégis módosítana, kérjük, keresse diszpécserünket.",
    closedTitle: "Ez a foglalás már lezárult",
    closedText: "A foglalás már folyamatban van, lezárult vagy lemondták, ezért a cím itt már nem módosítható. Kérdés esetén keresse diszpécserünket.",
    notFoundTitle: "A hivatkozás érvénytelen",
    notFoundText: "Ez a hivatkozás nem található vagy már nem érvényes. Kérjük, a legutóbbi levélben kapott linket nyissa meg.",
    footer: "Pannon Transfer · a megadott adatokat kizárólag a transzfer teljesítéséhez használjuk.",
    loading: "Betöltés…",
  },
  en: {
    eyebrow: "Exact address needed",
    title: "Please provide the exact address",
    intro: "The address in your booking has no house number, so our driver does not know exactly where to meet you. Please complete it.",
    booking: "Booking",
    passenger: "Passenger",
    pickupAt: "Pick-up time",
    fromLabel: "Pick-up address",
    toLabel: "Drop-off address",
    current: "Currently given",
    inputLabel: "Exact address (city, street, house number)",
    placeholder: "e.g. Debrecen, Tisza István utca 12.",
    hint: "Write the house number after the street name (floor and door are welcome too).",
    noNumber: "This address has no house number",
    noteLabel: "Where will the driver find you?",
    notePlaceholder: "e.g. in front of the corner bakery, at the blue gate",
    submit: "Send address",
    sending: "Sending…",
    errEmpty: "Please enter the address.",
    errNumber: "The house number is missing. Write it after the street name, or tick that the address has no house number.",
    errUnchanged: "The address has not changed. Please add the house number.",
    errNote: "Please describe in a few words where the driver will find you.",
    errTooLong: "The text is too long.",
    errGeneric: "Saving failed. Please try again.",
    doneTitle: "Thank you, we have it!",
    doneText: "The exact address has been saved and our dispatcher has been notified. We will not send any more reminders.",
    savedAs: "Saved address",
    resolvedTitle: "The exact address has already arrived",
    resolvedText: "We have already received the exact address for this booking, so there is nothing more to do. If you still need a change, please contact our dispatcher.",
    closedTitle: "This booking is already closed",
    closedText: "The booking is in progress, completed or cancelled, so the address can no longer be changed here. If you have a question, please contact our dispatcher.",
    notFoundTitle: "Invalid link",
    notFoundText: "This link was not found or is no longer valid. Please open the link from the most recent email.",
    footer: "Pannon Transfer · your data is used solely to carry out the transfer.",
    loading: "Loading…",
  },
  ko: {
    eyebrow: "정확한 주소 필요",
    title: "정확한 주소를 알려 주세요",
    intro: "예약에 입력된 주소에 번지가 없어 기사가 고객님을 어디에서 만나야 할지 알 수 없습니다. 주소를 보완해 주세요.",
    booking: "예약",
    passenger: "탑승자",
    pickupAt: "출발 시간",
    fromLabel: "픽업 주소",
    toLabel: "도착 주소",
    current: "현재 입력된 주소",
    inputLabel: "정확한 주소 (도시, 도로명, 번지)",
    placeholder: "예: Debrecen, Tisza István utca 12.",
    hint: "도로명 뒤에 번지를 적어 주세요 (층, 호수도 입력 가능합니다).",
    noNumber: "이 주소에는 번지가 없습니다",
    noteLabel: "기사가 어디에서 찾을 수 있나요?",
    notePlaceholder: "예: 모퉁이 빵집 앞, 파란 대문 앞",
    submit: "주소 보내기",
    sending: "전송 중…",
    errEmpty: "주소를 입력해 주세요.",
    errNumber: "번지가 없습니다. 도로명 뒤에 입력하시거나, 번지가 없는 주소라고 표시해 주세요.",
    errUnchanged: "주소가 변경되지 않았습니다. 번지를 추가해 주세요.",
    errNote: "기사가 찾을 수 있는 위치를 간단히 설명해 주세요.",
    errTooLong: "입력한 내용이 너무 깁니다.",
    errGeneric: "저장에 실패했습니다. 다시 시도해 주세요.",
    doneTitle: "감사합니다, 접수되었습니다!",
    doneText: "정확한 주소가 저장되었고 배차 담당자에게 전달되었습니다. 더 이상 알림 메일을 보내지 않습니다.",
    savedAs: "저장된 주소",
    resolvedTitle: "정확한 주소가 이미 접수되었습니다",
    resolvedText: "이 예약의 정확한 주소는 이미 접수되어 추가로 하실 일이 없습니다. 변경이 필요하시면 배차 담당자에게 문의해 주세요.",
    closedTitle: "이미 종료된 예약입니다",
    closedText: "예약이 진행 중이거나 완료 또는 취소되어 여기에서는 주소를 변경할 수 없습니다. 문의 사항은 배차 담당자에게 연락해 주세요.",
    notFoundTitle: "유효하지 않은 링크",
    notFoundText: "링크를 찾을 수 없거나 더 이상 유효하지 않습니다. 가장 최근 메일의 링크를 열어 주세요.",
    footer: "Pannon Transfer · 입력하신 정보는 이동 서비스 제공에만 사용됩니다.",
    loading: "불러오는 중…",
  },
  zh: {
    eyebrow: "需要准确地址",
    title: "请提供准确地址",
    intro: "您预订中填写的地址没有门牌号，司机无法确定在哪里接您。请补充完整。",
    booking: "预订",
    passenger: "乘客",
    pickupAt: "出发时间",
    fromLabel: "上车地址",
    toLabel: "下车地址",
    current: "目前填写的地址",
    inputLabel: "准确地址（城市、街道、门牌号）",
    placeholder: "例如：Debrecen, Tisza István utca 12.",
    hint: "请在街道名称后填写门牌号（也可填写楼层和房间号）。",
    noNumber: "该地址没有门牌号",
    noteLabel: "司机在哪里可以找到您？",
    notePlaceholder: "例如：街角面包店门口、蓝色大门旁",
    submit: "提交地址",
    sending: "提交中…",
    errEmpty: "请填写地址。",
    errNumber: "缺少门牌号。请在街道名称后填写，或勾选该地址没有门牌号。",
    errUnchanged: "地址没有变化。请补充门牌号。",
    errNote: "请简单描述司机可以在哪里找到您。",
    errTooLong: "输入的内容过长。",
    errGeneric: "保存失败，请重试。",
    doneTitle: "谢谢，已收到！",
    doneText: "准确地址已保存，并已通知调度员。我们不会再发送提醒邮件。",
    savedAs: "已保存的地址",
    resolvedTitle: "准确地址已收到",
    resolvedText: "我们已收到此预订的准确地址，您无需再做任何操作。如需修改，请联系我们的调度员。",
    closedTitle: "该预订已结束",
    closedText: "该预订正在进行、已完成或已取消，因此无法在此修改地址。如有疑问，请联系我们的调度员。",
    notFoundTitle: "链接无效",
    notFoundText: "未找到该链接或链接已失效。请打开最近一封邮件中的链接。",
    footer: "Pannon Transfer · 您提供的信息仅用于完成接送服务。",
    loading: "加载中…",
  },
};

function formatWhen(lang: Lang, date: string, time: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  if (!m) return `${date || ""} ${time || ""}`.trim();
  if (lang === "hu") return `${m[1]}. ${m[2]}. ${m[3]}. ${time || ""}`.trim();
  if (lang === "en") {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}${time ? `, ${time}` : ""}`;
  }
  if (lang === "ko") return `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일 ${time || ""}`.trim();
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日 ${time || ""}`.trim();
}

export default function AddressPageClient({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<PublicBooking | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [lang, setLang] = useState<Lang>("hu");
  const [drafts, setDrafts] = useState<Partial<Record<AddressField, FieldDraft>>>({});
  const [errors, setErrors] = useState<Partial<Record<AddressField, string>>>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/address/${encodeURIComponent(token)}`, { cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (!active) return;
        if (res.ok && json?.success && json.booking) {
          const b = json.booking as PublicBooking;
          setBooking(b);
          const allowed = (THEMES[b.portal || ""] || DEFAULT_THEME).langs;
          const wanted = (["hu", "en", "ko", "zh"] as Lang[]).find((l) => l === b.language);
          setLang(wanted && allowed.includes(wanted) ? wanted : allowed[0]);
          setDrafts(Object.fromEntries(b.fields.map((f) => [f.field, { address: f.address, noNumber: false, note: "" }])));
        } else {
          setNotFound(true);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const theme = (booking && THEMES[booking.portal || ""]) || DEFAULT_THEME;
  const t = T[lang];
  const errorText = useMemo(
    () =>
      ({
        empty: t.errEmpty,
        "house-number-missing": t.errNumber,
        unchanged: t.errUnchanged,
        "note-required": t.errNote,
        "too-long": t.errTooLong,
      }) as Record<string, string>,
    [t]
  );

  function validate(): Partial<Record<AddressField, string>> {
    const out: Partial<Record<AddressField, string>> = {};
    if (!booking) return out;
    for (const f of booking.fields) {
      const d = drafts[f.field];
      const address = (d?.address || "").trim();
      if (!address) out[f.field] = "empty";
      else if (d?.noNumber) {
        if ((d.note || "").trim().length < 5) out[f.field] = "note-required";
      } else if (needsHouseNumber(address, "other")) out[f.field] = "house-number-missing";
      else if (normalizeAddress(address) === normalizeAddress(f.address)) out[f.field] = "unchanged";
    }
    return out;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!booking || sending) return;
    setFormError("");
    const local = validate();
    setErrors(local);
    if (Object.keys(local).length > 0) return;
    setSending(true);
    try {
      const res = await fetch(`/api/address/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(drafts),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.booking) {
        setBooking(json.booking as PublicBooking);
        setDone(true);
      } else if (json?.code === "validation" && json.errors) {
        setErrors(json.errors);
      } else if (json?.code === "already-resolved") {
        setBooking({ ...booking, state: "resolved" });
      } else if (json?.code === "closed") {
        setBooking({ ...booking, state: "closed" });
      } else {
        setFormError(t.errGeneric);
      }
    } catch {
      setFormError(t.errGeneric);
    } finally {
      setSending(false);
    }
  }

  const setDraft = (field: AddressField, patch: Partial<FieldDraft>) => {
    setDrafts((prev) => ({ ...prev, [field]: { ...(prev[field] || { address: "", noNumber: false, note: "" }), ...patch } }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen w-full px-4 py-8 sm:py-12" style={{ background: theme.soft, color: "#0F172A" }}>
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/pannon-transfer-logo.png" alt="Pannon Transfer" className="h-5 w-auto" />
            </span>
            {theme.logo && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={theme.logo} alt={theme.name} className="h-5 w-auto" />
              </span>
            )}
          </div>
          {booking && theme.langs.length > 1 && (
            <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              {theme.langs.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-bold transition"
                  style={l === lang ? { background: theme.primary, color: "#FFFFFF" } : { color: "#64748B" }}
                >
                  {LANG_LABELS[l]}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.06]">{children}</div>
        <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-500">{t.footer}</p>
      </div>
    </div>
  );

  const statusCard = (icon: React.ReactNode, title: string, text: string, extra?: React.ReactNode) =>
    shell(
      <div className="px-7 py-12 text-center sm:px-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: theme.soft }}>
          {icon}
        </div>
        <h1 className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">{text}</p>
        {extra}
      </div>
    );

  if (loading) {
    return shell(
      <div className="flex items-center justify-center gap-3 px-7 py-16 text-sm font-semibold text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" /> {t.loading}
      </div>
    );
  }

  if (notFound || !booking) {
    return statusCard(<MapPinOff className="h-8 w-8 text-slate-400" />, t.notFoundTitle, t.notFoundText);
  }

  const savedAddresses = (
    <div className="mx-auto mt-6 max-w-md space-y-2 text-left">
      {booking.fields.map((f) => (
        <div key={f.field} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            {t.savedAs} · {f.field === "from" ? t.fromLabel : t.toLabel}
          </div>
          <div className="text-sm font-bold text-slate-900">{f.address}</div>
        </div>
      ))}
    </div>
  );

  if (done) {
    return statusCard(<CheckCircle2 className="h-8 w-8" style={{ color: theme.primary }} />, t.doneTitle, t.doneText, savedAddresses);
  }
  if (booking.state === "resolved") {
    return statusCard(<CheckCircle2 className="h-8 w-8" style={{ color: theme.primary }} />, t.resolvedTitle, t.resolvedText, savedAddresses);
  }
  if (booking.state === "closed") {
    return statusCard(<AlertTriangle className="h-8 w-8 text-amber-500" />, t.closedTitle, t.closedText);
  }

  return shell(
    <>
      <div className="px-7 py-8 sm:px-10" style={{ background: `linear-gradient(135deg, ${theme.dark} 0%, ${theme.primary} 100%)` }}>
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
          <MapPin className="h-3 w-3" /> {t.eyebrow}
        </div>
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-white">{t.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/85">{t.intro}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 px-7 py-5 sm:grid-cols-3 sm:px-10">
        <div>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{t.booking}</div>
          <div className="break-all text-sm font-bold text-slate-900">#{booking.bookingCode}</div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            <User className="h-3 w-3" /> {t.passenger}
          </div>
          <div className="text-sm font-bold text-slate-900">{booking.travelerName}</div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            <CalendarClock className="h-3 w-3" /> {t.pickupAt}
          </div>
          <div className="text-sm font-bold text-slate-900">{formatWhen(lang, booking.pickupDate, booking.pickupTime)}</div>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="space-y-7 px-7 py-8 sm:px-10">
        {booking.fields.map((f) => {
          const d = drafts[f.field] || { address: "", noNumber: false, note: "" };
          const err = errors[f.field];
          const id = `address-${f.field}`;
          return (
            <div key={f.field}>
              <div className="mb-2 text-sm font-extrabold text-slate-900">{f.field === "from" ? t.fromLabel : t.toLabel}</div>
              <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">{t.current}</div>
                <div className="text-sm font-bold text-slate-900">{f.address || "—"}</div>
              </div>
              <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-slate-600">
                {t.inputLabel}
              </label>
              <input
                id={id}
                type="text"
                value={d.address}
                onChange={(e) => setDraft(f.field, { address: e.target.value })}
                placeholder={t.placeholder}
                autoComplete="street-address"
                maxLength={300}
                aria-invalid={!!err}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] font-semibold text-slate-900 outline-none transition focus:ring-4 ${
                  err ? "border-rose-400 focus:ring-rose-100" : "border-slate-300 focus:border-slate-500 focus:ring-slate-100"
                }`}
              />
              {!d.noNumber && <p className="mt-1.5 text-xs text-slate-500">{t.hint}</p>}

              <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={d.noNumber}
                  onChange={(e) => setDraft(f.field, { noNumber: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300"
                  style={{ accentColor: theme.primary }}
                />
                {t.noNumber}
              </label>

              {d.noNumber && (
                <div className="mt-3">
                  <label htmlFor={`${id}-note`} className="mb-1.5 block text-xs font-bold text-slate-600">
                    {t.noteLabel}
                  </label>
                  <input
                    id={`${id}-note`}
                    type="text"
                    value={d.note}
                    onChange={(e) => setDraft(f.field, { note: e.target.value })}
                    placeholder={t.notePlaceholder}
                    maxLength={300}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] font-semibold text-slate-900 outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
                  />
                </div>
              )}

              {err && (
                <p role="alert" className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-rose-600">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {errorText[err] || t.errGeneric}
                </p>
              )}
            </div>
          );
        })}

        {formError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
          style={{ background: theme.primary }}
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {sending ? t.sending : t.submit}
        </button>
      </form>
    </>
  );
}
