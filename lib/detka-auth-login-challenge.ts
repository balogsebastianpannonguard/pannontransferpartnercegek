import jwt from "jsonwebtoken";
import { DETKA_COOKIE_SECRET } from "./detka-auth";

export interface DetkaLoginChallengePayload {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
  issuedAt: number;
}

export const DETKA_LOGIN_CHALLENGE_TTL_MS = 10 * 60 * 1000;

export function signDetkaLoginChallenge(payload: {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
}): string {
  const iat = Date.now();
  const p: DetkaLoginChallengePayload & { exp: number } = {
    userId: payload.userId,
    email: payload.email,
    requireTwoFactor: !!payload.requireTwoFactor,
    issuedAt: iat,
    exp: Math.floor((iat + DETKA_LOGIN_CHALLENGE_TTL_MS) / 1000),
  };
  return jwt.sign(p as any, DETKA_COOKIE_SECRET);
}

export function verifyDetkaLoginChallenge(
  token: string
): DetkaLoginChallengePayload | null {
  if (!token) return null;
  try {
    const d = jwt.verify(token, DETKA_COOKIE_SECRET) as any;
    if (!d?.userId || !d?.email) return null;
    if (d.issuedAt && Date.now() - d.issuedAt > DETKA_LOGIN_CHALLENGE_TTL_MS) return null;
    return {
      userId: d.userId,
      email: d.email,
      requireTwoFactor: !!d.requireTwoFactor,
      issuedAt: d.issuedAt || Date.now(),
    };
  } catch {
    return null;
  }
}
