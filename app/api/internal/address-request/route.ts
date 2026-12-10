import { NextResponse } from "next/server";
import { ADDRESS_FIELDS, type AddressField } from "@/lib/address-check";
import { appOrigin, startAddressRequest } from "@/lib/address-request";

export const dynamic = "force-dynamic";

/**
 * Belső végpont: a diszpécser felület innen indítja (vagy küldi újra) a pontos cím bekérését.
 * A cég arculatú levél sablonjai ebben az alkalmazásban vannak, ezért a küldés itt történik.
 * Csak a közös INTERNAL_API_SECRET-tel hívható.
 */
export async function POST(request: Request) {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret || request.headers.get("x-internal-secret") !== secret) {
    return NextResponse.json({ success: false, message: "Nincs jogosultság." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { bookingId?: string; fields?: unknown; actor?: string };
    const fields = Array.isArray(body.fields)
      ? (body.fields.filter((f) => ADDRESS_FIELDS.includes(f as AddressField)) as AddressField[])
      : undefined;
    const result = await startAddressRequest({
      bookingId: String(body.bookingId || ""),
      fields,
      actor: String(body.actor || "diszpécser").slice(0, 200),
      origin: appOrigin(request),
    });
    if (!result.ok) {
      return NextResponse.json({ success: false, code: result.code, message: result.message }, { status: result.status });
    }
    return NextResponse.json({
      success: true,
      sent: result.sent,
      failed: result.failed,
      addressRequest: result.booking.addressRequest,
    });
  } catch (error) {
    console.error("[address-request] indítás hiba", error);
    return NextResponse.json({ success: false, message: "Szerver hiba." }, { status: 500 });
  }
}
