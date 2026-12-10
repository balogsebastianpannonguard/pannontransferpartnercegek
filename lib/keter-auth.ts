import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  findKeterUserByInviteToken,
  findKeterUserByEmail,
  compareKeterPassword,
  recordKeterLogin,
  type KeterPortalUser as KeterDbUser,
} from "./keter-portal-users";

export const KETER_SESSION_COOKIE = "pannon_keter_portal_session";
export const KETER_COOKIE_SECRET =
  process.env.KETER_COOKIE_SECRET || "keter_portal_super_secret_session_key_2026";

export interface KeterPortalSessionUser {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
  twoFactorEnabled: boolean;
  loginAt: number;
}

export async function validateInviteTokenOnly(rawToken: string): Promise<{
  success: boolean;
  message?: string;
  user?: KeterDbUser;
}> {
  if (!rawToken) return { success: false, message: "Hiányzó meghívó token." };
  const user = await findKeterUserByInviteToken(rawToken);
  if (!user) return { success: false, message: "Érvénytelen vagy lejárt meghívó link." };
  return { success: true, user };
}

export async function authenticateKeterByPassword(
  email: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: KeterDbUser }> {
  if (!email || !password) return { success: false, message: "Hiányzó hitelesítő adatok." };
  const user = await findKeterUserByEmail(email);
  if (!user) return { success: false, message: "Hibás email vagy jelszó." };
  if (!user.isActivated || !user.hashedPassword) {
    return { success: false, message: "Ehhez a fiókhoz előbb be kell állítani a jelszót a meghívó linken keresztül." };
  }
  const ok = await compareKeterPassword(user, password);
  if (!ok) return { success: false, message: "Hibás email vagy jelszó." };
  await recordKeterLogin(user._id!);
  return { success: true, user };
}

export async function setKeterPasswordByInvite(
  rawToken: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: KeterDbUser }> {
  const check = await validateInviteTokenOnly(rawToken);
  if (!check.success || !check.user) return { success: false, message: check.message };
  if (check.user.isActivated && check.user.hashedPassword) {
    return { success: false, message: "A jelszó már be van állítva ehhez a fiókhoz." };
  }
  if (!password || password.length < 8) {
    return { success: false, message: "A jelszónak minimum 8 karakter hosszúnak kell lennie." };
  }
  const { setKeterPasswordAndActivate } = await import("./keter-portal-users");
  const updated = await setKeterPasswordAndActivate(check.user._id!, password);
  if (!updated) return { success: false, message: "Jelszó módosítás sikertelen." };
  return { success: true, user: updated };
}

export function createKeterSessionToken(user: KeterDbUser | KeterPortalSessionUser): string {
  const payload: KeterPortalSessionUser =
    "normalizedEmail" in (user as any) || "requireTwoFactor" in (user as any)
      ? {
          userId: (user as KeterDbUser)._id!.toString(),
          email: user.email,
          requireTwoFactor: (user as KeterDbUser).requireTwoFactor,
          twoFactorEnabled: (user as KeterDbUser).twoFactorEnabled,
          loginAt: Date.now(),
        }
      : (user as KeterPortalSessionUser);
  return jwt.sign(payload as any, KETER_COOKIE_SECRET, { expiresIn: "7d" });
}

export function verifyKeterSessionToken(token: string): KeterPortalSessionUser | null {
  try {
    const d = jwt.verify(token, KETER_COOKIE_SECRET) as any;
    if (!d?.userId || !d?.email) return null;
    return d as KeterPortalSessionUser;
  } catch {
    return null;
  }
}

export async function setKeterSessionCookie(token: string, remember: boolean = true) {
  const cookieStore = await cookies();
  cookieStore.set(KETER_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 7 : undefined,
  });
}

export async function clearKeterSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(KETER_SESSION_COOKIE);
}

export async function getCurrentKeterSession(): Promise<KeterPortalSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(KETER_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyKeterSessionToken(token);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
