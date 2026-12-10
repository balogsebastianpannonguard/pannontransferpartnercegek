import { NextResponse } from "next/server";
import { clearKeterSessionCookie } from "@/lib/keter-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await clearKeterSessionCookie();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
