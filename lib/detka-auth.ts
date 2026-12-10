import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  findDetkaUserByInviteToken,
  findDetkaUserByEmail,
  compareDetkaPassword,
  recordDetkaLogin,
  type DetkaPortalUser as DetkaDbUser,
} from "./detka-portal-users";

export const DETKA_SESSION_COOKIE = "pannon_detka_portal_session";
export const DETKA_COOKIE_SECRET =
  process.env.DETKA_COOKIE_SECRET || "detka_portal_super_secret_session_key_2026";

export interface DetkaPortalSessionUser {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
  twoFactorEnabled: boolean;
  loginAt: number;
}

export async function validateInviteTokenOnly(rawToken: string): Promise<{
  success: boolean;
  message?: string;
  user?: DetkaDbUser;
}> {
  if (!rawToken) return { success: false, message: "Hiányzó meghívó token." };
  const user = await findDetkaUserByInviteToken(rawToken);
  if (!user) return { success: false, message: "Érvénytelen vagy lejárt meghívó link." };
  return { success: true, user };
}

export async function authenticateDetkaByPassword(
  email: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: DetkaDbUser }> {
  if (!email || !password) return { success: false, message: "Hiányzó hitelesítő adatok." };
  const user = await findDetkaUserByEmail(email);
  if (!user) return { success: false, message: "Hibás email vagy jelszó." };
  if (!user.isActivated || !user.hashedPassword) {
    return { success: false, message: "Ehhez a fiókhoz előbb be kell állítani a jelszót a meghívó linken keresztül." };
  }
  const ok = await compareDetkaPassword(user, password);
  if (!ok) return { success: false, message: "Hibás email vagy jelszó." };
  await recordDetkaLogin(user._id!);
  return { success: true, user };
}

export async function setDetkaPasswordByInvite(
  rawToken: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: DetkaDbUser }> {
  const check = await validateInviteTokenOnly(rawToken);
  if (!check.success || !check.user) return { success: false, message: check.message };
  if (check.user.isActivated && check.user.hashedPassword) {
    return { success: false, message: "A jelszó már be van állítva ehhez a fiókhoz." };
  }
  if (!password || password.length < 8) {
    return { success: false, message: "A jelszónak minimum 8 karakter hosszúnak kell lennie." };
  }
  const { setDetkaPasswordAndActivate } = await import("./detka-portal-users");
  const updated = await setDetkaPasswordAndActivate(check.user._id!, password);
  if (!updated) return { success: false, message: "Jelszó módosítás sikertelen." };
  return { success: true, user: updated };
}

export function createDetkaSessionToken(user: DetkaDbUser | DetkaPortalSessionUser): string {
  const payload: DetkaPortalSessionUser =
    "normalizedEmail" in (user as any) || "requireTwoFactor" in (user as any)
      ? {
          userId: (user as DetkaDbUser)._id!.toString(),
          email: user.email,
          requireTwoFactor: (user as DetkaDbUser).requireTwoFactor,
          twoFactorEnabled: (user as DetkaDbUser).twoFactorEnabled,
          loginAt: Date.now(),
        }
      : (user as DetkaPortalSessionUser);
  return jwt.sign(payload as any, DETKA_COOKIE_SECRET, { expiresIn: "7d" });
}

export function verifyDetkaSessionToken(token: string): DetkaPortalSessionUser | null {
  try {
    const d = jwt.verify(token, DETKA_COOKIE_SECRET) as any;
    if (!d?.userId || !d?.email) return null;
    return d as DetkaPortalSessionUser;
  } catch {
    return null;
  }
}

export async function setDetkaSessionCookie(token: string, remember: boolean = true) {
  const cookieStore = await cookies();
  cookieStore.set(DETKA_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 7 : undefined,
  });
}

export async function clearDetkaSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(DETKA_SESSION_COOKIE);
}

export async function getCurrentDetkaSession(): Promise<DetkaPortalSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(DETKA_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyDetkaSessionToken(token);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
