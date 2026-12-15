import type { AddressField } from "@/lib/address-check";
import { catlEmailButton, catlEmailShell } from "@/lib/catl-email-layout";
import { ecoproBmButton, ecoproBmEmailShell } from "@/lib/ecoprobm-email-layout";
import { ecoButton, ecoEmailShell } from "@/lib/ecoproinnovation-email-layout";
import { ibuszButton, ibuszEmailShell } from "@/lib/ibusz-email-layout";
import { mxMailButton, mxMailShell } from "@/lib/schaefflermotion-email-layout";
import { sdEmailButton, sdEmailShell } from "@/lib/schaefflerdebrecen-email-layout";
import { tamaEmailButton, tamaEmailShell } from "@/lib/tama-email-layout";
import { kronesEmailButton, kronesEmailShell } from "@/lib/krones-email-layout";
import { keterEmailButton, keterEmailShell } from "@/lib/keter-email-layout";
import { diehlEmailButton, diehlEmailShell } from "@/lib/diehl-email-layout";
import { detkaEmailButton, detkaEmailShell } from "@/lib/detka-email-layout";

/**
 * "Kérjük, adja meg a pontos címet" levél – minden cégnél a saját arculatú levélkeretben
 * (ugyanaz a keret, mint a foglalás-visszaigazolóknál), a foglalás nyelvén (hu / en / ko).
 * A levél gombja a cég arculatú címmegadó oldalra visz (/address/<token>), bejelentkezés nélkül.
 */

export type AddressRequestEmailKind = "initial" | "reminder";
type Lang = "hu" | "en" | "ko";

export interface AddressRequestEmailParams {
  portal?: string | null;
  origin: string;
  /** A foglalás nyelve (hu/en/zh/ko) – a zh angolul megy, a CATL mindig angolul. */
  language?: string | null;
  kind: AddressRequestEmailKind;
  /** Az utasnak szóló példány (más megszólítás, mint a foglalóé). */
  forTraveler: boolean;
  bookingCode: string;
  travelerName: string;
  pickupDate: string;
  pickupTime: string;
  /** A bekért címek a jelenlegi (hiányos) szövegükkel. */
  fields: Array<{ field: AddressField; address: string }>;
  link: string;
}

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const BRAND_NAMES: Record<string, string> = {
  catl: "CATL",
  tama: "TAMA",
  krones: "Krones",
  keter: "Keter",
  diehl: "Diehl Aviation",
  detka: "DETKA",
  ecoprobm: "Ecopro BM",
  ecoproinnovation: "Ecopro Innovation",
  ibusz: "IBUSZ",
  schaefflermotion: "Schaeffler Motion",
  schaefflerdebrecen: "Schaeffler Debrecen",
  ni: "NI",
};

/** A kiemelt (hiányos cím) doboz és a szöveg színei cégenként. */
const ACCENTS: Record<string, { ink: string; text: string; muted: string }> = {
  catl: { ink: "#0F172A", text: "#334155", muted: "#64748B" },
  tama: { ink: "#26301B", text: "#3B4530", muted: "#6B705C" },
  krones: { ink: "#0B1B33", text: "#1F2E45", muted: "#5E6B7D" },
  keter: { ink: "#1B1E34", text: "#2A2D45", muted: "#6A6C7E" },
  diehl: { ink: "#15191E", text: "#2D3034", muted: "#6F7D87" },
  detka: { ink: "#091E3E", text: "#1B2D4D", muted: "#637089" },
  ecoprobm: { ink: "#0F172A", text: "#334155", muted: "#64748B" },
  ecoproinnovation: { ink: "#0B2540", text: "#334155", muted: "#64748B" },
  ibusz: { ink: "#0F2238", text: "#3C5068", muted: "#6B7F96" },
  schaefflermotion: { ink: "#0E1412", text: "#33423B", muted: "#6B7B73" },
  schaefflerdebrecen: { ink: "#0E1A14", text: "#334155", muted: "#64748B" },
  default: { ink: "#0F172A", text: "#334155", muted: "#64748B" },
};

const COPY = {
  hu: {
    subject: (code: string, brand: string) => `Kérjük, adja meg a pontos címet - #${code} | ${brand} x Pannon Transfer`,
    reminderPrefix: "Emlékeztető: ",
    eyebrow: "Pontos cím szükséges",
    eyebrowReminder: "Emlékeztető · pontos cím szükséges",
    headline: "Kérjük, adja meg a pontos címet",
    preheader: (code: string) => `A(z) #${code} foglalás címéből hiányzik a házszám – kérjük, pontosítsa.`,
    greetingTraveler: (name: string) => `Kedves ${name}!`,
    greetingBooker: "Tisztelt Partnerünk!",
    introTraveler: (code: string, when: string) =>
      `A(z) <strong>#${code}</strong> foglalásához (${when}) megadott cím nem elég pontos – hiányzik belőle a házszám –, így sofőrünk nem tudja, pontosan hol várja Önt.`,
    introBooker: (code: string, when: string, name: string) =>
      `<strong>${name}</strong> <strong>#${code}</strong> foglalásához (${when}) megadott cím nem elég pontos – hiányzik belőle a házszám –, így sofőrünk nem tudja, pontosan hová menjen.`,
    reminderLine: "Ez egy emlékeztető: a pontos cím még nem érkezett meg hozzánk.",
    ask: "Kérjük, az alábbi gombra kattintva adja meg a pontos címet (utca és házszám). Fél percet vesz igénybe, bejelentkezés nem szükséges.",
    fieldLabel: { from: "Felvételi cím – házszám nélkül", to: "Érkezési cím – házszám nélkül" },
    button: "Pontos cím megadása",
    note: "Amíg a pontos cím nem érkezik meg, 3 óránként emlékeztetőt küldünk. Ha a címnek valóban nincs házszáma, a fenti oldalon ezt is jelezheti, és leírhatja, hol találja Önt a sofőr.",
    fallback: "Ha a gomb nem működik, másolja be ezt a hivatkozást a böngészőjébe:",
    rights: "Minden jog fenntartva.",
    footer: "Ezt az üzenetet a Pannon Transfer Komplex rendszere küldte.",
    topRight: "Cím pontosítása",
  },
  en: {
    subject: (code: string, brand: string) => `Please provide the exact address - #${code} | ${brand} x Pannon Transfer`,
    reminderPrefix: "Reminder: ",
    eyebrow: "Exact address needed",
    eyebrowReminder: "Reminder · exact address needed",
    headline: "Please provide the exact address",
    preheader: (code: string) => `The address of booking #${code} has no house number – please complete it.`,
    greetingTraveler: (name: string) => `Dear ${name},`,
    greetingBooker: "Dear Partner,",
    introTraveler: (code: string, when: string) =>
      `The address given for booking <strong>#${code}</strong> (${when}) is not precise enough – the house number is missing – so our driver does not know exactly where to meet you.`,
    introBooker: (code: string, when: string, name: string) =>
      `The address given for <strong>${name}</strong>&rsquo;s booking <strong>#${code}</strong> (${when}) is not precise enough – the house number is missing – so our driver does not know exactly where to go.`,
    reminderLine: "This is a reminder: we have not received the exact address yet.",
    ask: "Please click the button below and enter the exact address (street and house number). It takes half a minute and no login is needed.",
    fieldLabel: { from: "Pick-up address – no house number", to: "Drop-off address – no house number" },
    button: "Provide the exact address",
    note: "Until we receive the exact address, we will send a reminder every 3 hours. If the address really has no house number, you can tell us so on the page above and describe where the driver will find you.",
    fallback: "If the button does not work, copy this link into your browser:",
    rights: "All rights reserved.",
    footer: "This message was sent by the Pannon Transfer Komplex system.",
    topRight: "Address clarification",
  },
  ko: {
    subject: (code: string, brand: string) => `정확한 주소를 알려 주세요 - #${code} | ${brand} x Pannon Transfer`,
    reminderPrefix: "알림: ",
    eyebrow: "정확한 주소 필요",
    eyebrowReminder: "알림 · 정확한 주소 필요",
    headline: "정확한 주소를 알려 주세요",
    preheader: (code: string) => `예약 #${code}의 주소에 번지가 없습니다. 주소를 보완해 주세요.`,
    greetingTraveler: (name: string) => `${name} 님께,`,
    greetingBooker: "파트너님께,",
    introTraveler: (code: string, when: string) =>
      `예약 <strong>#${code}</strong> (${when})에 입력된 주소가 정확하지 않습니다(번지가 없습니다). 이대로는 기사가 고객님을 어디에서 만나야 할지 알 수 없습니다.`,
    introBooker: (code: string, when: string, name: string) =>
      `<strong>${name}</strong> 님의 예약 <strong>#${code}</strong> (${when})에 입력된 주소가 정확하지 않습니다(번지가 없습니다). 이대로는 기사가 정확한 위치를 알 수 없습니다.`,
    reminderLine: "알림 메일입니다. 아직 정확한 주소를 받지 못했습니다.",
    ask: "아래 버튼을 눌러 정확한 주소(도로명과 번지)를 입력해 주세요. 30초면 충분하며 로그인은 필요 없습니다.",
    fieldLabel: { from: "픽업 주소 – 번지 없음", to: "도착 주소 – 번지 없음" },
    button: "정확한 주소 입력",
    note: "정확한 주소가 접수될 때까지 3시간마다 알림 메일을 보내 드립니다. 실제로 번지가 없는 주소라면 위 페이지에서 그렇게 표시하고 기사가 찾을 수 있도록 위치를 설명해 주세요.",
    fallback: "버튼이 작동하지 않으면 아래 링크를 브라우저에 붙여 넣어 주세요:",
    rights: "모든 권리 보유.",
    footer: "이 메시지는 Pannon Transfer Komplex 시스템에서 발송되었습니다.",
    topRight: "주소 확인",
  },
} as const;

function resolveLang(portal: string | null | undefined, language: string | null | undefined): Lang {
  if (portal === "catl") return "en"; // a CATL levelei angol nyelvűek
  if (language === "ko" && (portal === "ecoprobm" || portal === "ecoproinnovation")) return "ko";
  if (language === "en" || language === "zh" || language === "ko") return "en";
  return "hu";
}

function formatWhen(lang: Lang, date: string, time: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  if (!m) return `${date || ""} ${time || ""}`.trim();
  if (lang === "ko") return `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일 ${time || ""}`.trim();
  if (lang === "en") {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}, ${time || ""}`.trim().replace(/,$/, "");
  }
  return `${m[1]}. ${m[2]}. ${m[3]}. ${time || ""}`.trim();
}

function genericButton(href: string, label: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 28px 0;"><tr><td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="#163669" style="border-radius:12px;">
<a href="${href}" style="display:inline-block; padding:16px 40px; font-size:14px; font-weight:700; color:#FFFFFF; text-decoration:none; letter-spacing:.4px; border-radius:12px;">${label}</a>
</td></tr></table></td></tr></table>`;
}

/** NI | Emerson és az általános (portál nélküli) levélkeret – az NI levelek megszokott kinézetével. */
function genericShell(opts: {
  origin: string;
  lang: Lang;
  ni: boolean;
  preheader: string;
  eyebrow: string;
  headline: string;
  bodyHtml: string;
}): string {
  const base = opts.origin.replace(/\/$/, "");
  const en = opts.lang !== "hu";
  const logos = `<tr><td align="center" style="padding-bottom:14px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:999px; padding:9px 16px;"><img src="${base}/brand/pannon-transfer-logo.png" width="116" height="24" alt="Pannon Transfer" style="display:block; border:0; height:24px; width:116px;"></td>
${
  opts.ni
    ? `<td width="12"></td>
<td valign="middle" style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:999px; padding:7px 14px;"><img src="${base}/partners/ni/logo.png" width="33" height="28" alt="NI" style="display:block; border:0; height:28px; width:33px;"></td>`
    : ""
}
</tr></table></td></tr>`;
  const system = opts.ni
    ? en
      ? "This message was sent by the Pannon Transfer NI | Emerson Portal system."
      : "Ezt az üzenetet a Pannon Transfer NI | Emerson Portál rendszere küldte."
    : en
      ? "This message was sent by the Pannon Transfer Komplex system."
      : "Ezt az üzenetet a Pannon Transfer Komplex rendszere küldte.";
  const strap = opts.ni
    ? en
      ? "Pannon Transfer · NI | Emerson Portal"
      : "Pannon Transfer · NI | Emerson Portál"
    : "Pannon Transfer";
  return `<!DOCTYPE html>
<html lang="${opts.lang}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0; padding:0; background:#F3F4F6; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#F3F4F6"><tr><td align="center" style="padding:40px 14px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
${logos}
<tr><td style="padding-bottom:16px; text-align:center; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#94A3B8; font-weight:700;">${strap}</td></tr>
<tr><td style="background:#FFFFFF; border-radius:24px; overflow:hidden; box-shadow:0 12px 40px rgba(15,23,42,0.08);">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr><td bgcolor="#0B172D" style="padding:36px 32px; background:#0B172D; background-color:#0B172D; background-image:linear-gradient(135deg, #0B172D 0%, #163669 100%);">
<div style="display:inline-block; padding:6px 12px; margin-bottom:16px; border-radius:999px; background:rgba(251,191,36,0.15); border:1px solid rgba(251,191,36,0.45); font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#FCD34D;">${esc(opts.eyebrow)}</div>
<h1 style="margin:0; font-size:26px; line-height:1.25; color:#FFFFFF; font-weight:800;">${esc(opts.headline)}</h1>
</td></tr>
<tr><td style="padding:32px 32px 8px 32px;">
${opts.bodyHtml}
</td></tr>
<tr><td bgcolor="#F8FAFC" style="padding:24px 32px; border-top:1px solid #E2E8F0; text-align:center;">
<p style="margin:0; font-size:11px; line-height:1.6; color:#94A3B8;">
${system}<br>
${en ? "Kind regards, the Pannon Transfer team" : "Üdvözlettel, Pannon Transfer csapata"}<br>
&copy; ${new Date().getFullYear()} Pannon Transfer. ${en ? "All rights reserved." : "Minden jog fenntartva."}
</p>
</td></tr>
</table></td></tr>
</table></td></tr></table>
</body></html>`;
}

export function buildAddressRequestEmail(params: AddressRequestEmailParams): { subject: string; html: string } {
  const portal = params.portal || "";
  const lang = resolveLang(portal, params.language);
  const t = COPY[lang];
  const brand = BRAND_NAMES[portal] || "";
  const a = ACCENTS[portal] || ACCENTS.default;
  const reminder = params.kind === "reminder";
  const origin = params.origin.replace(/\/$/, "");

  const baseSubject = brand ? t.subject(params.bookingCode, brand) : t.subject(params.bookingCode, "").replace(/ \|  x Pannon Transfer$/, " | Pannon Transfer");
  const subject = `${reminder ? t.reminderPrefix : ""}${baseSubject}`;
  const when = esc(formatWhen(lang, params.pickupDate, params.pickupTime));
  const code = esc(params.bookingCode);
  const name = esc(params.travelerName || "");

  const greeting = params.forTraveler && params.travelerName ? t.greetingTraveler(name) : t.greetingBooker;
  const intro = params.forTraveler ? t.introTraveler(code, when) : t.introBooker(code, when, name);

  const fieldBoxes = params.fields
    .map(
      ({ field, address }) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;"><tr>
<td style="background:#FFF7E6; border:1px solid #F5D08A; border-left:4px solid #E0A100; border-radius:10px; padding:14px 18px;">
<div style="font-size:10px; font-weight:700; letter-spacing:1.4px; text-transform:uppercase; color:#9A6B00; margin-bottom:6px;">${esc(t.fieldLabel[field])}</div>
<div style="font-size:15px; font-weight:700; line-height:1.45; color:${a.ink};">${esc(address) || "—"}</div>
</td></tr></table>`
    )
    .join("\n");

  const button = (() => {
    const label = esc(t.button);
    switch (portal) {
      case "catl":
        return catlEmailButton(params.link, label);
      case "tama":
        return tamaEmailButton(params.link, label);
      case "krones":
        return kronesEmailButton(params.link, label);
      case "keter":
        return keterEmailButton(params.link, label);
      case "diehl":
        return diehlEmailButton(params.link, label);
      case "detka":
        return detkaEmailButton(params.link, label);
      case "ecoprobm":
        return ecoproBmButton(params.link, label);
      case "ecoproinnovation":
        return ecoButton(params.link, t.button); // ez a gomb maga escape-el
      case "ibusz":
        return ibuszButton(params.link, label);
      case "schaefflermotion":
        return mxMailButton(params.link, label);
      case "schaefflerdebrecen":
        return sdEmailButton(params.link, label);
      default:
        return genericButton(params.link, label);
    }
  })();

  const bodyHtml = `
<p style="margin:0 0 14px 0; font-size:16px; font-weight:700; color:${a.ink};">${greeting}</p>
${reminder ? `<p style="margin:0 0 14px 0; font-size:14px; line-height:1.6; font-weight:700; color:#9A6B00;">${esc(t.reminderLine)}</p>` : ""}
<p style="margin:0 0 20px 0; font-size:15px; line-height:1.7; color:${a.text};">${intro}</p>
${fieldBoxes}
<p style="margin:10px 0 22px 0; font-size:15px; line-height:1.7; color:${a.text};">${esc(t.ask)}</p>
${button}
<p style="margin:0 0 14px 0; font-size:13px; line-height:1.7; color:${a.muted};">${esc(t.note)}</p>
<p style="margin:0 0 28px 0; font-size:12px; line-height:1.6; color:${a.muted}; word-break:break-all;">${esc(t.fallback)}<br><a href="${params.link}" style="color:${a.muted};">${esc(params.link)}</a></p>`;

  const eyebrow = reminder ? t.eyebrowReminder : t.eyebrow;
  const preheader = t.preheader(params.bookingCode);
  const headline = t.headline;

  let html: string;
  switch (portal) {
    case "catl":
      html = catlEmailShell({ origin, preheader, eyebrow, headline, bodyHtml, topRight: "CATL Dedicated Portal" });
      break;
    case "tama":
      html = tamaEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: t.topRight,
        footerLines: [t.footer],
        rights: t.rights,
      });
      break;
    case "krones":
      html = kronesEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: t.topRight,
        footerLines: [t.footer],
        rights: t.rights,
      });
      break;
    case "keter":
      html = keterEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: t.topRight,
        footerLines: [t.footer],
        rights: t.rights,
      });
      break;
    case "diehl":
      html = diehlEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: t.topRight,
        footerLines: [t.footer],
        rights: t.rights,
      });
      break;
    case "detka":
      html = detkaEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: t.topRight,
        footerLines: [t.footer],
        rights: t.rights,
      });
      break;
    case "ecoprobm":
      html = ecoproBmEmailShell({ origin, lang, preheader, eyebrow, headline, bodyHtml, topRight: "Ecopro BM" });
      break;
    case "ecoproinnovation":
      html = ecoEmailShell({ origin, preheader, eyebrow, headline, bodyHtml, langs: [lang], topRight: "Ecopro Innovation" });
      break;
    case "ibusz":
      html = ibuszEmailShell({
        origin,
        lang: lang === "en" ? "en" : "hu",
        preheader,
        eyebrow,
        headline,
        bodyHtml,
        topRight: "IBUSZ Hungary Kft.",
        footerKind: lang === "en" ? "booking-en" : "booking-hu",
      });
      break;
    case "schaefflermotion":
      html = mxMailShell({ origin, preheader, eyebrow, headline, bodyHtml, lang: lang === "en" ? "en" : "hu", topRight: "Schaeffler Motion" });
      break;
    case "schaefflerdebrecen":
      html = sdEmailShell({ origin, preheader, eyebrow, headline, bodyHtml, lang: lang === "en" ? "en" : "hu", topRight: "Schaeffler Debrecen" });
      break;
    default:
      html = genericShell({ origin, lang, ni: portal === "ni", preheader, eyebrow, headline, bodyHtml });
  }

  return { subject, html };
}
