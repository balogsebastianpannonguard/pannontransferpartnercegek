"use client";

import { MapPin } from "lucide-react";

/**
 * A foglalások listájában: ha a diszpécser bekérte a pontos címet (hiányzik a házszám), innen is megnyitható
 * a címmegadó oldal – véglegesített (zárolt) foglalásnál is, mert ott csak a cím adható meg.
 * Minden portálon ugyanígy jelenik meg.
 */
const TEXT: Record<"hu" | "en" | "zh" | "ko", { label: string; title: string }> = {
  hu: { label: "Pontos cím megadása", title: "A megadott címből hiányzik a házszám – kérjük, adja meg a pontos címet." },
  en: { label: "Provide exact address", title: "The address has no house number – please provide the exact address." },
  zh: { label: "填写准确地址", title: "地址缺少门牌号，请提供准确地址。" },
  ko: { label: "정확한 주소 입력", title: "주소에 번지가 없습니다. 정확한 주소를 입력해 주세요." },
};

export default function AddressRequestNotice({
  booking,
  lang,
  className = "",
}: {
  booking: object | null | undefined;
  lang?: string | null;
  className?: string;
}) {
  const request = (booking as { addressRequest?: { status?: string; token?: string } } | null | undefined)?.addressRequest;
  if (!request || request.status !== "active" || !request.token) return null;
  const text = TEXT[lang === "hu" || lang === "zh" || lang === "ko" ? lang : "en"];
  return (
    <a
      href={`/address/${request.token}`}
      title={text.title}
      className={`flex-1 lg:flex-none h-10 px-3 rounded-lg border border-amber-500 bg-amber-500 text-white hover:bg-amber-600 transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-bold ${className}`}
    >
      <MapPin className="w-3.5 h-3.5" />
      {text.label}
    </a>
  );
}
