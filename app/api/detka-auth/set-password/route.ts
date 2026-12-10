import { NextResponse } from "next/server";
import { applyPasswordReset } from "@/lib/partner-password-reset";
import { sendEmail } from "@/lib/email";
import { setDetkaPasswordByInvite } from "@/lib/detka-auth";
import {
  markDetkaWelcomeEmailSent,
  rotateMagicLoginToken,
  generateDetkaTwoFactorSecret,
  setDetkaTwoFactorSecret,
  TWO_FACTOR_ISSUER,
} from "@/lib/detka-portal-users";
import { ObjectId } from "mongodb";
import { buildDetkaWelcomeEmail } from "@/lib/detka-email-layout";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = String(body?.token || "");
    const password = String(body?.password || "");

    if (!token || !password) {
      return NextResponse.json(
        { success: false, message: "Hiányzó token vagy jelszó." },
        { status: 400 }
      );
    }

    // Jelszócsere (aktív fiók): új jelszó, az aktiválás és a 2FA érintetlen marad.
    const resetRes = await applyPasswordReset("detka_portal_users", token, password);
    const isPasswordReset = resetRes.matched;
    const res: { success: boolean; message?: string; user?: any } = resetRes.matched
      ? resetRes.ok
        ? { success: true, user: resetRes.user }
        : { success: false, message: resetRes.message }
      : await setDetkaPasswordByInvite(token, password);
    if (!res.success || !res.user) {
      return NextResponse.json(
        { success: false, message: res.message || "Jelszó beállítás sikertelen." },
        { status: 400 }
      );
    }

    const userId = res.user._id as ObjectId;
    const require2FA = !isPasswordReset && !!res.user.requireTwoFactor;

    // 1) Magic login token (emailben küldött egyedi link)
    const { raw: magicRaw } = await rotateMagicLoginToken(userId);

    // 2) 2FA secret előkészítés HA KÖTELEZŐ (a usernek még be kell mutatnia, hogy tudja használni → 2FA step setup-password oldalon)
    let twoFactorSetup: null | { issuer: string; label: string; secretBase32: string; uri: string; backupCodes: string[]; qrDataUrl?: string } = null;
    if (require2FA) {
      const tfa = generateDetkaTwoFactorSecret(res.user.email);
      twoFactorSetup = {
        issuer: TWO_FACTOR_ISSUER,
        label: res.user.email,
        secretBase32: tfa.secretBase32,
        uri: tfa.uri,
        backupCodes: tfa.backupCodes,
      };
      // Előre tároljuk a secret + backup kódokat, de még NEM kapcsoljuk be a twoFactorEnabled-et.
      // Csak a setup-password 2. lépésben, amikor a user beírja az első TOTP kódot és validál → akkor vált enabled=true.
      await setDetkaTwoFactorSecret(userId, {
        secretBase32: tfa.secretBase32,
        backupCodes: tfa.backupCodes,
      });
      twoFactorSetup.qrDataUrl = await tfa.qrDataUrl;
    }

    // 3) Welcome email küldés az EGYEDI magic login linkkel (nem publikus /detka!)
    try {
      let origin = "";
      try {
        origin = new URL(request.url).origin;
      } catch {}

      let loginBase = origin;
      if (loginBase) {
        try {
          const u = new URL(loginBase);
          if ((u.hostname === "localhost" || u.hostname === "127.0.0.1") && u.port === "3000") {
            u.port = "3001";
            loginBase = u.origin;
          }
        } catch {}
      } else {
        loginBase = "http://localhost:3001";
      }

      const magicLink = `${loginBase}/detka/auth?token=${encodeURIComponent(magicRaw)}`;
      const { html, text } = buildDetkaWelcomeEmail({
        origin: loginBase,
        recipientEmail: res.user.email,
        loginLink: magicLink,
        twoFactorRequired: require2FA,
      });

      const emailRes = await sendEmail({
        to: res.user.email,
        subject: require2FA
          ? "DETKA portál – Jelszó beállítva · 2FA szükséges / Password set · 2FA required"
          : "DETKA portál – Üdvözöljük! Személyes belépési link / Welcome! Your personal sign-in link",
        html,
        text,
      });

      if (emailRes.success) {
        await markDetkaWelcomeEmailSent(userId);
      }
    } catch (err) {
      console.warn("[DETKA welcome email] Nem küldhető el:", err);
    }

    // ⚠ FONTOS: NEM KAPUNK SESSION COOKIE-T a setup-password végén (történelmi beépítés ellen).
    // A belépés CSAK a welcome emailben küldött EGYEDI /detka/auth?token= linken keresztül lehetséges.

    return NextResponse.json({
      success: true,
      message: require2FA
        ? "Jelszó beállítva! Most állítsd be a kétfaktoros hitelesítést — az egyedi belépési linket emailben kapsz majd."
        : "Jelszó sikeresen beállítva. Hamarosan kapsz egy emailt az egyedi belépési linkkel.",
      requireTwoFactorSetup: require2FA,
      twoFactorSetup,
      user: {
        email: res.user.email,
        activatedAt: res.user.activatedAt,
      },
      noAutoLogin: true,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Hiba" },
      { status: 500 }
    );
  }
}
