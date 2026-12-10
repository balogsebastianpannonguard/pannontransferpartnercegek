/**
 * Véglegesítés utáni zárolás – minden cégnél (CATL, Ecopro, Schaeffler, TAMA, IBUSZ, NI) és a követési linken is.
 *
 * Ha a diszpécser kiküldte az utasnak a véglegesítő e-mailt (diszpécseri "Véglegesítés" sikeresen lefutott),
 * az utas / a foglaló a foglalás adatait már NEM módosíthatja a portálon vagy a követési linken – a sofőr és az
 * időpont ekkor már egyeztetve van. Módosítást ezután csak a diszpécser végezhet (a diszpécseri felületen).
 * A lemondás továbbra is lehetséges (az a lemondási feltételek szerint, külön értesítéssel megy).
 *
 * Kliensen és szerveren is használható (nincs szerveroldali függősége).
 */

/** A diszpécseri felületek véglegesítéskor írt naplószövegei (a mostani és a korábbi diszpécseri alkalmazásoké is). */
const FINALIZED_AUDIT_TEXTS = ["Véglegesítve (utas értesítve)", "Véglegesítve", "Véglegesítve és kiküldve a sofőrnek"];

/** Bármilyen foglalás-objektumot elfogad (a portálok saját Booking típusai nem ismerik ezeket a mezőket). */
export function isLockedAfterFinalization(booking: object | null | undefined): boolean {
  if (!booking) return false;
  const b = booking as { passengerNotified?: unknown; auditTrail?: unknown };
  if (b.passengerNotified === true) return true;
  // A passengerNotified mező (2026.11.06.) előtt véglegesített foglalások: a diszpécseri napló alapján.
  return (
    Array.isArray(b.auditTrail) &&
    b.auditTrail.some((e) => !!e && typeof e === "object" && FINALIZED_AUDIT_TEXTS.includes(String((e as { details?: unknown }).details ?? "")))
  );
}

type Lang = "hu" | "en" | "zh" | "ko" | string;

const TEXT: Record<"hu" | "en" | "zh" | "ko", { badge: string; message: string }> = {
  hu: {
    badge: "Véglegesítve",
    message:
      "A foglalást a diszpécser már véglegesítette és visszaigazolta, ezért online nem módosítható. Módosításhoz kérjük, vegye fel a kapcsolatot diszpécserünkkel. A lemondás továbbra is lehetséges.",
  },
  en: {
    badge: "Finalized",
    message:
      "This booking has already been finalized and confirmed by our dispatcher, so it can no longer be changed online. To change it, please contact our dispatcher. Cancellation is still possible.",
  },
  zh: {
    badge: "已确认",
    message: "该预订已由调度员最终确认，无法再在线修改。如需修改，请联系我们的调度员。仍可取消预订。",
  },
  ko: {
    badge: "확정됨",
    message: "이 예약은 배차 담당자가 이미 최종 확정하여 온라인으로 더 이상 변경할 수 없습니다. 변경하려면 배차 담당자에게 문의해 주세요. 취소는 계속 가능합니다.",
  },
};

export function finalizedLockText(lang: Lang | null | undefined) {
  const key = lang === "hu" || lang === "zh" || lang === "ko" ? lang : "en";
  return TEXT[key];
}

/** A szerver válaszába (magyar + angol), mert a hívó nyelvét nem mindig ismerjük. */
export const FINALIZED_LOCK_SERVER_MESSAGE = `${TEXT.hu.message} / ${TEXT.en.message}`;
