import { NextResponse } from "next/server";
import { appOrigin, runDueAddressRequests } from "@/lib/address-request";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Az esedékes címbekérő emlékeztetők kiküldése (3 óránként, 7–21 óra között), a lejárt és a már
 * teljesült bekérések lezárása. Többször / párhuzamosan hívva sem küld dupla levelet.
 *
 * Hívói: a Vercel időzítője 10 percenként (Authorization: Bearer CRON_SECRET) – ez a fő hajtás –,
 * és tartalékként a diszpécser felület (percenként, amíg valaki be van jelentkezve; x-internal-secret fejléccel).
 */
function authorized(request: Request): boolean {
  const internal = process.env.INTERNAL_API_SECRET;
  if (internal && request.headers.get("x-internal-secret") === internal) return true;
  const cron = process.env.CRON_SECRET;
  if (cron && request.headers.get("authorization") === `Bearer ${cron}`) return true;
  return false;
}

async function handle(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ success: false, message: "Nincs jogosultság." }, { status: 401 });
  }
  try {
    const summary = await runDueAddressRequests(appOrigin(request));
    return NextResponse.json({ success: true, ...summary });
  } catch (error) {
    console.error("[address-request] futtatás hiba", error);
    return NextResponse.json({ success: false, message: "Szerver hiba." }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
