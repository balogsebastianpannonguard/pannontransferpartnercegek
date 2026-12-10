import { getDb } from './mongodb';
import { ObjectId, Collection, type Filter } from 'mongodb';
import { getTravelConditions, isTimeInOperatingHours } from './travel-conditions';
import { isNiSupervisor } from './ni-notifications';
import { getPartnerPricing, type PartnerPricing, type PricingVehicle } from './partner-pricing';
import { sanitizeAdditionalPassengers, type AdditionalPassenger } from './passengers';
import type { AddressRequestState } from './address-check';

export type PartnerPortal =
  | 'catl'
  | 'ecoproinnovation'
  | 'ecoprobm'
  | 'schaefflermotion'
  | 'schaefflerdebrecen'
  | 'tama'
  | 'krones'
  | 'keter'
  | 'diehl'
  | 'detka'
  | 'ibusz'
  | 'ni';

export type BookingStatus =
  | 'pending'
  | 'modified'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export type BookingCategory =
  | 'airport'
  | 'city'
  | 'long-distance'
  | 'vip'
  | 'partner';

export type PaymentMethod = 'card' | 'bank';

export type TransferType = 'standard' | 'executive';

export interface AuditTrailEntry {
  timestamp: number;
  action: string;
  actor: string;
  details?: string;
}

export interface Booking {
  _id?: string;
  portal?: PartnerPortal;
  bookingCode: string;
  userEmail: string;
  travelerEmail: string;
  travelerName: string;
  travelerPhone: string;
  secondTravelerEmail?: string;
  secondTravelerPhone?: string;
  // További utasok a fő utason kívül (név kötelező; e-mail, telefon és eltérő felvételi hely opcionális)
  additionalPassengers?: AdditionalPassenger[];
  // NI: a foglalást rögzítő admin e-mail címe – ő is megkapja a visszaigazolást (az utas és a Location Support mellett)
  adminEmail?: string;
  companyName: string;
  paymentMethod: PaymentMethod;
  transferType: TransferType;
  fromType: 'airport' | 'other';
  fromAddress: string;
  toType: 'airport' | 'other';
  toAddress: string;
  flightNumber?: string;
  pickupDate: string;
  pickupTime: string;
  travelers: number;
  luggage: number;
  comment?: string;
  // A foglaláskor használt felületi nyelv (NI portál): az utas minden emailje ezen a nyelven megy ki.
  language?: 'hu' | 'en' | 'zh' | 'ko';
  category: BookingCategory;
  status: BookingStatus;
  assignedDriverId?: string;
  assignedDriverName?: string;
  /** Nem a foglaláson tárolt mező: listázáskor a staff_users-ből csatoljuk. */
  assignedDriverPhone?: string;
  assignedVehicleId?: string;
  assignedVehicleName?: string;
  driverNotified?: boolean;
  driverAcknowledged?: boolean;
  price?: number;
  createdBy?: string;
  createdAt: number;
  updatedAt: number;
  auditTrail?: AuditTrailEntry[];
  lastStatusChange?: {
    oldStatus: string;
    newStatus: string;
    changedAt: number;
    changedBy: string;
    details?: string;
  };
  // Track link fields
  bookingTrackToken?: string;   // Unique token for passenger status/modify page
  trackLinkActive?: boolean;    // Set to false by driver on finalization
  sharedLinkToken?: string;     // The company shared-link token used to create this booking
  // Pontos cím bekérése (házszám nélküli címnél) – lásd lib/address-request.ts
  addressRequest?: AddressRequestState;
  // A diszpécser elfogadta így a címet (a pontos szöveghez kötve)
  addressOk?: { from?: string; to?: string };
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CreateBookingData
  extends Omit<
    Booking,
    | '_id'
    | 'bookingCode'
    | 'category'
    | 'status'
    | 'createdAt'
    | 'updatedAt'
    | 'auditTrail'
  > {}

export function deriveCategory(
  fromType: 'airport' | 'other',
  toType: 'airport' | 'other',
  transferType: TransferType,
  companyName?: string
): BookingCategory {
  if (transferType === 'executive') {
    return 'vip';
  }
  if (companyName && companyName !== 'CATL' && companyName !== 'CATL Hungary Kft.') {
    return 'partner';
  }
  if (fromType === 'airport' || toType === 'airport') {
    return 'airport';
  }
  return 'city';
}

const PARTNER_COMPANY_MATCHERS: Array<{ key: string; patterns: string[] }> = [
  { key: 'ecoproinnovation', patterns: ['ecopro innovation', 'ecoproinnovation', 'ecopro-innovation'] },
  { key: 'ecoprobm', patterns: ['ecopro bm', 'ecoprobm', 'ecopro-bm', 'ecopro'] },
  { key: 'schaefflermotion', patterns: ['schaeffler motion', 'schaefflermotion', 'schaeffler-motion'] },
  { key: 'schaefflerdebrecen', patterns: ['schaeffler debrecen', 'schaefflerdebrecen', 'schaeffler-debrecen', 'schaeffler'] },
  { key: 'ibusz', patterns: ['ibusz'] },
  { key: 'tama', patterns: ['tama'] },
  { key: 'krones', patterns: ['krones'] },
  { key: 'keter', patterns: ['keter'] },
  { key: 'diehl', patterns: ['diehl'] },
  { key: 'detka', patterns: ['detka'] },
  { key: 'ni', patterns: [' ni ', 'national instruments', 'ni '] },
];

function normalizeText(value?: string): string {
  return ` ${(value || '').trim().toLowerCase()} `;
}

export function resolvePartnerKey(companyName?: string): string {
  const normalized = normalizeText(companyName);

  for (const matcher of PARTNER_COMPANY_MATCHERS) {
    if (matcher.patterns.some((pattern) => normalized.includes(pattern))) {
      return matcher.key;
    }
  }

  return 'catl';
}

function getPreferredVehicleOrder(transferType: TransferType): string[] {
  return transferType === 'executive'
    ? ['s_class', 'v_class']
    : ['skoda', 'opel_ford', 'man_bus'];
}

function getVehicleMaxPassengers(vehicle: PricingVehicle): number | null {
  const match = vehicle.capacity.match(/(\d+)\s*-\s*(\d+)/);
  if (match) {
    return Number(match[2]);
  }

  if (/large group|nagy csoport/i.test(vehicle.capacity)) {
    return null;
  }

  const singleNumber = vehicle.capacity.match(/(\d+)/);
  return singleNumber ? Number(singleNumber[1]) : null;
}

function selectPricingVehicle(
  pricing: PartnerPricing,
  data: {
    transferType: TransferType;
    travelers: number;
  }
): PricingVehicle | null {
  const preferredOrder = getPreferredVehicleOrder(data.transferType);
  const candidates = preferredOrder
    .map((vehicleId) => pricing.vehicles.find((vehicle) => vehicle.id === vehicleId))
    .filter((vehicle): vehicle is PricingVehicle => Boolean(vehicle));

  for (const vehicle of candidates) {
    const maxPassengers = getVehicleMaxPassengers(vehicle);
    if (maxPassengers === null || data.travelers <= maxPassengers) {
      return vehicle;
    }
  }

  return null;
}

function getVehicleBasePrice(
  vehicle: PricingVehicle,
  data: {
    fromType: 'airport' | 'other';
    toType: 'airport' | 'other';
  }
): number {
  const involvesAirport = data.fromType === 'airport' || data.toType === 'airport';

  if (involvesAirport && typeof vehicle.bpBudAirport === 'number' && vehicle.bpBudAirport > 0) {
    return vehicle.bpBudAirport;
  }

  return vehicle.newPrice2026;
}

export async function calculateBookingPrice(data: {
  category?: BookingCategory;
  transferType: TransferType;
  travelers: number;
  luggage: number;
  fromType: 'airport' | 'other';
  toType: 'airport' | 'other';
  fromAddress?: string;
  toAddress?: string;
  companyName?: string;
}): Promise<number> {
  const category =
    data.category ||
    deriveCategory(data.fromType, data.toType, data.transferType, data.companyName);

  const partnerKey = resolvePartnerKey(data.companyName);
  const pricing = await getPartnerPricing(partnerKey);
  const selectedVehicle = selectPricingVehicle(pricing, data);

  let base =
    selectedVehicle !== null
      ? getVehicleBasePrice(selectedVehicle, data)
      : category === 'vip'
        ? data.fromType === 'airport' || data.toType === 'airport'
          ? 85000
          : 55000
        : 42000;

  if (data.travelers >= 5) base = Math.round(base * 1.12);
  if (data.travelers >= 8) base = Math.round(base * 1.08);

  const extraLuggage = Math.max(
    0,
    data.luggage - Math.min(data.travelers * 3, 15)
  );
  base += extraLuggage * 3500;

  const rounded = Math.round(base / 1000) * 1000;
  return rounded;
}

export async function validateTravelConditions(
  bookingData: Partial<CreateBookingData> & {
    travelerEmail?: string;
    travelerName?: string;
    travelerPhone?: string;
    fromAddress?: string;
    toAddress?: string;
    pickupDate?: string;
    pickupTime?: string;
    travelers?: number;
    luggage?: number;
    fromType?: 'airport' | 'other';
    toType?: 'airport' | 'other';
    transferType?: TransferType;
    companyName?: string;
    flightNumber?: string;
  }
): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const partnerKey = resolvePartnerKey(bookingData.companyName);
  const conditions = getTravelConditions(partnerKey);

  const {
    travelerEmail,
    travelerName,
    travelerPhone,
    fromAddress,
    toAddress,
    pickupDate,
    pickupTime,
    travelers,
    luggage,
    fromType,
    toType,
    transferType,
    flightNumber,
  } = bookingData;

  const pricing = await getPartnerPricing(partnerKey);

  if (!travelerEmail || travelerEmail.trim() === '') {
    errors.push('Az utas e-mail címe kötelező');
  }
  if (!travelerName || travelerName.trim() === '') {
    errors.push('Az utas neve kötelező');
  }
  const adminEmailValue = (bookingData as { adminEmail?: string }).adminEmail;
  if (adminEmailValue && adminEmailValue.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmailValue.trim())) {
    errors.push('Az admin e-mail cím formátuma érvénytelen');
  }
  if (!travelerPhone || travelerPhone.trim() === '') {
    errors.push('Az utas telefonszáma kötelező');
  }
  if (!fromAddress || fromAddress.trim() === '') {
    errors.push('A kiindulási cím kötelező');
  }
  if (!toAddress || toAddress.trim() === '') {
    errors.push('A célállomás címe kötelező');
  }
  if ((toType === 'airport' || fromType === 'airport') && (!flightNumber || flightNumber.trim() === '')) {
    errors.push('Reptéri transzfernél a járatszám megadása kötelező');
  }
  if (!pickupDate || pickupDate.trim() === '') {
    errors.push('Az átvétel dátuma kötelező');
  }
  if (!pickupTime || pickupTime.trim() === '') {
    errors.push('Az átvétel időpontja kötelező');
  }
  if (travelers === undefined || travelers === null || travelers < 1) {
    errors.push('Legalább 1 utas szükséges');
  }
  if (luggage === undefined || luggage === null || luggage < 0) {
    errors.push('A csomagok száma nem lehet negatív');
  }

  const rawAdditional = (bookingData as { additionalPassengers?: unknown }).additionalPassengers;
  if (rawAdditional !== undefined && rawAdditional !== null) {
    const extra = sanitizeAdditionalPassengers(rawAdditional);
    errors.push(...extra.errors);
    if (
      extra.errors.length === 0 &&
      typeof travelers === 'number' &&
      travelers >= 1 &&
      extra.passengers.length + 1 > travelers
    ) {
      errors.push(
        `Az utasok száma (${travelers}) kevesebb, mint a megadott utasok száma (${extra.passengers.length + 1})`
      );
    }
  }

  if (pickupDate && pickupTime) {
    const pickupDateTime = new Date(`${pickupDate}T${pickupTime}:00`);
    const now = new Date();

    if (isNaN(pickupDateTime.getTime())) {
      errors.push('Érvénytelen átvétel időpont');
    } else {
      const diffMs = pickupDateTime.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      if (diffHours < conditions.minAdvanceHours) {
        errors.push(
          `Az átvételnek legalább ${conditions.minAdvanceHours} órával a jövőben kell lennie`
        );
      }

      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      if (diffDays > conditions.maxAdvanceDays) {
        errors.push(
          `Az átvétel nem lehet több mint ${conditions.maxAdvanceDays} nap a jövőben`
        );
      }

      const isAirportTransfer =
        fromType === 'airport' || toType === 'airport';

      if (isAirportTransfer) {
        if (conditions.operatingHoursAirport === null) {
        }
      } else {
        if (
          conditions.operatingHoursCity &&
          !isTimeInOperatingHours(pickupTime, conditions.operatingHoursCity)
        ) {
          errors.push(
            `Városi transzferek csak ${conditions.operatingHoursCity.start} és ${conditions.operatingHoursCity.end} között engedélyezettek`
          );
        }
      }
    }
  }

  if (travelers !== undefined && travelers !== null && travelers >= 1) {
    const tt = transferType || 'standard';
    const maxPax = conditions.maxPax[tt];

    if (travelers > maxPax) {
      errors.push(
        `${tt === 'standard' ? 'Standard' : 'Executive'} transzferen maximálisan ${maxPax} utas utazhat`
      );
    }

    if (luggage !== undefined && luggage !== null) {
      const maxLuggage = conditions.maxLuggagePerPax[tt] * travelers;

      if (luggage > maxLuggage) {
        errors.push(
          `${tt === 'standard' ? 'Standard' : 'Executive'} transzferen maximálisan ${conditions.maxLuggagePerPax[tt]} csomag/utas engedélyezett (összesen ${maxLuggage})`
        );
      }
    }

  }

  if (transferType === 'executive') {
    const selectedVehicle = travelers
      ? selectPricingVehicle(pricing, {
          transferType,
          travelers,
        })
      : null;
    warnings.push(
      `Executive transzfer: ${
        selectedVehicle ? `${selectedVehicle.name} kategória` : 'VIP kategória'
      } lesz használva`
    );
  }

  warnings.push(
    `${pricing.partnerName} módosítási feltételek: 12-24h ${pricing.terms.modification['12-24h'].description}, 0-12h ${pricing.terms.modification['0-12h'].description}.`
  );

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export async function getBookingsCollection(): Promise<Collection<Booking>> {
  const db = await getDb();
  return db.collection<Booking>('bookings');
}

export async function initBookingIndexes(): Promise<void> {
  const col = await getBookingsCollection();
  await col.createIndex({ bookingCode: 1 }, { unique: true });
  await col.createIndex({ userEmail: 1, portal: 1 });
  await col.createIndex({ status: 1 });
  await col.createIndex({ pickupDate: 1 });
  await col.createIndex({ createdAt: -1 });
  await col.createIndex({ bookingTrackToken: 1 }, { sparse: true });
  await col.createIndex({ sharedLinkToken: 1 }, { sparse: true });
}

export function generateTrackToken(): string {
  const { randomBytes } = require('crypto');
  return randomBytes(36).toString('base64url');
}

export async function getBookingByTrackToken(token: string): Promise<Booking | null> {
  if (!token || token.length < 10) return null;
  const col = await getBookingsCollection();
  const doc = await col.findOne({ bookingTrackToken: token });
  return doc ? convertDocId(doc) : null;
}

export async function deactivateTrackLink(bookingId: string): Promise<void> {
  const col = await getBookingsCollection();
  await col.updateOne(
    { _id: new ObjectId(bookingId) as any },
    { $set: { trackLinkActive: false, updatedAt: Date.now() } }
  );
}

export async function listSharedLinkBookings(portal: PartnerPortal): Promise<Booking[]> {
  const col = await getBookingsCollection();
  const docs = await col
    .find({ portal, sharedLinkToken: { $exists: true, $ne: null as any } } as Filter<Booking>)
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(convertDocId);
}

export function generateBookingCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${yy}${mm}${dd}-${suffix}`;
}

function convertDocId(doc: any): Booking {
  if (!doc) return doc;
  return {
    ...doc,
    _id: doc._id ? doc._id.toString() : undefined,
    // A diszpécser assignedDriverName / assignedVehicleName néven menti a kiosztást, a portálok egy része
    // driverName / vehicleName mezőt olvas – különben "Hozzárendelés függőben" látszana kiosztott útnál is.
    driverName: doc.assignedDriverName || doc.driverName || undefined,
    vehicleName: doc.assignedVehicleName || doc.vehicleName || undefined,
  } as Booking;
}

function resolveBookingPortal(companyName?: string): PartnerPortal {
  const partnerKey = resolvePartnerKey(companyName);
  return partnerKey as PartnerPortal;
}

export function buildPortalScopeFilter(portal: PartnerPortal): Filter<Booking> {
  if (portal === 'ni') {
    // A diszpécser által rögzített NI utaknál régebben nem volt portal mező: cégnév vagy NI / Emerson e-mail alapján.
    return {
      $or: [
        { portal: 'ni' },
        {
          $and: [
            { $or: [{ portal: { $exists: false } }, { portal: null }, { portal: '' }] },
            {
              $or: [
                { companyName: { $regex: '^(national instruments|ni\\b|emerson)', $options: 'i' } },
                { travelerEmail: { $regex: '@(ni|emerson)\\.com$', $options: 'i' } },
                { userEmail: { $regex: '@(ni|emerson)\\.com$', $options: 'i' } },
              ],
            },
          ],
        },
      ],
    } as Filter<Booking>;
  }
  if (portal !== 'catl') {
    return { portal };
  }

  return {
    $or: [
      { portal: 'catl' },
      { portal: { $exists: false } },
      { portal: null },
    ],
  } as Filter<Booking>;
}

export async function createBooking(data: CreateBookingData): Promise<Booking> {
  const validation = await validateTravelConditions(data);
  if (!validation.valid) {
    throw new Error(
      `A foglalás érvénytelen: ${validation.errors.join(', ')}`
    );
  }

  const col = await getBookingsCollection();
  const now = Date.now();

  let bookingCode = generateBookingCode();
  let existing = await col.findOne({ bookingCode });
  while (existing) {
    bookingCode = generateBookingCode();
    existing = await col.findOne({ bookingCode });
  }

  const category = deriveCategory(
    data.fromType,
    data.toType,
    data.transferType,
    data.companyName
  );

  const computedPrice = await calculateBookingPrice({
    category,
    transferType: data.transferType,
    travelers: data.travelers,
    luggage: data.luggage,
    fromType: data.fromType,
    toType: data.toType,
    fromAddress: data.fromAddress,
    toAddress: data.toAddress,
    companyName: data.companyName,
  });

  const companyName = data.companyName || 'CATL';
  const portal = data.portal || resolveBookingPortal(companyName);

  const auditEntry: AuditTrailEntry = {
    timestamp: now,
    action: 'created',
    actor: data.userEmail,
    details: `Foglalás létrehozva. Becsült ár: ${computedPrice.toLocaleString('hu-HU')} Ft`,
  };

  // Generate unique track token for passenger status page
  const bookingTrackToken = generateTrackToken();

  const booking: Booking = {
    ...data,
    portal,
    companyName,
    bookingCode,
    category,
    status: 'pending',
    price: computedPrice,
    createdAt: now,
    updatedAt: now,
    auditTrail: [auditEntry],
    bookingTrackToken,
    trackLinkActive: true,
  };

  const res = await col.insertOne(booking as any);
  const created = await col.findOne({ _id: res.insertedId });
  if (!created) {
    throw new Error('A foglalás létrehozása sikertelen');
  }

  return convertDocId(created);
}

/**
 * NI portálon a felügyelő (lásd NI_SUPERVISOR_EMAILS) minden NI foglalást lát – a diszpécser által rögzítetteket is
 * Mindenki más csak a sajátjait.
 */
export function buildUserBookingsFilter(userEmail: string, portal: PartnerPortal): Filter<Booking> {
  if (portal === 'ni' && isNiSupervisor(userEmail)) {
    return buildPortalScopeFilter(portal);
  }
  return { userEmail, ...buildPortalScopeFilter(portal) } as Filter<Booking>;
}

/** Megnézheti-e / módosíthatja-e a felhasználó a foglalást (saját, vagy NI felügyelőként bármely NI foglalás). */
export function canAccessBooking(booking: Pick<Booking, 'userEmail'>, userEmail: string, portal: PartnerPortal): boolean {
  if (booking.userEmail === userEmail) return true;
  return portal === 'ni' && isNiSupervisor(userEmail);
}

export async function listUserBookings(
  userEmail: string,
  portal: PartnerPortal
): Promise<Booking[]> {
  const col = await getBookingsCollection();
  const docs = await col
    .find(buildUserBookingsFilter(userEmail, portal))
    .sort({ createdAt: -1 })
    .toArray();
  return attachDriverPhones(docs.map(convertDocId));
}

/**
 * A diszpécser csak a sofőr azonosítóját és nevét menti a foglalásra, a telefonszám a staff_users-ben van.
 * Ezt csatoljuk hozzá (assignedDriverPhone), hogy a portálon látszódjon a sofőr elérhetősége.
 */
async function attachDriverPhones(bookings: Booking[]): Promise<Booking[]> {
  const ids = [
    ...new Set(
      bookings
        .map((b) => b.assignedDriverId)
        .filter((id): id is string => typeof id === 'string' && ObjectId.isValid(id))
    ),
  ];
  if (ids.length === 0) return bookings;
  try {
    const db = await getDb();
    const drivers = await db
      .collection('staff_users')
      .find({ _id: { $in: ids.map((id) => new ObjectId(id)) } }, { projection: { phone: 1 } })
      .toArray();
    const phoneById = new Map(
      drivers
        .filter((d) => typeof d.phone === 'string' && d.phone.trim())
        .map((d) => [d._id.toString(), String(d.phone).trim()])
    );
    return bookings.map((b) => {
      const phone = b.assignedDriverId ? phoneById.get(b.assignedDriverId) : undefined;
      return phone ? { ...b, assignedDriverPhone: phone } : b;
    });
  } catch {
    // A telefonszám kiegészítő adat – hiba esetén a foglalások enélkül is visszamennek.
    return bookings;
  }
}

export async function getBookingByCode(
  code: string,
  portal: PartnerPortal
): Promise<Booking | null> {
  const col = await getBookingsCollection();
  const doc = await col.findOne({ bookingCode: code, ...buildPortalScopeFilter(portal) });
  if (!doc) return null;
  return convertDocId(doc);
}

export async function getBookingById(
  id: string,
  portal: PartnerPortal
): Promise<Booking | null> {
  const col = await getBookingsCollection();
  const oid = new ObjectId(id);
  const doc = await col.findOne({ _id: oid as any, ...buildPortalScopeFilter(portal) });
  if (!doc) return null;
  return convertDocId(doc);
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  actor: string,
  details?: string
): Promise<Booking | null> {
  const col = await getBookingsCollection();
  const oid = new ObjectId(id);

  const existing = await col.findOne({ _id: oid as any });
  if (!existing) return null;
  const oldStatus = existing.status;

  const now = Date.now();

  const auditEntry: AuditTrailEntry = {
    timestamp: now,
    action: 'status-change',
    actor,
    details: details || `Státusz módosítva: ${status}`,
  };

  const res = await col.findOneAndUpdate(
    { _id: oid as any },
    {
      $set: {
        status,
        updatedAt: now,
        lastStatusChange: {
          oldStatus,
          newStatus: status,
          changedAt: now,
          changedBy: actor,
          details: details || '',
        },
      },
      $push: {
        auditTrail: auditEntry,
      },
    },
    { returnDocument: 'after' }
  );

  if (!res) return null;
  return convertDocId(res);
}

export async function updateBooking(
  id: string,
  patch: Partial<Booking>,
  actor: string,
  details?: string,
  auditAction: string = 'modified'
): Promise<Booking | null> {
  const col = await getBookingsCollection();
  const oid = new ObjectId(id);
  const now = Date.now();

  const existing = await col.findOne({ _id: oid as any });
  if (!existing) return null;

  const { _id, bookingCode, createdAt, auditTrail, ...rest } = patch;
  const changes = Object.entries(rest)
    .filter(([field]) => field !== 'updatedAt')
    .map(([field, value]) => ({
      field,
      oldValue: (existing as any)[field] ?? null,
      newValue: value,
    }));

  const auditEntry: AuditTrailEntry = {
    timestamp: now,
    action: auditAction,
    actor,
    details: JSON.stringify({
      message: details || 'Foglalás adatai módosítva',
      changes,
    }),
  };

  const res = await col.findOneAndUpdate(
    { _id: oid as any },
    {
      $set: {
        ...rest,
        updatedAt: now,
      },
      $push: {
        auditTrail: auditEntry,
      },
    },
    { returnDocument: 'after' }
  );

  if (!res) return null;

  if (auditAction === 'partner_modified') {
    const db = await getDb();
    await db.collection("audit_logs").insertOne({
      timestamp: now,
      action: "booking.partner_modified",
      actor,
      targetType: "booking",
      targetId: id,
      details: {
        message: details || "Foglalás adatai módosítva a partner által",
        bookingCode: existing.bookingCode,
        changes,
      },
    } as any);
  }

  return convertDocId(res);
}
