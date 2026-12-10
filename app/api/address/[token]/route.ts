import { NextResponse } from "next/server";
import { addressOf, addressTypeOf, needsHouseNumber } from "@/lib/address-check";
import { getBookingByAddressToken, submitAddressByToken, type BookingWithAddressRequest, type SubmitInput } from "@/lib/address-request";

export const dynamic = "force-dynamic";

const CLOSED_STATUSES = ["cancelled", "completed", "in-progress"];

/** A címmegadó oldalnak csak a legszükségesebb adatok mennek ki (nincs telefonszám, e-mail, ár, sofőr). */
function toPublic(booking: BookingWithAddressRequest) {
  const state = booking.addressRequest!;
  const closed = CLOSED_STATUSES.includes(booking.status);
  return {
    portal: booking.portal || null,
    language: booking.language || null,
    bookingCode: booking.bookingCode,
    travelerName: booking.travelerName,
    pickupDate: booking.pickupDate,
    pickupTime: booking.pickupTime,
    fromAddress: booking.fromAddress,
    toAddress: booking.toAddress,
    state: state.status === "resolved" ? "resolved" : closed ? "closed" : "open",
    fields: state.fields.map((field) => ({
      field,
      address: addressOf(booking, field),
      missingNumber: needsHouseNumber(addressOf(booking, field), addressTypeOf(booking, field)),
    })),
  };
}

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const booking = await getBookingByAddressToken(token);
    if (!booking?.addressRequest) return NextResponse.json({ success: false, code: "not-found" }, { status: 404 });
    return NextResponse.json({ success: true, booking: toPublic(booking) });
  } catch (error) {
    console.error("[address] lekérés hiba", error);
    return NextResponse.json({ success: false, code: "server" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = (await request.json().catch(() => ({}))) as SubmitInput;
    const result = await submitAddressByToken(token, body);
    if (!result.ok) {
      return NextResponse.json({ success: false, code: result.code, errors: result.errors }, { status: result.status });
    }
    return NextResponse.json({ success: true, booking: toPublic(result.booking) });
  } catch (error) {
    console.error("[address] mentés hiba", error);
    return NextResponse.json({ success: false, code: "server" }, { status: 500 });
  }
}
