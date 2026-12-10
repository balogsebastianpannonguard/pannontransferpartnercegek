import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { connectToDatabase } from "./mongodb";

const SHARED_DB_NAME = "pannontransferfoglalasikozpont";
const BCRYPT_ROUNDS = 12;

export type PartnerCollection =
  | "catl_portal_users"
  | "ecoproinnovation_portal_users"
  | "ecoprobm_portal_users"
  | "schaefflermotion_portal_users"
  | "schaefflerdebrecen_portal_users"
  | "ibusz_portal_users"
  | "tama_portal_users"
  | "krones_portal_users"
  | "keter_portal_users"
  | "diehl_portal_users"
  | "detka_portal_users"
  | "ni_portal_users";

function hashToken(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

async function getCol(name: PartnerCollection) {
  const { client } = await connectToDatabase();
  return client.db(SHARED_DB_NAME).collection<any>(name);
}

/**
 * Jelszócsere-token keresése. A jelszócsere NEM érinti az aktiválást: a fiók aktív marad,
 * a jelenlegi jelszó a csere pillanatáig érvényes. (Az admin CRM írja a token hash-ét.)
 */
export async function findUserByPasswordResetToken(collection: PartnerCollection, rawToken: string) {
  const clean = String(rawToken || "").trim();
  if (!clean) return null;
  const col = await getCol(collection);
  return col.findOne({
    passwordResetTokenHash: hashToken(clean),
    passwordResetExpiresAt: { $gt: Date.now() },
    isActivated: true,
  });
}

export type PasswordResetResult =
  | { matched: false }
  | { matched: true; ok: false; message: string }
  | { matched: true; ok: true; user: any };

/** Beváltja a jelszócsere-tokent: új jelszó, a token egyszer használatos. Az aktív státusz és a 2FA marad. */
export async function applyPasswordReset(
  collection: PartnerCollection,
  rawToken: string,
  password: string
): Promise<PasswordResetResult> {
  const user = await findUserByPasswordResetToken(collection, rawToken);
  if (!user) return { matched: false };
  if (!password || password.length < 8) {
    return { matched: true, ok: false, message: "A jelszónak minimum 8 karakter hosszúnak kell lennie." };
  }
  const col = await getCol(collection);
  const hashed = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const now = Date.now();
  const updated = await col.findOneAndUpdate(
    { _id: user._id, passwordResetTokenHash: hashToken(String(rawToken).trim()), passwordResetExpiresAt: { $gt: now } },
    {
      $set: { hashedPassword: hashed, updatedAt: now },
      $unset: { passwordResetTokenHash: "", passwordResetExpiresAt: "", passwordResetIssuedAt: "" },
    },
    { returnDocument: "after" }
  );
  const doc = (updated as any)?.value !== undefined ? (updated as any).value : updated;
  if (!doc) return { matched: true, ok: false, message: "Érvénytelen vagy lejárt link." };
  return { matched: true, ok: true, user: doc };
}
