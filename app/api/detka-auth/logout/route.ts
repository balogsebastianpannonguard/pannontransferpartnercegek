import { NextResponse } from "next/server";
import { clearDetkaSessionCookie } from "@/lib/detka-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await clearDetkaSessionCookie();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
