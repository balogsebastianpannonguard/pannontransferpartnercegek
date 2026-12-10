import { randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import {
  ADDRESS_FIELDS,
  addressOf,
  addressRequestDeadline,
  addressTypeOf,
  alignToSendWindow,
  incompleteAddressFields,
  isAddressFieldResolved,
  isInSendWindow,
  needsHouseNumber,
  nextReminderAt,
  normalizeAddress,
  type AddressField,
  type AddressRequestState,
} from "@/lib/address-check";
import { buildAddressRequestEmail, type AddressRequestEmailKind } from "@/lib/address-request-email";
import { getBookingsCollection, type Booking } from "@/lib/bookings";
import { sendEmail } from "@/lib/email";
import { getDb } from "@/lib/mongodb";
import { isValidEmail } from "@/lib/ni-notifications";
import { DISPATCH_SERVICE_EMAIL } from "@/lib/portal-notifications";

/**
 * Pontos cím bekérése az utastól (házszám nélküli címeknél).
 *
 * A diszpécser indítja (belső végponton át), az utas és a foglaló a cég arculatú levelet kapja a címmegadó
 * oldal linkjével, és amíg a cím nem pontos, 3 óránként emlékeztető megy (7–21 óra között, legfeljebb az
 * indulás előtt 2 óráig). Az állapot a foglaláson van (bookings.addressRequest) – a diszpécser felület is
 * ugyanezt olvassa.
 */

export type BookingWithAddressRequest = Booking & {
  addressRequest?: AddressRequestState;
  addressOk?: { from?: string; to?: string };
};

const SYSTEM_ACTOR = "Címbekérés (automatikus)";
const CLOSED_STATUSES = ["cancelled", "completed", "in-progress"];
/** Biztonsági felső korlát: ennyi levélnél több egy bekérésre semmiképp nem megy ki. */
const MAX_SENDS = 60;
/** Sikertelen küldés után ennyi idő múlva próbáljuk újra. */
const RETRY_AFTER_FAILURE_MS = 30 * 60 * 1000;

const FIELD_LABELS: Record<AddressField, string> = { from: "fromAddress", to: "toAddress" };

export function appOrigin(request?: Request): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (request) {
    try {
      return new URL(request.url).origin;
    } catch {}
  }
  return "https://pannontransferkomplexxpartnerceg.vercel.app";
}

export function addressRequestLink(origin: string, token: string): string {
  return `${origin.replace(/\/$/, "")}/address/${token}`;
}

function generateAddressToken(): string {
  return randomBytes(36).toString("base64url");
}

let indexPromise: Promise<void> | null = null;
function ensureIndexes(): Promise<void> {
  indexPromise ||= (async () => {
    try {
      const col = await getBookingsCollection();
      await col.createIndex({ "addressRequest.token": 1 }, { sparse: true });
      await col.createIndex({ "addressRequest.status": 1 }, { sparse: true });
    } catch (error) {
      console.error("[address-request] index létrehozás sikertelen", error);
    }
  })();
  return indexPromise;
}

function toBooking(doc: unknown): BookingWithAddressRequest {
  const d = doc as { _id: ObjectId | string };
  return { ...(doc as object), _id: d._id.toString() } as BookingWithAddressRequest;
}

export async function getBookingByAddressToken(token: string): Promise<BookingWithAddressRequest | null> {
  if (!token || token.length < 20 || token.length > 200) return null;
  await ensureIndexes();
  const col = await getBookingsCollection();
  const doc = await col.findOne({ "addressRequest.token": token } as never);
  return doc ? toBooking(doc) : null;
}

/** A diszpécserek / adminok címei: nekik sosem megy címbekérő levél (ők rögzítették a foglalást). */
async function staffEmails(): Promise<Set<string>> {
  const out = new Set<string>([DISPATCH_SERVICE_EMAIL.toLowerCase()]);
  try {
    const db = await getDb();
    const staff = await db.collection("staff_users").find({}, { projection: { email: 1 } }).toArray();
    for (const s of staff) if (typeof s.email === "string") out.add(s.email.trim().toLowerCase());
  } catch (error) {
    console.error("[address-request] staff címek lekérése sikertelen", error);
  }
  for (const key of ["DISPATCHER_EMAIL", "ADMIN_EMAIL"]) {
    const v = process.env[key];
    if (v) out.add(v.trim().toLowerCase());
  }
  return out;
}

export type AddressRecipient = { email: string; role: "traveler" | "booker" };

/** Címzettek: az utas, és (ha más) a foglaló – NI-nál a megadott admin e-mail, ennek hiányában a foglaló. */
export async function getAddressRequestRecipients(booking: BookingWithAddressRequest): Promise<AddressRecipient[]> {
  const staff = await staffEmails();
  const seen = new Set<string>();
  const out: AddressRecipient[] = [];
  const add = (email: unknown, role: AddressRecipient["role"]) => {
    if (!isValidEmail(email)) return;
    const clean = email.trim();
    const key = clean.toLowerCase();
    if (seen.has(key) || staff.has(key)) return;
    seen.add(key);
    out.push({ email: clean, role });
  };
  add(booking.travelerEmail, "traveler");
  add(booking.portal === "ni" ? booking.adminEmail || booking.userEmail : booking.userEmail, "booker");
  return out;
}

async function sendAddressRequestEmails(
  booking: BookingWithAddressRequest,
  state: Pick<AddressRequestState, "token" | "fields">,
  kind: AddressRequestEmailKind,
  origin: string
): Promise<{ sent: string[]; failed: string[] }> {
  const recipients = await getAddressRequestRecipients(booking);
  const sent: string[] = [];
  const failed: string[] = [];
  for (const recipient of recipients) {
    try {
      const email = buildAddressRequestEmail({
        portal: booking.portal,
        origin,
        language: booking.language,
        kind,
        forTraveler: recipient.role === "traveler",
        bookingCode: booking.bookingCode,
        travelerName: booking.travelerName,
        pickupDate: booking.pickupDate,
        pickupTime: booking.pickupTime,
        fields: state.fields.map((field) => ({ field, address: addressOf(booking, field) })),
        link: addressRequestLink(origin, state.token),
      });
      const result = await sendEmail({
        to: recipient.email,
        subject: email.subject,
        html: email.html,
        kind: kind === "reminder" ? "address-request-reminder" : "address-request",
      });
      (result.success ? sent : failed).push(recipient.email);
    } catch (error) {
      console.error("[address-request] levélküldés hiba", error);
      failed.push(recipient.email);
    }
  }
  return { sent, failed };
}

async function writeAudit(params: {
  bookingId: string;
  bookingCode: string;
  actor: string;
  /** A foglalás auditTrail-jébe kerülő művelet (ebből lesz a diszpécser értesítése). */
  trailAction: string;
  message: string;
  changes?: Array<{ field: string; oldValue: unknown; newValue: unknown }>;
  at: number;
}): Promise<void> {
  try {
    const db = await getDb();
    await db.collection("audit_logs").insertOne({
      timestamp: params.at,
      action: "booking.address_request",
      actor: params.actor,
      targetType: "booking",
      targetId: params.bookingId,
      details: { message: params.message, bookingCode: params.bookingCode, event: params.trailAction, changes: params.changes || [] },
    });
  } catch (error) {
    console.error("[address-request] audit napló mentése sikertelen", error);
  }
}

function trailEntry(at: number, action: string, actor: string, message: string, changes?: unknown[]) {
  return { timestamp: at, action, actor, details: JSON.stringify({ message, changes: changes || [] }) };
}

export type StartResult =
  | { ok: true; booking: BookingWithAddressRequest; sent: string[]; failed: string[] }
  | { ok: false; status: number; code: string; message: string };

/**
 * Címbekérés indítása (vagy azonnali újraküldése). `fields` nélkül a rendszer által hiányosnak ítélt címeket kéri be.
 */
export async function startAddressRequest(params: {
  bookingId: string;
  fields?: AddressField[];
  actor: string;
  origin: string;
}): Promise<StartResult> {
  if (!ObjectId.isValid(params.bookingId)) return { ok: false, status: 400, code: "invalid", message: "Érvénytelen foglalás." };
  await ensureIndexes();
  const col = await getBookingsCollection();
  const oid = new ObjectId(params.bookingId);
  const doc = await col.findOne({ _id: oid as never });
  if (!doc) return { ok: false, status: 404, code: "not-found", message: "Nincs ilyen foglalás." };
  const booking = toBooking(doc);

  if (CLOSED_STATUSES.includes(booking.status)) {
    return { ok: false, status: 409, code: "closed", message: "Lezárt, folyamatban lévő vagy lemondott foglalásnál a cím már nem kérhető be." };
  }

  const existing = booking.addressRequest;
  const resend = existing?.status === "active";
  const requested = (params.fields || []).filter((f): f is AddressField => ADDRESS_FIELDS.includes(f));
  const fields = resend ? existing.fields : requested.length > 0 ? requested : incompleteAddressFields(booking);
  if (fields.length === 0) {
    return { ok: false, status: 400, code: "nothing-to-request", message: "Nincs megjelölve bekérendő cím." };
  }

  const recipients = await getAddressRequestRecipients(booking);
  if (recipients.length === 0) {
    return {
      ok: false,
      status: 422,
      code: "no-recipient",
      message: "A foglaláson nincs érvényes utas vagy foglaló e-mail cím – a címet telefonon kell egyeztetni.",
    };
  }

  const now = Date.now();
  const state: AddressRequestState = resend
    ? existing
    : {
        status: "active",
        token: generateAddressToken(),
        fields,
        snapshot: Object.fromEntries(fields.map((f) => [f, addressOf(booking, f)])),
        requestedAt: now,
        requestedBy: params.actor,
        recipients: [],
        sentCount: 0,
      };

  const kind: AddressRequestEmailKind = resend ? "reminder" : "initial";
  const { sent, failed } = await sendAddressRequestEmails(booking, state, kind, params.origin);
  if (sent.length === 0) {
    return { ok: false, status: 502, code: "send-failed", message: "A levél küldése egyik címzettnek sem sikerült. Próbálja újra pár perc múlva." };
  }

  const next: AddressRequestState = {
    ...state,
    status: "active",
    recipients: sent,
    sentCount: (state.sentCount || 0) + 1,
    lastSentAt: now,
    lastSendFailed: false,
    nextSendAt: nextReminderAt(now),
  };
  const message = resend
    ? `Címbekérő levél újraküldve (${sent.join(", ")})`
    : `Pontos cím bekérve az utastól (${sent.join(", ")})`;
  const updated = await col.findOneAndUpdate(
    { _id: oid as never },
    {
      $set: { addressRequest: next, updatedAt: now },
      $push: { auditTrail: trailEntry(now, "address_request_sent", params.actor, message) },
    } as never,
    { returnDocument: "after" }
  );
  await writeAudit({
    bookingId: params.bookingId,
    bookingCode: booking.bookingCode,
    actor: params.actor,
    trailAction: "address_request_sent",
    message,
    at: now,
  });
  return { ok: true, booking: updated ? toBooking(updated) : { ...booking, addressRequest: next }, sent, failed };
}

/**
 * Egy cím-módosítás után: ha fut címbekérés, és minden bekért cím megváltozott és már pontos, lezárja.
 * A portálos / követési linkes / diszpécseri módosítás után hívjuk. Igazat ad vissza, ha most zárult le.
 */
export async function settleAddressRequest(
  bookingId: string,
  via: NonNullable<AddressRequestState["resolvedVia"]>,
  by: string
): Promise<boolean> {
  try {
    if (!ObjectId.isValid(bookingId)) return false;
    const col = await getBookingsCollection();
    const oid = new ObjectId(bookingId);
    const doc = await col.findOne({ _id: oid as never, "addressRequest.status": "active" } as never);
    if (!doc) return false;
    const booking = toBooking(doc);
    const state = booking.addressRequest!;
    const allResolved = state.fields.every((f) =>
      isAddressFieldResolved(state.snapshot?.[f], addressOf(booking, f), addressTypeOf(booking, f))
    );
    if (!allResolved) return false;
    const now = Date.now();
    const message = "A pontos cím megérkezett – a címbekérés lezárult, több emlékeztető nem megy ki.";
    const res = await col.updateOne(
      { _id: oid as never, "addressRequest.status": "active" } as never,
      {
        $set: {
          "addressRequest.status": "resolved",
          "addressRequest.resolvedAt": now,
          "addressRequest.resolvedVia": via,
          "addressRequest.resolvedBy": by,
          updatedAt: now,
        },
        $unset: { "addressRequest.nextSendAt": "" },
        $push: { auditTrail: trailEntry(now, "address_request_resolved", by, message) },
      } as never
    );
    if (res.modifiedCount === 0) return false;
    await writeAudit({ bookingId, bookingCode: booking.bookingCode, actor: by, trailAction: "address_request_resolved", message, at: now });
    return true;
  } catch (error) {
    console.error("[address-request] lezárás ellenőrzése sikertelen", error);
    return false;
  }
}

export type SubmitInput = Partial<Record<AddressField, { address?: unknown; noNumber?: unknown; note?: unknown }>>;

export type SubmitResult =
  | { ok: true; booking: BookingWithAddressRequest }
  | { ok: false; status: number; code: string; errors?: Partial<Record<AddressField, string>> };

const MAX_ADDRESS_LENGTH = 300;

/** Az utas a címmegadó oldalon beküldi a pontos címet. */
export async function submitAddressByToken(token: string, input: SubmitInput): Promise<SubmitResult> {
  const booking = await getBookingByAddressToken(token);
  if (!booking || !booking.addressRequest) return { ok: false, status: 404, code: "not-found" };
  const state = booking.addressRequest;
  if (state.status === "resolved") return { ok: false, status: 409, code: "already-resolved" };
  if (CLOSED_STATUSES.includes(booking.status)) return { ok: false, status: 409, code: "closed" };
  // Leállított / lejárt bekérésnél is elfogadjuk a címet: jobb későn, mint soha – a diszpécser értesítést kap róla.

  const errors: Partial<Record<AddressField, string>> = {};
  const values: Partial<Record<AddressField, string>> = {};
  const accepted: Partial<Record<AddressField, string>> = {};

  for (const field of state.fields) {
    const raw = input?.[field];
    const address = String(raw?.address ?? "").replace(/\s+/g, " ").trim();
    const noNumber = raw?.noNumber === true;
    const note = String(raw?.note ?? "").replace(/\s+/g, " ").trim();
    if (!address) {
      errors[field] = "empty";
      continue;
    }
    if (address.length > MAX_ADDRESS_LENGTH || note.length > MAX_ADDRESS_LENGTH) {
      errors[field] = "too-long";
      continue;
    }
    const type = addressTypeOf(booking, field);
    if (noNumber) {
      // Valóban nincs házszám: kötelező leírni, hol találja a sofőr az utast.
      if (note.length < 5) {
        errors[field] = "note-required";
        continue;
      }
      const full = `${address} (${note})`;
      values[field] = full;
      accepted[field] = full; // a diszpécser listájában ez már nem számít hiányosnak
      continue;
    }
    if (needsHouseNumber(address, type)) {
      errors[field] = "house-number-missing";
      continue;
    }
    if (normalizeAddress(address) === normalizeAddress(state.snapshot?.[field] ?? addressOf(booking, field))) {
      errors[field] = "unchanged";
      continue;
    }
    values[field] = address;
  }

  if (Object.keys(errors).length > 0) return { ok: false, status: 400, code: "validation", errors };

  const now = Date.now();
  const actor = `${booking.travelerName || booking.travelerEmail} (címmegadó link)`;
  const changes = state.fields.map((f) => ({ field: FIELD_LABELS[f], oldValue: addressOf(booking, f), newValue: values[f] }));
  const set: Record<string, unknown> = {
    updatedAt: now,
    "addressRequest.status": "resolved",
    "addressRequest.resolvedAt": now,
    "addressRequest.resolvedVia": "link",
    "addressRequest.resolvedBy": actor,
  };
  for (const f of state.fields) set[FIELD_LABELS[f]] = values[f];
  for (const f of Object.keys(accepted) as AddressField[]) set[`addressOk.${f}`] = accepted[f];

  const message = "Az utas megadta a pontos címet";
  const col = await getBookingsCollection();
  const updated = await col.findOneAndUpdate(
    { _id: new ObjectId(booking._id!) as never, "addressRequest.token": token, "addressRequest.status": { $ne: "resolved" } } as never,
    {
      $set: set,
      $unset: { "addressRequest.nextSendAt": "" },
      $push: { auditTrail: trailEntry(now, "address_provided", actor, message, changes) },
    } as never,
    { returnDocument: "after" }
  );
  if (!updated) return { ok: false, status: 409, code: "already-resolved" };
  await writeAudit({
    bookingId: booking._id!,
    bookingCode: booking.bookingCode,
    actor,
    trailAction: "address_provided",
    message,
    changes,
    at: now,
  });
  return { ok: true, booking: toBooking(updated) };
}

export interface RunSummary {
  checked: number;
  reminded: number;
  resolved: number;
  expired: number;
  stopped: number;
  failed: number;
  waiting: number;
}

/**
 * Az esedékes emlékeztetők kiküldése és a lejárt / már teljesült bekérések lezárása.
 * Bármikor, akár párhuzamosan is hívható: minden lépés atomi feltétellel foglal, így dupla levél nem megy ki.
 */
export async function runDueAddressRequests(origin: string, now: number = Date.now()): Promise<RunSummary> {
  await ensureIndexes();
  const col = await getBookingsCollection();
  const summary: RunSummary = { checked: 0, reminded: 0, resolved: 0, expired: 0, stopped: 0, failed: 0, waiting: 0 };
  const docs = await col.find({ "addressRequest.status": "active" } as never).limit(300).toArray();

  for (const doc of docs) {
    summary.checked++;
    const booking = toBooking(doc);
    const state = booking.addressRequest!;
    const oid = new ObjectId(booking._id!);
    const activeFilter = { _id: oid as never, "addressRequest.status": "active" } as never;

    try {
      // 1) A foglalás közben lezárult / lemondták: csendben leáll.
      if (CLOSED_STATUSES.includes(booking.status)) {
        const res = await col.updateOne(activeFilter, {
          $set: {
            "addressRequest.status": "stopped",
            "addressRequest.stoppedAt": now,
            "addressRequest.stoppedBy": SYSTEM_ACTOR,
            "addressRequest.stopReason": "A foglalás lezárult vagy lemondták",
          },
          $unset: { "addressRequest.nextSendAt": "" },
        } as never);
        if (res.modifiedCount > 0) summary.stopped++;
        continue;
      }

      // 2) A cím időközben pontos lett (bárki írta át): lezárjuk.
      if (await settleAddressRequest(booking._id!, "auto", SYSTEM_ACTOR)) {
        summary.resolved++;
        continue;
      }

      // 3) Az indulás előtt 2 órával (vagy a felső korlátnál) leáll, és a diszpécser jelzést kap: telefonálni kell.
      const deadline = addressRequestDeadline(booking, state.requestedAt);
      if (now >= deadline || (state.sentCount || 0) >= MAX_SENDS) {
        const message = `Az utas nem adta meg a pontos címet (${state.sentCount || 0} levél ment ki) – kérjük, hívja fel telefonon.`;
        const res = await col.updateOne(activeFilter, {
          $set: {
            "addressRequest.status": "expired",
            "addressRequest.stoppedAt": now,
            "addressRequest.stoppedBy": SYSTEM_ACTOR,
            "addressRequest.stopReason": "Az utas az indulásig nem válaszolt",
            updatedAt: now,
          },
          $unset: { "addressRequest.nextSendAt": "" },
          $push: { auditTrail: trailEntry(now, "address_unanswered", SYSTEM_ACTOR, message) },
        } as never);
        if (res.modifiedCount > 0) {
          summary.expired++;
          await writeAudit({
            bookingId: booking._id!,
            bookingCode: booking.bookingCode,
            actor: SYSTEM_ACTOR,
            trailAction: "address_unanswered",
            message,
            at: now,
          });
        }
        continue;
      }

      // 4) Esedékes-e az emlékeztető? (3 óra telt el, és 7–21 óra között vagyunk.)
      const dueAt = state.nextSendAt ?? nextReminderAt(state.lastSentAt ?? state.requestedAt);
      if (dueAt > now || !isInSendWindow(now)) {
        summary.waiting++;
        continue;
      }

      // Atomi foglalás: csak az a futás küld, amelyik a nextSendAt-et elsőként előre tudta tolni.
      const claimedNext = nextReminderAt(now);
      const claim = await col.updateOne(
        {
          _id: oid as never,
          "addressRequest.status": "active",
          ...(state.nextSendAt === undefined ? {} : { "addressRequest.nextSendAt": state.nextSendAt }),
          "addressRequest.sentCount": state.sentCount || 0,
        } as never,
        { $set: { "addressRequest.nextSendAt": claimedNext }, $inc: { "addressRequest.sentCount": 1 } } as never
      );
      if (claim.modifiedCount === 0) continue;

      const { sent } = await sendAddressRequestEmails(booking, state, "reminder", origin);
      if (sent.length === 0) {
        summary.failed++;
        // Nem ment ki: a számlálót visszaállítjuk, és fél óra múlva újrapróbáljuk.
        await col.updateOne(activeFilter, {
          $set: { "addressRequest.lastSendFailed": true, "addressRequest.nextSendAt": alignToSendWindow(now + RETRY_AFTER_FAILURE_MS) },
          $inc: { "addressRequest.sentCount": -1 },
        } as never);
        continue;
      }
      summary.reminded++;
      const sentCount = (state.sentCount || 0) + 1;
      const message = `${sentCount - 1}. emlékeztető kiküldve a pontos címért (${sent.join(", ")})`;
      await col.updateOne({ _id: oid as never } as never, {
        $set: { "addressRequest.lastSentAt": now, "addressRequest.lastSendFailed": false, "addressRequest.recipients": sent },
      } as never);
      await writeAudit({
        bookingId: booking._id!,
        bookingCode: booking.bookingCode,
        actor: SYSTEM_ACTOR,
        trailAction: "address_request_reminder",
        message,
        at: now,
      });
    } catch (error) {
      summary.failed++;
      console.error(`[address-request] feldolgozás hiba (#${booking.bookingCode})`, error);
    }
  }
  return summary;
}
