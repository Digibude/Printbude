import { NextResponse } from "next/server";
import { setOptOut, verifyUnsubscribe } from "@/lib/optout";

// One-Click-Abmeldung (RFC 8058): Mailprogramme senden POST ohne Nutzerinteraktion
export async function POST(req: Request) {
  const u = new URL(req.url);
  const email = verifyUnsubscribe(u.searchParams.get("e"), u.searchParams.get("s"));
  if (!email) return NextResponse.json({ ok: false }, { status: 400 });
  await setOptOut(email, true);
  return NextResponse.json({ ok: true });
}
