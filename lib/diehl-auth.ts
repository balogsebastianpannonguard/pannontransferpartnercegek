import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  findDiehlUserByInviteToken,
  findDiehlUserByEmail,
  compareDiehlPassword,
  recordDiehlLogin,
  type DiehlPortalUser as DiehlDbUser,
} from "./diehl-portal-users";

export const DIEHL_SESSION_COOKIE = "pannon_diehl_portal_session";
export const DIEHL_COOKIE_SECRET =
  process.env.DIEHL_COOKIE_SECRET || "diehl_portal_super_secret_session_key_2026";

export interface DiehlPortalSessionUser {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
  twoFactorEnabled: boolean;
  loginAt: number;
}

export async function validateInviteTokenOnly(rawToken: string): Promise<{
  success: boolean;
  message?: string;
  user?: DiehlDbUser;
}> {
  if (!rawToken) return { success: false, message: "Hiányzó meghívó token." };
  const user = await findDiehlUserByInviteToken(rawToken);
  if (!user) return { success: false, message: "Érvénytelen vagy lejárt meghívó link." };
  return { success: true, user };
}

export async function authenticateDiehlByPassword(
  email: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: DiehlDbUser }> {
  if (!email || !password) return { success: false, message: "Hiányzó hitelesítő adatok." };
  const user = await findDiehlUserByEmail(email);
  if (!user) return { success: false, message: "Hibás email vagy jelszó." };
  if (!user.isActivated || !user.hashedPassword) {
    return { success: false, message: "Ehhez a fiókhoz előbb be kell állítani a jelszót a meghívó linken keresztül." };
  }
  const ok = await compareDiehlPassword(user, password);
  if (!ok) return { success: false, message: "Hibás email vagy jelszó." };
  await recordDiehlLogin(user._id!);
  return { success: true, user };
}

export async function setDiehlPasswordByInvite(
  rawToken: string,
  password: string
): Promise<{ success: boolean; message?: string; user?: DiehlDbUser }> {
  const check = await validateInviteTokenOnly(rawToken);
  if (!check.success || !check.user) return { success: false, message: check.message };
  if (check.user.isActivated && check.user.hashedPassword) {
    return { success: false, message: "A jelszó már be van állítva ehhez a fiókhoz." };
  }
  if (!password || password.length < 8) {
    return { success: false, message: "A jelszónak minimum 8 karakter hosszúnak kell lennie." };
  }
  const { setDiehlPasswordAndActivate } = await import("./diehl-portal-users");
  const updated = await setDiehlPasswordAndActivate(check.user._id!, password);
  if (!updated) return { success: false, message: "Jelszó módosítás sikertelen." };
  return { success: true, user: updated };
}

export function createDiehlSessionToken(user: DiehlDbUser | DiehlPortalSessionUser): string {
  const payload: DiehlPortalSessionUser =
    "normalizedEmail" in (user as any) || "requireTwoFactor" in (user as any)
      ? {
          userId: (user as DiehlDbUser)._id!.toString(),
          email: user.email,
          requireTwoFactor: (user as DiehlDbUser).requireTwoFactor,
          twoFactorEnabled: (user as DiehlDbUser).twoFactorEnabled,
          loginAt: Date.now(),
        }
      : (user as DiehlPortalSessionUser);
  return jwt.sign(payload as any, DIEHL_COOKIE_SECRET, { expiresIn: "7d" });
}

export function verifyDiehlSessionToken(token: string): DiehlPortalSessionUser | null {
  try {
    const d = jwt.verify(token, DIEHL_COOKIE_SECRET) as any;
    if (!d?.userId || !d?.email) return null;
    return d as DiehlPortalSessionUser;
  } catch {
    return null;
  }
}

export async function setDiehlSessionCookie(token: string, remember: boolean = true) {
  const cookieStore = await cookies();
  cookieStore.set(DIEHL_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 7 : undefined,
  });
}

export async function clearDiehlSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(DIEHL_SESSION_COOKIE);
}

export async function getCurrentDiehlSession(): Promise<DiehlPortalSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(DIEHL_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyDiehlSessionToken(token);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
