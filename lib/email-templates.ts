import { contactBlockHtml } from "@/lib/email-contact-footer";
import { buildAdditionalPassengersHtml } from './passengers-email';
import type { AdditionalPassenger } from './passengers';

export function buildCustomerConfirmationEmail(params: {
  bookingCode: string;
  travelerName: string;
  userEmail: string;
  travelerEmail: string;
  pickupDate: string;
  pickupTime: string;
  fromAddress: string;
  toAddress: string;
  travelers: number;
  luggage: number;
  transferType: 'standard' | 'executive';
  paymentMethod: 'card' | 'bank';
  comment?: string;
  price?: number;
  trackUrl?: string;
}): string {
  const {
    bookingCode,
    travelerName,
    userEmail,
    travelerEmail,
    pickupDate,
    pickupTime,
    fromAddress,
    toAddress,
    travelers,
    luggage,
    transferType,
    paymentMethod,
    comment,
    price,
    trackUrl,
  } = params;

  const transferTypeLabel = transferType === 'executive' ? 'EXECUTIVE' : 'STANDARD';
  const transferTypeBg = transferType === 'executive' ? '#FAF6EE' : '#F0ECE6';
  const transferTypeBorder = transferType === 'executive' ? '#E6D9B8' : '#E8E3DA';
  const transferTypeColor = transferType === 'executive' ? '#C9A962' : '#4A4A4A';
  const paymentMethodLabel = paymentMethod === 'card' ? 'Bankkártya' : 'Banki átutalás';
  const priceDisplay = price !== undefined ? `${price.toLocaleString('hu-HU')} Ft` : 'Egyeztetés alatt';

  return `<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Foglalás visszaigazolása · #${bookingCode} · Pannon Transfer</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;font-family:Arial,Helvetica,sans-serif;min-width:100%;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FAF8F5;padding:48px 16px;">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
<tr>
<td style="background-color:#0B1A2A;border:1px solid #0B1A2A;border-radius:12px 12px 0 0;padding:0;height:80px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="height:80px;">
<tr>
<td align="center" valign="middle" style="padding:0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:36px;height:36px;border:4px solid #C9A962;border-radius:4px;">
<tr>
<td align="center" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:700;color:#C9A962;">P</td>
</tr>
</table>
</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#C9A962;letter-spacing:4px;text-transform:uppercase;padding-top:6px;">PANNON TRANSFER</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:9px;font-weight:500;color:#7A7A7A;letter-spacing:6px;text-transform:uppercase;padding-top:3px;">EXECUTIVE TRAVEL</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="height:1px;background-color:#C9A962;font-size:0;line-height:0;"></td>
</tr>
<tr>
<td style="background-color:#FFFFFF;border-left:1px solid #E8E3DA;border-right:1px solid #E8E3DA;padding:0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="padding-left:48px;padding-right:48px;">
<tr>
<td style="padding-top:32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;color:#1A1A1A;line-height:1.3;">Foglalás visszaigazolása</td>
</tr>
<tr>
<td style="padding-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#7A7A7A;line-height:1.6;">
  ${userEmail === travelerEmail
    ? `Kedves ${travelerName}! Köszönjük, hogy a Pannon Transfert választotta.`
    : `Kedves Partnerünk! Köszönjük, hogy <strong>${travelerName}</strong> részére rögzítette a foglalást.`}
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color:#FAF6EE;border:1px solid #E6D9B8;border-radius:999px;padding:10px 24px;">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#C9A962;letter-spacing:2px;text-transform:uppercase;padding-right:12px;">FOGLALÁS KÓD</td>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;color:#1A1A1A;">#${bookingCode}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F7F4;border:1px solid #D9E2D9;border-radius:999px;padding:8px 20px;">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;color:#3A523A;letter-spacing:1.5px;text-transform:uppercase;">FOGADVA · jóváhagyásra vár</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FFFFFF;border:1px solid #E8E3DA;border-radius:8px;">
<tr>
<td style="padding:32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#C9A962;letter-spacing:2px;text-transform:uppercase;padding-bottom:24px;">UTAZÁS RÉSZLETEI</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" valign="top" style="padding-right:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">📅 DÁTUM</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:600;color:#1A1A1A;padding-bottom:18px;">${pickupDate}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">🕒 IDŐPONT</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;color:#C9A962;">${pickupTime}</td>
</tr>
</table>
</td>
<td width="50%" valign="top" style="padding-left:24px;border-left:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="padding-left:24px;">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">Indulás</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;color:#1A1A1A;line-height:1.5;padding-bottom:12px;">✦ ${fromAddress}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#C9A962;padding-bottom:12px;">&nbsp;&nbsp;·</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">Érkezés</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;color:#1A1A1A;line-height:1.5;">${toAddress}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="padding-bottom:12px;border-bottom:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7A7A;">Utasok száma</td>
<td width="50%" align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#C9A962;">${travelers} fő</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:12px;padding-bottom:12px;border-bottom:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7A7A;">Csomagok száma</td>
<td width="50%" align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#1A1A1A;">${luggage} db</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:12px;padding-bottom:12px;border-bottom:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7A7A;vertical-align:middle;">Szolgáltatás szint</td>
<td width="50%" align="right">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;">
<tr>
<td style="background-color:${transferTypeBg};border:1px solid ${transferTypeBorder};border-radius:4px;padding:6px 14px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;color:${transferTypeColor};letter-spacing:1.5px;text-transform:uppercase;">${transferTypeLabel}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:12px;padding-bottom:12px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7A7A;">Fizetési mód</td>
<td width="50%" align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#1A1A1A;">${paymentMethodLabel}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
${price !== undefined ? `
<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FAF8F5;border:1px solid #E8E3DA;border-radius:8px;">
<tr>
<td style="padding:20px 24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">Végösszeg</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:700;color:#C9A962;">${priceDisplay}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
` : ''}
${comment ? `
<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FAF6EE;border-left:3px solid #C9A962;border-radius:0 8px 8px 0;">
<tr>
<td style="padding:18px 24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#C9A962;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:8px;">MEGJEGYZÉS</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-style:italic;color:#4A4A4A;line-height:1.6;">${comment}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
` : ''}
${trackUrl ? `
<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F0F7FF;border:1px solid #BFD9F0;border-radius:8px;">
<tr>
<td style="padding:20px 24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#1A5C8A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:8px;">FOGLALÁS KÖVETÉSE ÉS MÓDOSÍTÁSA</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A4A4A;line-height:1.6;padding-bottom:14px;">Az alábbi egyedi linkre kattintva valós időben nyomon követheti foglalása állapotát, és szükség esetén módosítást is kérhet:</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;">
<tr>
<td style="background-color:#1A5C8A;border-radius:6px;">
<a href="${trackUrl}" style="display:inline-block;padding:12px 24px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:1.5px;text-transform:uppercase;">Foglalás követése →</a>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
` : ''}
<tr>
<td style="padding-top:32px;padding-bottom:40px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color:#0B1A2A;border-radius:4px;">
<tr>
<td align="center" style="padding:0 48px;height:44px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:#FFFFFF;letter-spacing:2px;text-transform:uppercase;line-height:44px;">FOGLALÁS RÉSZLETEI</td>
</tr>
<tr>
<td style="height:2px;background-color:#C9A962;font-size:0;line-height:0;"></td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="height:1px;background-color:#C9A962;font-size:0;line-height:0;"></td>
</tr>
<tr>
<td style="background-color:#0B1A2A;border:1px solid #0B1A2A;border-radius:0 0 12px 12px;padding:40px 48px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:24px;height:24px;border:2px solid #C9A962;border-radius:3px;">
<tr>
<td align="center" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#C9A962;">P</td>
</tr>
</table>
</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:#C9A962;letter-spacing:3px;text-transform:uppercase;padding-top:12px;">PANNON TRANSFER</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#7A7A7A;line-height:1.6;padding-top:10px;"></td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#7A7A7A;line-height:1.6;padding-top:12px;">© 2026 Pannon Transfer Executive Travel. Minden jog fenntartva.</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
}

export function buildDispatcherNotificationEmail(params: {
  bookingCode: string;
  travelerName: string;
  travelerEmail: string;
  travelerPhone: string;
  companyName: string;
  pickupDate: string;
  pickupTime: string;
  fromAddress: string;
  toAddress: string;
  flightNumber?: string;
  travelers: number;
  luggage: number;
  transferType: string;
  /** "cancelled": a partner lemondta a foglalást (ugyanaz a sablon, más címmel és szöveggel). */
  kind?: "new" | "cancelled";
  /** További utasok a fő utason kívül (név, elérhetőség, egyedi felvételi hely). */
  additionalPassengers?: AdditionalPassenger[];
}): string {
  const {
    bookingCode,
    travelerName,
    travelerEmail,
    travelerPhone,
    companyName,
    pickupDate,
    pickupTime,
    fromAddress,
    toAddress,
    flightNumber,
    travelers,
    luggage,
    transferType,
  } = params;
  const cancelled = params.kind === "cancelled";

  const transferTypeUpper = transferType.toUpperCase();

  return `<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${cancelled ? "Foglalás lemondva" : "Új foglalás érkezett"} · #${bookingCode} · Pannon Transfer</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;font-family:Arial,Helvetica,sans-serif;min-width:100%;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FAF8F5;padding:48px 16px;">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
<tr>
<td style="background-color:#0B1A2A;border:1px solid #0B1A2A;border-radius:12px 12px 0 0;padding:0;height:80px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="height:80px;">
<tr>
<td align="center" valign="middle" style="padding:0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:36px;height:36px;border:4px solid #C9A962;border-radius:4px;">
<tr>
<td align="center" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:700;color:#C9A962;">P</td>
</tr>
</table>
</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#C9A962;letter-spacing:4px;text-transform:uppercase;padding-top:6px;">PANNON TRANSFER</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:9px;font-weight:500;color:#7A7A7A;letter-spacing:6px;text-transform:uppercase;padding-top:3px;">EXECUTIVE TRAVEL</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="height:1px;background-color:#C9A962;font-size:0;line-height:0;"></td>
</tr>
<tr>
<td style="background-color:#FFFFFF;border-left:1px solid #E8E3DA;border-right:1px solid #E8E3DA;padding:0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="padding-left:48px;padding-right:48px;">
<tr>
<td style="padding-top:32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td style="width:3px;background-color:#C9A962;border-radius:2px;"></td>
<td style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:#C9A962;letter-spacing:4px;text-transform:uppercase;">${cancelled ? "FOGLALÁS LEMONDVA" : "ÚJ FOGLALÁS ÉRKEZETT"}</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:14px;font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:700;color:#1A1A1A;line-height:1.2;">#${bookingCode}</td>
</tr>
<tr>
<td style="padding-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7A7A;line-height:1.6;">${cancelled ? "A partner lemondta az alábbi foglalást. Kérjük, töröljék a beosztásból, és értesítsék a kijelölt sofőrt." : "A következő ügyfél új foglalást küldött be, kérjük kezelje prioritásban."}</td>
</tr>
</table>
</td>
</tr>
${buildAdditionalPassengersHtml(params.additionalPassengers, false) ? `<tr>
<td style="padding-top:28px;">${buildAdditionalPassengersHtml(params.additionalPassengers, false)}</td>
</tr>` : ''}
<tr>
<td style="padding-top:28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FFFFFF;border:1px solid #E8E3DA;border-radius:8px;">
<tr>
<td style="padding:28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#C9A962;letter-spacing:2px;text-transform:uppercase;padding-bottom:20px;">ÜGYFÉL ADATAI</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" valign="top" style="padding-right:16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">Név</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#1A1A1A;padding-bottom:16px;">${travelerName}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">Cég</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#1A1A1A;">${companyName}</td>
</tr>
</table>
</td>
<td width="50%" valign="top" style="padding-left:16px;border-left:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="padding-left:16px;">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">Telefon</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#0B1A2A;padding-bottom:16px;">☏ ${travelerPhone}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">E-mail</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#0B1A2A;word-break:break-all;">✉ ${travelerEmail}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:20px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FFFFFF;border:1px solid #E8E3DA;border-radius:8px;">
<tr>
<td style="padding:28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;color:#C9A962;letter-spacing:2px;text-transform:uppercase;padding-bottom:20px;">UTAZÁS RÉSZLETEI</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" valign="top" style="padding-right:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">📅 DÁTUM</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:600;color:#1A1A1A;padding-bottom:16px;">${pickupDate}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">🕒 IDŐPONT</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;color:#C9A962;padding-bottom:18px;">${pickupTime}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">Szolgáltatás</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;">
<tr>
<td style="background-color:#FAF6EE;border:1px solid #E6D9B8;border-radius:4px;padding:6px 14px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;color:#C9A962;letter-spacing:1.5px;text-transform:uppercase;">${transferTypeUpper}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
<td width="50%" valign="top" style="padding-left:24px;border-left:1px solid #F0ECE6;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="padding-left:24px;">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">Indulás</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;color:#1A1A1A;line-height:1.5;padding-bottom:12px;">✦ ${fromAddress}</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#C9A962;padding-bottom:12px;">&nbsp;&nbsp;·</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:6px;">Érkezés</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;color:#1A1A1A;line-height:1.5;padding-bottom:18px;">${toAddress}</td>
</tr>
${flightNumber ? `<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;color:#7A7A7A;letter-spacing:1.5px;text-transform:uppercase;padding-top:12px;padding-bottom:6px;">Flight number / Járatszám</td>
</tr>
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:#0B1A2A;">✈ ${flightNumber}</td>
</tr>` : ''}
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#7A7A7A;">Utasok</td>
<td width="50%" align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;color:#C9A962;">${travelers} fő</td>
</tr>
<tr>
<td style="height:8px;"></td>
</tr>
<tr>
<td width="50%" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#7A7A7A;">Csomagok</td>
<td width="50%" align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;color:#1A1A1A;">${luggage} db</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding-top:28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#C9A962;border-radius:4px;">
<tr>
<td align="center" style="padding:0 24px;height:44px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;color:#0B1A2A;letter-spacing:2px;text-transform:uppercase;line-height:44px;">${cancelled ? "FOGLALÁS MEGTEKINTÉSE" : "FOGLALÁS MEGTEKINTÉSE ÉS HOZZÁRENDELÉSE"}</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
${cancelled ? "" : `<tr>
<td style="padding-top:24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#FAF6EE;border-left:3px solid #C9A962;border-radius:0 8px 8px 0;">
<tr>
<td style="padding:20px 24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;color:#C9A962;letter-spacing:1.5px;text-transform:uppercase;padding-bottom:14px;">✔ Diszpécseri ellenőrző lista</td>
</tr>
<tr>
<td>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td width="20" valign="top" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#C9A962;line-height:1.8;">1.</td>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A4A4A;line-height:1.8;padding-bottom:4px;">Ellenőrizzük az időpontot és útvonalat</td>
</tr>
<tr>
<td width="20" valign="top" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#C9A962;line-height:1.8;">2.</td>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A4A4A;line-height:1.8;padding-bottom:4px;">Rendeljünk hozzá megfelelő sofőrt és járművet</td>
</tr>
<tr>
<td width="20" valign="top" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#C9A962;line-height:1.8;">3.</td>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A4A4A;line-height:1.8;padding-bottom:4px;">Állítsuk be a státuszt megerősítettre</td>
</tr>
<tr>
<td width="20" valign="top" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;color:#C9A962;line-height:1.8;">4.</td>
<td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A4A4A;line-height:1.8;">Küldjünk visszaigazolást az ügyfélnek</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>`}
<tr>
<td style="padding-top:32px;padding-bottom:40px;"></td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="height:1px;background-color:#C9A962;font-size:0;line-height:0;"></td>
</tr>
<tr>
<td style="background-color:#0B1A2A;border:1px solid #0B1A2A;border-radius:0 0 12px 12px;padding:40px 48px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:24px;height:24px;border:2px solid #C9A962;border-radius:3px;">
<tr>
<td align="center" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#C9A962;">P</td>
</tr>
</table>
</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:#C9A962;letter-spacing:3px;text-transform:uppercase;padding-top:12px;">PANNON TRANSFER</td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#7A7A7A;line-height:1.6;padding-top:10px;"></td>
</tr>
<tr>
<td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#7A7A7A;line-height:1.6;padding-top:12px;">© 2026 Pannon Transfer Executive Travel. Minden jog fenntartva.</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
}


/** NI levelek fejléce: a Pannon Transfer és az NI logója egymás mellett (abszolút URL a levélkliensekhez). */
function niLogoHeader(origin?: string): string {
  const base = (origin || process.env.NEXT_PUBLIC_APP_URL || "https://pannontransferkomplexxpartnerceg.vercel.app").replace(/\/$/, "");
  return `<tr>
          <td align="center" style="padding-bottom:14px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="middle" style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:999px; padding:9px 16px;"><img src="${base}/brand/pannon-transfer-logo.png" width="116" height="24" alt="Pannon Transfer" style="display:block; border:0; height:24px; width:116px;"></td>
              <td width="12"></td>
              <td valign="middle" style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:999px; padding:7px 14px;"><img src="${base}/partners/ni/logo.png" width="33" height="28" alt="NI" style="display:block; border:0; height:28px; width:33px;"></td>
            </tr></table>
          </td>
        </tr>`;
}

export function buildNiCustomerConfirmationEmail(params: {
  bookingCode: string;
  travelerName: string;
  userEmail: string;
  travelerEmail: string;
  pickupDate: string;
  pickupTime: string;
  fromAddress: string;
  toAddress: string;
  flightNumber?: string;
  travelers: number;
  luggage: number;
  transferType: 'standard' | 'executive';
  paymentMethod: 'card' | 'bank';
  comment?: string;
  price?: number;
  trackUrl?: string;
  language?: 'hu' | 'en';
  origin?: string;
  additionalPassengers?: AdditionalPassenger[];
}): string {
  const {
    bookingCode,
    travelerName,
    userEmail,
    travelerEmail,
    pickupDate,
    pickupTime,
    fromAddress,
    toAddress,
    flightNumber,
    travelers,
    luggage,
    transferType,
    paymentMethod,
    comment,
    price,
    trackUrl,
    language,
  } = params;

  const en = language === 'en';

  const paymentMethodLabel =
    paymentMethod === 'card'
      ? (en ? 'Bank card' : 'Bankkártya')
      : (en ? 'Bank transfer' : 'Banki átutalás');
  const transferTypeLabel = transferType === 'executive' ? 'EXECUTIVE' : 'STANDARD';

  return `<!DOCTYPE html>
<html${en ? ' lang="en"' : ''}>
<head><meta charset="utf-8" /></head>
<body style="margin:0; padding:0; background:#F3F4F6; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">
${en ? `Booking confirmation. Route: ${fromAddress} - ${toAddress}, Time: ${pickupDate} ${pickupTime}.` : `Foglalás visszaigazolása. Útvonal: ${fromAddress} - ${toAddress}, Időpont: ${pickupDate} ${pickupTime}.`}
</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#F3F4F6">
  <tr>
    <td align="center" style="padding:40px 14px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
        ${niLogoHeader(params.origin)}
        <tr>
          <td style="padding-bottom:16px; text-align:center; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#94A3B8; font-weight:700;">
            ${en ? 'Pannon Transfer · NI | Emerson Portal · Booking' : 'Pannon Transfer · NI | Emerson Portál · Foglalás'}
          </td>
        </tr>
        <tr>
          <td style="background:#FFFFFF; border-radius:24px; overflow:hidden; box-shadow:0 12px 40px rgba(15,23,42,0.08);">
            <!-- HEADER SECTION -->
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td bgcolor="#0B172D" style="padding:40px 32px; background-color:#0B172D; background-image:linear-gradient(135deg, #0B172D 0%, #163669 100%);">
                  
                  <!-- Tags -->
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
                    <tr>
                      <td bgcolor="#DCFCE7" style="padding:8px 16px; border-radius:12px;">
                        <span style="font-size:16px; font-weight:900; color:#166534;">NI</span>
                        <span style="font-size:13px; font-weight:700; color:#166534; margin-left:6px;">| Emerson Booking Confirmation</span>
                      </td>
                    </tr>
                  </table>
                  
                  <div style="display:inline-block; padding:6px 12px; margin-bottom:16px; border-radius:999px; background:#22324F; border:1px solid #3A4D72; font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#FFFFFF;">
                    ${en ? 'BOOKING RECORDED · AWAITING APPROVAL' : 'FOGLALÁS RÖGZÍTVE · JÓVÁHAGYÁSRA VÁR'}
                  </div>
                  
                  <h1 style="margin:0 0 16px 0; font-size:32px; line-height:1.15; color:#FFFFFF; font-weight:800; letter-spacing:-0.3px;">
                    ${en ? 'Booking confirmation' : 'Foglalás visszaigazolása'}
                  </h1>
                  
                  <p style="margin:0 0 32px 0; font-size:16px; line-height:1.65; color:#F1F5F9;">
                    ${userEmail === travelerEmail
                      ? (en
                        ? `Dear ${travelerName}, thank you for your booking. Your travel request has been recorded by the Pannon Transfer system, and our dispatcher will finalise it shortly.`
                        : `Tisztelt ${travelerName}! Köszönjük a foglalását. Utazási igényét a Pannon Transfer rendszere rögzítette, hamarosan diszpécserünk véglegesíti azt.`)
                      : (en
                        ? `Dear Partner, thank you for recording a booking for your passenger <strong>${travelerName}</strong>. The travel request has been received by the Pannon Transfer system, and our dispatcher will finalise it shortly.`
                        : `Tisztelt Partnerünk! Köszönjük, hogy <strong>${travelerName}</strong> utasa számára foglalást rögzített. Az utazási igényt a Pannon Transfer rendszere fogadta, hamarosan diszpécserünk véglegesíti azt.`)}
                  </p>
                  
                  <!-- Info boxes -->
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td width="48%" style="padding-right:8px;">
                        <div style="background:#1C2B47; border-radius:16px; padding:16px; border:1px solid #2F4164;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#B6C2D6; margin-bottom:6px;">${en ? 'Booking code' : 'Foglalás kód'}</div>
                          <div style="font-size:20px; font-weight:800; color:#FFFFFF; letter-spacing:0.5px; word-break:break-all;">#${bookingCode}</div>
                        </div>
                      </td>
                      <td width="48%" style="padding-left:8px;">
                        <div style="background:#1C2B47; border-radius:16px; padding:16px; border:1px solid #2F4164;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#B6C2D6; margin-bottom:6px;">${en ? 'Service' : 'Szolgáltatás'}</div>
                          <div style="font-size:20px; font-weight:800; color:#4ADE80; letter-spacing:0.5px;">${transferTypeLabel}</div>
                        </div>
                      </td>
                    </tr>
                  </table>
                  
                </td>
              </tr>
              
              <!-- BODY SECTION -->
              <tr>
                <td style="padding:32px;">
                  
                  <div style="font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#64748B; margin-bottom:16px;">
                    ${en ? 'Trip details' : 'Utazás részletei'}
                  </div>
                  
                  <!-- Route box -->
                  <div style="border:1px solid #E2E8F0; border-radius:16px; padding:20px; margin-bottom:24px; background:#F8FAFC;">
                    
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                      <tr>
                        <td width="50%" valign="top" style="padding-right:16px;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Date' : 'Dátum'}</div>
                          <div style="font-size:18px; font-weight:800; color:#0F172A; margin-bottom:16px;">${pickupDate}</div>
                          
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Time' : 'Időpont'}</div>
                          <div style="font-size:26px; font-weight:800; color:#15803D; line-height:1.1;">${pickupTime}</div>
                        </td>
                        <td width="50%" valign="top" style="padding-left:16px; border-left:1px solid #E2E8F0;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Departure' : 'Indulás'}</div>
                          <div style="font-size:15px; font-weight:700; color:#0F172A; margin-bottom:12px; line-height:1.4;">${fromAddress}</div>
                          
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Arrival' : 'Érkezés'}</div>
                          <div style="font-size:15px; font-weight:700; color:#0F172A; line-height:1.4;">${toAddress}</div>
                          ${flightNumber ? `<div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-top:12px; margin-bottom:4px;">${en ? 'Flight number' : 'Flight number / Járatszám'}</div><div style="font-size:15px; font-weight:800; color:#0F172A;">✈ ${flightNumber}</div>` : ''}
                        </td>
                      </tr>
                    </table>
                    
                  </div>
                  
                  <!-- Additional info boxes -->
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
                    <tr>
                      <td width="32%" style="padding-right:6px;" valign="top">
                        <div style="height:100%; border:1px solid #E2E8F0; border-radius:12px; padding:12px; background:#FFFFFF;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Passengers' : 'Utasok'}</div>
                          <div style="font-size:14px; font-weight:700; color:#0F172A;">${en ? `${travelers} ${travelers === 1 ? 'passenger' : 'passengers'}` : `${travelers} fő`}</div>
                        </div>
                      </td>
                      <td width="32%" style="padding-right:6px; padding-left:6px;" valign="top">
                        <div style="height:100%; border:1px solid #E2E8F0; border-radius:12px; padding:12px; background:#FFFFFF;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Luggage' : 'Csomagok'}</div>
                          <div style="font-size:14px; font-weight:700; color:#0F172A;">${en ? `${luggage} ${luggage === 1 ? 'piece' : 'pieces'}` : `${luggage} db`}</div>
                        </div>
                      </td>
                      <td width="36%" style="padding-left:6px;" valign="top">
                        <div style="height:100%; border:1px solid #E2E8F0; border-radius:12px; padding:12px; background:#FFFFFF;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Payment' : 'Fizetés'}</div>
                          <div style="font-size:14px; font-weight:700; color:#0F172A;">${paymentMethodLabel}</div>
                        </div>
                      </td>
                    </tr>
                  </table>
                  
                  ${buildAdditionalPassengersHtml(params.additionalPassengers, en)}

                  ${comment ? `
                  <div style="border-left:3px solid #22C55E; background:#F0FDF4; border-radius:0 12px 12px 0; padding:16px; margin-bottom:24px;">
                    <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#166534; margin-bottom:6px;">${en ? 'Comment' : 'Megjegyzés'}</div>
                    <div style="font-size:13px; line-height:1.6; font-style:italic; color:#14532D;">
                      "${comment}"
                    </div>
                  </div>
                  ` : ''}
                  
                  <!-- Track link box -->
                  ${trackUrl ? `
                  <div style="border:1px solid #2563EB; background:#EFF6FF; border-radius:16px; padding:20px; margin-bottom:24px;">
                    <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#1E40AF; margin-bottom:8px;">
                      ${en ? 'Track and modify your booking' : 'Foglalás követése és módosítása'}
                    </div>
                    <div style="font-size:13px; line-height:1.6; color:#1E3A8A; margin-bottom:14px;">
                      ${en ? 'Using the unique link below you can follow the status of your booking in real time and, if necessary, request a modification:' : 'Az alábbi egyedi linkre kattintva valós időben nyomon követheti foglalása állapotát, és szükség esetén módosítást is kérhet:'}
                    </div>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td bgcolor="#1D4ED8" style="border-radius:10px;">
                          <a href="${trackUrl}" style="display:inline-block; padding:12px 24px; font-size:12px; font-weight:800; color:#FFFFFF; text-decoration:none; letter-spacing:1px; text-transform:uppercase; border-radius:10px;">${en ? 'Track booking →' : 'Foglalás követése →'}</a>
                        </td>
                      </tr>
                    </table>
                  </div>
                  ` : ''}

                  <!-- Support box -->
                  <div style="background:#0F172A; border-radius:16px; padding:20px; color:#F8FAFC; margin-bottom:28px;">
                    <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#4ADE80; margin-bottom:8px;">
                      ${en ? 'Next steps' : 'További teendők'}
                    </div>
                    <div style="font-size:13px; line-height:1.6;">
                      ${en ? 'We will inform you about the finalisation of the booking and the driver details in a separate email before the trip. If you have any questions, please contact your dedicated NI contact person.' : 'A foglalás véglegesítéséről és a sofőr adatairól külön emailben tájékoztatjuk az utazás előtt. Kérdés esetén forduljon az NI dedikált kapcsolattartójához.'}
                    </div>
                  </div>
                  
                  ${contactBlockHtml({ lang: en ? 'en' : 'hu', accent: '#15803D', badgeBg: '#0B172D', badgeFg: '#FFFFFF', ink: '#0F172A', muted: '#475569', label: '#64748B', line: '#E2E8F0', topBorder: true })}

                </td>
              </tr>
              
              <!-- FOOTER SECTION -->
              <tr>
                <td bgcolor="#F8FAFC" style="padding:24px 32px; border-top:1px solid #E2E8F0; text-align:center;">
                  <p style="margin:0; font-size:12px; line-height:1.6; color:#64748B;">
                    ${en ? 'This message was sent by the Pannon Transfer NI | Emerson Portal system.' : 'Ezt az üzenetet a Pannon Transfer NI | Emerson Portál rendszere küldte.'}<br>
                    ${en ? 'Kind regards, the Pannon Transfer team' : 'Üdvözlettel, Pannon Transfer csapata'}<br>
                    © ${new Date().getFullYear()} Pannon Transfer. ${en ? 'All rights reserved.' : 'Minden jog fenntartva.'}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body></html>`;
}

export function buildStatusUpdateEmail(params: {
  bookingCode: string;
  travelerName: string;
  newStatus: string;
  oldStatus: string;
  details?: string;
  trackUrl?: string;
  pickupDate?: string;
  pickupTime?: string;
  fromAddress?: string;
  toAddress?: string;
  driverName?: string;
  vehicleName?: string;
}): string {
  const {
    bookingCode,
    travelerName,
    newStatus,
    oldStatus,
    details,
    trackUrl,
    pickupDate,
    pickupTime,
    fromAddress,
    toAddress,
    driverName,
    vehicleName,
  } = params;

  const statusLabels: Record<string, { label: string; color: string; bg: string }> = {
    pending:      { label: 'Jóváhagyásra vár', color: '#D97706', bg: '#FEF3C7' },
    modified:     { label: 'Módosítva',          color: '#7C3AED', bg: '#EDE9FE' },
    confirmed:    { label: 'Visszaigazolva',      color: '#059669', bg: '#D1FAE5' },
    'in-progress':{ label: 'Úton van',            color: '#2563EB', bg: '#DBEAFE' },
    completed:    { label: 'Teljesítve',           color: '#059669', bg: '#D1FAE5' },
    cancelled:    { label: 'Lemondva',             color: '#DC2626', bg: '#FEE2E2' },
  };
  const s = statusLabels[newStatus] || { label: newStatus, color: '#4B5563', bg: '#F3F4F6' };

  return `<!DOCTYPE html>
<html lang="hu">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF8F5;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#FAF8F5;padding:40px 16px;">
<tr><td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:580px;">
<tr><td style="padding-bottom:14px;text-align:center;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#94A3B8;font-weight:700;">Pannon Transfer · Foglalás frissítés</td></tr>
<tr><td style="background:#FFFFFF;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,0.08);">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr><td bgcolor="#0B172D" style="background-color:#0B172D; background-image:linear-gradient(135deg, #0B172D 0%, #163669 100%);padding:32px;">
<p style="margin:0 0 10px;font-size:11px;font-weight:700;color:#94A3B8;letter-spacing:2px;text-transform:uppercase;">FOGLALÁS STÁTUSZVÁLTOZÁS</p>
<p style="margin:0 0 16px;font-size:26px;font-weight:800;color:#FFFFFF;">Kedves ${travelerName}!</p>
<p style="margin:0;font-size:14px;line-height:1.6;color:#CBD5E1;">Foglalása státusza megváltozott. Az alábbi részletekben tájékoztatjuk az aktuális helyzetről.</p>
</td></tr>
<tr><td style="padding:28px 32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #E2E8F0;border-radius:12px;margin-bottom:20px;">
<tr><td style="padding:16px 20px;">
<p style="margin:0 0 6px;font-size:10px;font-weight:700;color:#64748B;letter-spacing:1.5px;text-transform:uppercase;">Foglalás kód</p>
<p style="margin:0;font-size:17px;font-weight:700;color:#0F172A;">#${bookingCode}</p>
</td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:20px;">
<tr>
<td width="48%" style="padding-right:8px;">
<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:14px;">
<p style="margin:0 0 4px;font-size:10px;font-weight:700;color:#94A3B8;letter-spacing:1px;text-transform:uppercase;">Előző állapot</p>
<p style="margin:0;font-size:13px;font-weight:600;color:#64748B;">${statusLabels[oldStatus]?.label || oldStatus}</p>
</div>
</td>
<td width="52%" style="padding-left:8px;">
<div style="background:${s.bg};border:1px solid ${s.color}30;border-radius:10px;padding:14px;">
<p style="margin:0 0 4px;font-size:10px;font-weight:700;color:${s.color};letter-spacing:1px;text-transform:uppercase;">Új állapot</p>
<p style="margin:0;font-size:13px;font-weight:700;color:${s.color};">${s.label}</p>
</div>
</td>
</tr>
</table>
${pickupDate ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;margin-bottom:20px;">
<tr><td style="padding:18px 20px;">
<p style="margin:0 0 12px;font-size:10px;font-weight:700;color:#64748B;letter-spacing:1.5px;text-transform:uppercase;">Utazás részletei</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr><td width="50%" valign="top" style="padding-right:12px;">
<p style="margin:0 0 3px;font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:1px;">Dátum</p>
<p style="margin:0 0 12px;font-size:14px;font-weight:700;color:#0F172A;">${pickupDate}</p>
<p style="margin:0 0 3px;font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:1px;">Időpont</p>
<p style="margin:0;font-size:16px;font-weight:800;color:#C9A962;">${pickupTime || ''}</p>
</td>
<td width="50%" valign="top" style="padding-left:12px;border-left:1px solid #E2E8F0;">
<p style="margin:0 0 3px;font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:1px;">Indulás</p>
<p style="margin:0 0 10px;font-size:13px;font-weight:600;color:#0F172A;line-height:1.4;">${fromAddress || ''}</p>
<p style="margin:0 0 3px;font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:1px;">Érkezés</p>
<p style="margin:0;font-size:13px;font-weight:600;color:#0F172A;line-height:1.4;">${toAddress || ''}</p>
</td>
</tr>
</table>
${driverName ? `<div style="margin-top:14px;padding-top:14px;border-top:1px solid #E2E8F0;"><p style="margin:0 0 3px;font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:1px;">Hozzárendelt sofőr</p><p style="margin:0;font-size:13px;font-weight:700;color:#0F172A;">${driverName}${vehicleName ? ` – ${vehicleName}` : ''}</p></div>` : ''}
</td></tr></table>` : ''}
${details ? `<div style="border-left:3px solid #C9A962;background:#FEFCE8;border-radius:0 10px 10px 0;padding:14px 18px;margin-bottom:20px;"><p style="margin:0 0 5px;font-size:10px;font-weight:700;color:#A16207;letter-spacing:1px;text-transform:uppercase;">Megjegyzés a diszpécsertől</p><p style="margin:0;font-size:13px;line-height:1.6;color:#713F12;">${details}</p></div>` : ''}
${trackUrl ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#EFF6FF;border:1px solid #93C5FD;border-radius:12px;margin-bottom:20px;">
<tr><td style="padding:18px 20px;">
<p style="margin:0 0 6px;font-size:10px;font-weight:700;color:#1D4ED8;letter-spacing:1.5px;text-transform:uppercase;">Foglalás követése és módosítása</p>
<p style="margin:0 0 14px;font-size:13px;color:#1E3A8A;line-height:1.5;">Az egyedi linkjére kattintva bármikor megtekintheti foglalása aktuális állapotát és szükség esetén módosítást kérhet:</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#1D4ED8" style="border-radius:8px;"><a href="${trackUrl}" style="display:inline-block;padding:11px 22px;font-size:12px;font-weight:800;color:#FFFFFF;text-decoration:none;letter-spacing:1.5px;text-transform:uppercase;border-radius:8px;">Foglalás követése →</a></td></tr></table>
</td></tr></table>` : ''}
</td></tr>
<tr><td bgcolor="#F8FAFC" style="padding:20px 32px;border-top:1px solid #E2E8F0;text-align:center;">
<p style="margin:0;font-size:11px;line-height:1.6;color:#94A3B8;">Ezt az üzenetet a Pannon Transfer automatikus rendszere küldte.<br>© ${new Date().getFullYear()} Pannon Transfer. Minden jog fenntartva.</p>
</td></tr>
</table>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

export function buildNiCancellationEmail(params: {
  bookingCode: string;
  travelerName: string;
  forTraveler: boolean;
  pickupDate: string;
  pickupTime: string;
  fromAddress: string;
  toAddress: string;
  flightNumber?: string;
  travelers: number;
  luggage: number;
  transferType: 'standard' | 'executive';
  cancelledBy?: string;
  language?: 'hu' | 'en';
  origin?: string;
  additionalPassengers?: AdditionalPassenger[];
}): string {
  const {
    bookingCode,
    travelerName,
    forTraveler,
    pickupDate,
    pickupTime,
    fromAddress,
    toAddress,
    flightNumber,
    travelers,
    luggage,
    transferType,
    cancelledBy,
    language,
  } = params;

  const en = language === 'en';
  const transferTypeLabel = transferType === 'executive' ? 'EXECUTIVE' : 'STANDARD';

  const intro = forTraveler
    ? (en
      ? `Dear ${travelerName}, we confirm that your booking below has been <strong>cancelled</strong>. No transfer will take place for this booking.`
      : `Tisztelt ${travelerName}! Ezúton visszaigazoljuk, hogy az alábbi foglalását <strong>lemondták</strong>. Erre a foglalásra transzfer nem fog történni.`)
    : (en
      ? `Dear Partner, the booking of your passenger <strong>${travelerName}</strong> has been <strong>cancelled</strong>. No transfer will take place for this booking.`
      : `Tisztelt Partnerünk! <strong>${travelerName}</strong> utasa foglalását <strong>lemondták</strong>. Erre a foglalásra transzfer nem fog történni.`);

  return `<!DOCTYPE html>
<html${en ? ' lang="en"' : ''}>
<head><meta charset="utf-8" /></head>
<body style="margin:0; padding:0; background:#F3F4F6; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">
${en ? `Booking cancelled. Route: ${fromAddress} - ${toAddress}, Time: ${pickupDate} ${pickupTime}.` : `Foglalás lemondva. Útvonal: ${fromAddress} - ${toAddress}, Időpont: ${pickupDate} ${pickupTime}.`}
</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#F3F4F6">
  <tr>
    <td align="center" style="padding:40px 14px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
        ${niLogoHeader(params.origin)}
        <tr>
          <td style="padding-bottom:16px; text-align:center; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#94A3B8; font-weight:700;">
            ${en ? 'Pannon Transfer · NI | Emerson Portal · Cancellation' : 'Pannon Transfer · NI | Emerson Portál · Lemondás'}
          </td>
        </tr>
        <tr>
          <td style="background:#FFFFFF; border-radius:24px; overflow:hidden; box-shadow:0 12px 40px rgba(15,23,42,0.08);">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td bgcolor="#0B172D" style="padding:40px 32px; background-color:#0B172D; background-image:linear-gradient(135deg, #0B172D 0%, #163669 100%);">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
                    <tr>
                      <td bgcolor="#FEE2E2" style="padding:8px 16px; border-radius:12px;">
                        <span style="font-size:16px; font-weight:900; color:#991B1B;">NI</span>
                        <span style="font-size:13px; font-weight:700; color:#991B1B; margin-left:6px;">| Emerson Booking Cancellation</span>
                      </td>
                    </tr>
                  </table>

                  <div style="display:inline-block; padding:6px 12px; margin-bottom:16px; border-radius:999px; background:rgba(248,113,113,0.15); border:1px solid rgba(248,113,113,0.4); font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#FCA5A5;">
                    ${en ? 'BOOKING CANCELLED' : 'FOGLALÁS LEMONDVA'}
                  </div>

                  <h1 style="margin:0 0 16px 0; font-size:28px; line-height:1.2; color:#FFFFFF; font-weight:800;">
                    ${en ? 'Booking cancelled' : 'Foglalás lemondva'}
                  </h1>

                  <p style="margin:0 0 32px 0; font-size:15px; line-height:1.6; color:#CBD5E1;">
                    ${intro}
                  </p>

                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td width="48%" style="padding-right:8px;">
                        <div style="background:#1C2B47; border-radius:16px; padding:16px; border:1px solid #2F4164;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#94A3B8; margin-bottom:6px;">${en ? 'Booking code' : 'Foglalás kód'}</div>
                          <div style="font-size:14px; font-weight:600; color:#FCA5A5; word-break:break-all; text-decoration:line-through;">#${bookingCode}</div>
                        </div>
                      </td>
                      <td width="48%" style="padding-left:8px;">
                        <div style="background:#1C2B47; border-radius:16px; padding:16px; border:1px solid #2F4164;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#94A3B8; margin-bottom:6px;">${en ? 'Service' : 'Szolgáltatás'}</div>
                          <div style="font-size:14px; font-weight:600; color:#FFFFFF;">${transferTypeLabel}</div>
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:32px;">
                  <div style="font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#64748B; margin-bottom:16px;">
                    ${en ? 'Cancelled trip' : 'Lemondott utazás'}
                  </div>

                  <div style="border:1px solid #FECACA; border-radius:16px; padding:20px; margin-bottom:24px; background:#FEF2F2;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                      <tr>
                        <td width="50%" valign="top" style="padding-right:16px;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#94A3B8; margin-bottom:4px;">${en ? 'Date' : 'Dátum'}</div>
                          <div style="font-size:15px; font-weight:700; color:#0F172A; margin-bottom:16px;">${pickupDate}</div>
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#94A3B8; margin-bottom:4px;">${en ? 'Time' : 'Időpont'}</div>
                          <div style="font-size:18px; font-weight:800; color:#DC2626;">${pickupTime}</div>
                        </td>
                        <td width="50%" valign="top" style="padding-left:16px; border-left:1px solid #FECACA;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#94A3B8; margin-bottom:4px;">${en ? 'Departure' : 'Indulás'}</div>
                          <div style="font-size:14px; font-weight:600; color:#0F172A; margin-bottom:12px; line-height:1.4;">${fromAddress}</div>
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#94A3B8; margin-bottom:4px;">${en ? 'Arrival' : 'Érkezés'}</div>
                          <div style="font-size:14px; font-weight:600; color:#0F172A; line-height:1.4;">${toAddress}</div>
                          ${flightNumber ? `<div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-top:12px; margin-bottom:4px;">${en ? 'Flight number' : 'Járatszám'}</div><div style="font-size:15px; font-weight:800; color:#0F172A;">✈ ${flightNumber}</div>` : ''}
                        </td>
                      </tr>
                    </table>
                  </div>

                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
                    <tr>
                      <td width="50%" style="padding-right:6px;" valign="top">
                        <div style="border:1px solid #E2E8F0; border-radius:12px; padding:12px; background:#FFFFFF;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Passengers' : 'Utasok'}</div>
                          <div style="font-size:14px; font-weight:700; color:#0F172A;">${en ? `${travelers} ${travelers === 1 ? 'passenger' : 'passengers'}` : `${travelers} fő`}</div>
                        </div>
                      </td>
                      <td width="50%" style="padding-left:6px;" valign="top">
                        <div style="border:1px solid #E2E8F0; border-radius:12px; padding:12px; background:#FFFFFF;">
                          <div style="font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#64748B; margin-bottom:4px;">${en ? 'Luggage' : 'Csomagok'}</div>
                          <div style="font-size:14px; font-weight:700; color:#0F172A;">${en ? `${luggage} ${luggage === 1 ? 'piece' : 'pieces'}` : `${luggage} db`}</div>
                        </div>
                      </td>
                    </tr>
                  </table>

                  ${buildAdditionalPassengersHtml(params.additionalPassengers, en)}

                  ${cancelledBy ? `
                  <div style="border-left:3px solid #DC2626; background:#FEF2F2; border-radius:0 12px 12px 0; padding:16px; margin-bottom:24px;">
                    <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#991B1B; margin-bottom:6px;">${en ? 'Cancelled by' : 'Lemondta'}</div>
                    <div style="font-size:13px; line-height:1.6; color:#7F1D1D;">${cancelledBy}</div>
                  </div>
                  ` : ''}

                  <div style="background:#0F172A; border-radius:16px; padding:20px; color:#F8FAFC;">
                    <div style="font-size:10px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#FCA5A5; margin-bottom:8px;">
                      ${en ? 'Not you?' : 'Nem Ön mondta le?'}
                    </div>
                    <div style="font-size:13px; line-height:1.6;">
                      ${en ? 'If this cancellation was made by mistake, please create a new booking in the NI | Emerson portal or contact your dedicated NI contact person.' : 'Ha a lemondás tévedésből történt, kérjük, rögzítsen új foglalást az NI | Emerson portálon, vagy forduljon az NI dedikált kapcsolattartójához.'}
                    </div>
                  </div>
                </td>
              </tr>

              <tr>
                <td bgcolor="#F8FAFC" style="padding:24px 32px; border-top:1px solid #E2E8F0; text-align:center;">
                  <p style="margin:0; font-size:11px; line-height:1.6; color:#94A3B8;">
                    ${en ? 'This message was sent by the Pannon Transfer NI | Emerson Portal system.' : 'Ezt az üzenetet a Pannon Transfer NI | Emerson Portál rendszere küldte.'}<br>
                    ${en ? 'Kind regards, the Pannon Transfer team' : 'Üdvözlettel, Pannon Transfer csapata'}<br>
                    © ${new Date().getFullYear()} Pannon Transfer. ${en ? 'All rights reserved.' : 'Minden jog fenntartva.'}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body></html>`;
}
