import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "pb_admin";

function sign(value: string) {
  const secret = process.env.SESSION_SECRET || "dev-secret";
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function adminConfigured() {
  const expected = process.env.ADMIN_PASSWORD || "";
  return !!expected && !(expected === "bitte-aendern" && process.env.NODE_ENV === "production");
}

export function checkPassword(pw: string) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!adminConfigured()) return false;
  const a = Buffer.from(pw);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function createSession() {
  const exp = String(Date.now() + 1000 * 60 * 60 * 12);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || sig !== sign(exp)) return false;
  return Number(exp) > Date.now();
}
