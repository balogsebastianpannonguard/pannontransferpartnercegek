import jwt from "jsonwebtoken";
import { DIEHL_COOKIE_SECRET } from "./diehl-auth";

export interface DiehlLoginChallengePayload {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
  issuedAt: number;
}

export const DIEHL_LOGIN_CHALLENGE_TTL_MS = 10 * 60 * 1000;

export function signDiehlLoginChallenge(payload: {
  userId: string;
  email: string;
  requireTwoFactor: boolean;
}): string {
  const iat = Date.now();
  const p: DiehlLoginChallengePayload & { exp: number } = {
    userId: payload.userId,
    email: payload.email,
    requireTwoFactor: !!payload.requireTwoFactor,
    issuedAt: iat,
    exp: Math.floor((iat + DIEHL_LOGIN_CHALLENGE_TTL_MS) / 1000),
  };
  return jwt.sign(p as any, DIEHL_COOKIE_SECRET);
}

export function verifyDiehlLoginChallenge(
  token: string
): DiehlLoginChallengePayload | null {
  if (!token) return null;
  try {
    const d = jwt.verify(token, DIEHL_COOKIE_SECRET) as any;
    if (!d?.userId || !d?.email) return null;
    if (d.issuedAt && Date.now() - d.issuedAt > DIEHL_LOGIN_CHALLENGE_TTL_MS) return null;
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
