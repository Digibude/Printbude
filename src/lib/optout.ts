import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
import { normEmail } from "./customer";

// Abmelde-Link ohne Login und ohne Ablaufdatum (muss laut UWG dauerhaft funktionieren)
const sig = (email: string) =>
  createHmac("sha256", process.env.SESSION_SECRET || "dev-secret").update("optout:" + email).digest("base64url").slice(0, 32);

export function unsubscribeParams(email: string) {
  const e = normEmail(email);
  return `e=${Buffer.from(e).toString("base64url")}&s=${sig(e)}`;
}

export function verifyUnsubscribe(e: string | null, s: string | null) {
  if (!e || !s) return null;
  let email: string;
  try { email = normEmail(Buffer.from(e, "base64url").toString("utf8")); } catch { return null; }
  const a = Buffer.from(sig(email)), b = Buffer.from(s);
  return a.length === b.length && timingSafeEqual(a, b) ? email : null;
}

export async function isOptedOut(email: string) {
  return !!(await db.emailOptOut.findUnique({ where: { email: normEmail(email) } }));
}

export async function setOptOut(email: string, off: boolean) {
  const e = normEmail(email);
  if (off) await db.emailOptOut.upsert({ where: { email: e }, create: { email: e }, update: {} });
  else await db.emailOptOut.deleteMany({ where: { email: e } });
}
