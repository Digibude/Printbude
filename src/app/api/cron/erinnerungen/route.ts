import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { runReminders } from "@/lib/reminders";

export const dynamic = "force-dynamic";

// Täglich aufrufen, z. B. Vercel Cron oder Server-Crontab:
// curl -H "Authorization: Bearer $CRON_SECRET" https://print-bude.de/api/cron/erinnerungen
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET || "";
  const given = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const ok = secret.length >= 16 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const dryRun = new URL(req.url).searchParams.get("dryRun") === "1";
  const result = await runReminders({ dryRun });
  console.log("[erinnerungen]", JSON.stringify({ ...result, preview: undefined }));
  return NextResponse.json(result);
}
export const GET = handle;
export const POST = handle;
