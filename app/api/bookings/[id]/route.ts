import { NextResponse } from "next/server";
import { settleAddressRequest } from "@/lib/address-request";
import { FINALIZED_LOCK_SERVER_MESSAGE, isLockedAfterFinalization } from "@/lib/booking-lock";
import { sanitizeAdditionalPassengers } from "@/lib/passengers";
import {
  getCurrentPartnerSession,
  getCurrentPartnerSessionForPortal,
  type PartnerPortal,
} from "@/lib/partner-session";
import {
  getBookingById,
  updateBooking,
  updateBookingStatus,
  validateTravelConditions,
  type Booking,
  canAccessBooking,
} from "@/lib/bookings";
import { sendNiCancellationNotifications } from "@/lib/ni-notifications";
import {
  sendDispatcherCancellationNotification,
  sendPortalCancellationNotifications,
} from "@/lib/portal-notifications";

export const dynamic = "force-dynamic";

function getRequestOrigin(request: Request): string {
  const originHeader = request.headers.get("origin");
  if (originHeader) return originHeader.replace(/\/$/, "");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  const host = request.headers.get("host");
  if (host) return `${forwardedProto}://${host}`;
  return process.env.NEXT_PUBLIC_APP_URL || "";
}

function getRequestedPortal(request: Request): PartnerPortal | null {
  const portal = request.headers.get("x-partner-portal");
  return portal &&
    ["catl", "ecoproinnovation", "ecoprobm", "schaefflermotion", "schaefflerdebrecen", "tama", "krones", "keter", "diehl", "detka", "ibusz", "ni"].includes(portal)
    ? (portal as PartnerPortal)
    : null;
}

const PICKUP_AFFECTING_FIELDS = [
  "pickupDate",
  "pickupTime",
  "fromAddress",
  "toAddress",
  "flightNumber",
  "travelers",
  "luggage",
  "additionalPassengers",
 ] as const;

const ALLOWED_PATCH_FIELDS = [
  "travelerPhone",
  "secondTravelerEmail",
  "secondTravelerPhone",
  "pickupDate",
  "pickupTime",
  "fromAddress",
  "toAddress",
  "flightNumber",
  "travelers",
  "luggage",
  "comment",
  "status",
] as const;

type AllowedPatchField = (typeof ALLOWED_PATCH_FIELDS)[number];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const requestedPortal = getRequestedPortal(request);
    const session = requestedPortal
      ? await getCurrentPartnerSessionForPortal(requestedPortal)
      : await getCurrentPartnerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Nincs aktív munkamenet." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const booking = await getBookingById(id, session.portal);

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "A foglalás nem található." },
        { status: 404 }
      );
    }

    if (!canAccessBooking(booking, session.email, session.portal)) {
      return NextResponse.json(
        { success: false, message: "Nincs jogosultság a foglalás megtekintéséhez." },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ismeretlen hiba történt.";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const requestedPortal = getRequestedPortal(request);
    const session = requestedPortal
      ? await getCurrentPartnerSessionForPortal(requestedPortal)
      : await getCurrentPartnerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Nincs aktív munkamenet." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existingBooking = await getBookingById(id, session.portal);

    if (!existingBooking) {
      return NextResponse.json(
        { success: false, message: "A foglalás nem található." },
        { status: 404 }
      );
    }

    if (!canAccessBooking(existingBooking, session.email, session.portal)) {
      return NextResponse.json(
        { success: false, message: "Nincs jogosultság a foglalás módosításához." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const patch: Partial<Booking> = {};
    const keys = Object.keys(body);

    for (const key of keys) {
      if (ALLOWED_PATCH_FIELDS.includes(key as AllowedPatchField)) {
        const typedKey = key as AllowedPatchField;
        patch[typedKey] = body[typedKey];
      }
    }

    // További utasok módosítása (csak NI): üres lista = az összes további utas törlése.
    if (session.portal === "ni" && body.additionalPassengers !== undefined) {
      const extra = sanitizeAdditionalPassengers(body.additionalPassengers);
      if (extra.errors.length > 0) {
        return NextResponse.json({ success: false, errors: extra.errors }, { status: 400 });
      }
      patch.additionalPassengers = extra.passengers;
    }

    // Lezárt, lemondott vagy már folyamatban lévő utat a foglaló a portálról sem módosíthat és nem is mondhat le
    // (a követési linken ugyanez a szabály) – ilyenkor csak a diszpécser nyúlhat hozzá.
    if (["completed", "cancelled", "in-progress"].includes(existingBooking.status)) {
      return NextResponse.json(
        {
          success: false,
          locked: true,
          message:
            "Ez a foglalás már nem módosítható (folyamatban van, lezárult vagy le lett mondva). / This booking can no longer be changed (in progress, completed or cancelled).",
        },
        { status: 403 }
      );
    }

    // Véglegesítés után (a diszpécser kiküldte a véglegesítő e-mailt) az utas/foglaló már csak lemondani tud,
    // módosítani nem – minden cégnél. Lemondásnál a kérés többi mezőjét figyelmen kívül hagyjuk.
    if (isLockedAfterFinalization(existingBooking)) {
      if (patch.status === "cancelled") {
        for (const key of Object.keys(patch) as (keyof Booking)[]) {
          if (key !== "status") delete patch[key];
        }
      } else {
        return NextResponse.json(
          { success: false, locked: true, message: FINALIZED_LOCK_SERVER_MESSAGE },
          { status: 403 }
        );
      }
    }

    if (patch.status !== undefined) {
      if (patch.status !== "cancelled") {
        return NextResponse.json(
          {
            success: false,
            message: "Státusz csak 'cancelled' értékre módosítható.",
          },
          { status: 400 }
        );
      }
    }

    const hasPickupChange = PICKUP_AFFECTING_FIELDS.some(
      (field) => patch[field] !== undefined
    );

    if (hasPickupChange) {
      const mergedForValidation = {
        travelerEmail: existingBooking.travelerEmail,
        travelerName: existingBooking.travelerName,
        travelerPhone:
          patch.travelerPhone !== undefined
            ? patch.travelerPhone
            : existingBooking.travelerPhone,
        fromType: existingBooking.fromType,
        fromAddress:
          patch.fromAddress !== undefined
            ? patch.fromAddress
            : existingBooking.fromAddress,
        toType: existingBooking.toType,
        toAddress:
          patch.toAddress !== undefined
            ? patch.toAddress
            : existingBooking.toAddress,
        flightNumber:
          patch.flightNumber !== undefined
            ? patch.flightNumber
            : existingBooking.flightNumber,
        pickupDate:
          patch.pickupDate !== undefined
            ? patch.pickupDate
            : existingBooking.pickupDate,
        pickupTime:
          patch.pickupTime !== undefined
            ? patch.pickupTime
            : existingBooking.pickupTime,
        travelers:
          patch.travelers !== undefined
            ? patch.travelers
            : existingBooking.travelers,
        luggage:
          patch.luggage !== undefined ? patch.luggage : existingBooking.luggage,
        transferType: existingBooking.transferType,
        companyName: existingBooking.companyName,
        additionalPassengers:
          patch.additionalPassengers !== undefined
            ? patch.additionalPassengers
            : existingBooking.additionalPassengers,
      };

      const validation = await validateTravelConditions(mergedForValidation);
      if (!validation.valid) {
        return NextResponse.json(
          { success: false, errors: validation.errors },
          { status: 400 }
        );
      }
    }

    let updatedBooking: Booking | null;

    if (patch.status === "cancelled") {
      const { status: _status, ...restPatch } = patch;
      if (Object.keys(restPatch).length > 0) {
        updatedBooking = await updateBooking(
          id,
          restPatch,
          session.email,
          "Foglalás adatai módosítva"
        );
      } else {
        updatedBooking = existingBooking;
      }

      if (updatedBooking) {
        updatedBooking = await updateBookingStatus(
          id,
          "cancelled",
          session.email,
          "Felhasználó törölte a foglalást"
        );
      }
    } else {
      // Ha a partner módosítja a foglalást, állítsuk "modified" státuszra,
      // hogy a diszpécser lássa, hogy változás történt.
      const isSignificantChange = Object.keys(patch).some(k => k !== 'comment' && k !== 'status');
      
      const patchToApply: Partial<Booking> = { ...patch };
      
      if (isSignificantChange && existingBooking.status !== 'pending') {
        patchToApply.status = 'modified';
        patchToApply.driverNotified = false;
        patchToApply.driverAcknowledged = false;
      }

      updatedBooking = await updateBooking(
        id,
        patchToApply,
        session.email,
        "Foglalás adatai módosítva a partner által",
        "partner_modified"
      );
    }

    if (!updatedBooking) {
      return NextResponse.json(
        { success: false, message: "A foglalás módosítása sikertelen." },
        { status: 500 }
      );
    }

    // Ha fut címbekérés, és a cím most pontos lett, lezárjuk (több emlékeztető nem megy ki).
    if (patch.fromAddress !== undefined || patch.toAddress !== undefined) {
      await settleAddressRequest(updatedBooking._id!, "portal", session.email);
    }

    if (
      patch.status === "cancelled" &&
      existingBooking.status !== "cancelled" &&
      session.portal === "ni"
    ) {
      await sendNiCancellationNotifications({
        booking: updatedBooking,
        cancelledBy: session.email,
        logTag: "booking-cancel",
      });
    }

    // A többi (nem NI) portálnál: a foglaló és az utas a cég arculatú lemondási értesítőt kapja,
    // a diszpécserek pedig e-mailt a lemondásról. Az NI saját, változatlan folyamatát fent kezeljük.
    if (
      patch.status === "cancelled" &&
      existingBooking.status !== "cancelled" &&
      session.portal !== "ni"
    ) {
      await sendPortalCancellationNotifications({
        booking: { ...updatedBooking, portal: updatedBooking.portal ?? session.portal },
        origin: getRequestOrigin(request),
        logTag: "booking-cancel",
      });
      await sendDispatcherCancellationNotification({ booking: updatedBooking, logTag: "booking-cancel" });
    }

    return NextResponse.json({ success: true, booking: updatedBooking });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ismeretlen hiba történt.";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
