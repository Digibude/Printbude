import { NextResponse } from "next/server";
import { redeemLoginToken } from "@/lib/customer";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  const next = url.searchParams.get("next") || "/konto";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/konto";
  const customer = await redeemLoginToken(token);
  const base = process.env.NEXT_PUBLIC_SITE_URL || url.origin;
  return NextResponse.redirect(new URL(customer ? safeNext : "/konto/anmelden?abgelaufen=1", base));
}
