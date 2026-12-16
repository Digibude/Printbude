import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import { db } from "./db";
import { sendMail } from "./mail";

const COOKIE = "pb_kunde";
const SESSION_DAYS = 30;
const LINK_MINUTES = 30;

export const normEmail = (e: string) => e.trim().toLowerCase();
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const sign = (v: string) => createHmac("sha256", process.env.SESSION_SECRET || "dev-secret").update("kunde:" + v).digest("hex");

/** Magic Link anfordern. Antwortet bewusst immer gleich (verrät nicht, ob es ein Konto gibt). */
export async function requestLoginLink(rawEmail: string, next = "/konto") {
  const email = normEmail(rawEmail);
  // Schutz vor Mail-Bombing: max. 3 Links pro 15 Minuten
  const recent = await db.loginToken.count({ where: { email, createdAt: { gt: new Date(Date.now() - 15 * 60_000) } } });
  if (recent >= 3) return;
  const token = randomBytes(32).toString("base64url");
  await db.loginToken.create({ data: { email, tokenHash: hash(token), expiresAt: new Date(Date.now() + LINK_MINUTES * 60_000) } });
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/konto";
  const link = `${site}/konto/anmelden/bestaetigen?token=${token}&next=${encodeURIComponent(safeNext)}`;
  await sendMail(email, "Dein Anmeldelink für Printbude",
    `Hallo,\n\nmit diesem Link meldest Du Dich bei Printbude an (gültig für ${LINK_MINUTES} Minuten, nur einmal nutzbar):\n\n${link}\n\nDu hast keinen Link angefordert? Dann ignorier diese Mail einfach.\n\nDein Printbude-Team`);
}

/** Link einlösen: legt bei Bedarf das Konto an und setzt die Session. */
export async function redeemLoginToken(token: string) {
  const t = await db.loginToken.findUnique({ where: { tokenHash: hash(token) } });
  if (!t || t.usedAt || t.expiresAt < new Date()) return null;
  // Atomar als benutzt markieren (verhindert doppeltes Einlösen)
  const res = await db.loginToken.updateMany({ where: { id: t.id, usedAt: null }, data: { usedAt: new Date() } });
  if (res.count !== 1) return null;

  return startSession(t.email);
}

/** Konto anlegen (falls neu) und Session-Cookie setzen. Nur aus Server Actions / Route Handlern aufrufen. */
export async function startSession(rawEmail: string) {
  const email = normEmail(rawEmail);
  let customer = await db.customer.findUnique({ where: { email } });
  if (!customer) {
    // Stammdaten aus der letzten Bestellung übernehmen
    const last = await db.order.findFirst({ where: { email }, orderBy: { createdAt: "desc" } });
    customer = await db.customer.create({
      data: {
        email,
        ...(last && { firstName: last.firstName, lastName: last.lastName, company: last.company, vatId: last.vatId, street: last.street, zip: last.zip, city: last.city, phone: last.phone }),
      },
    });
  }
  await db.customer.update({ where: { id: customer.id }, data: { lastLogin: new Date() } });
  const exp = String(Date.now() + SESSION_DAYS * 86_400_000);
  const payload = `${customer.id}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400,
  });
  return customer;
}

export async function currentCustomer() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [id, exp, sig] = v.split(".");
  if (!id || !exp || !sig) return null;
  const expected = Buffer.from(sign(`${id}.${exp}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (Number(exp) < Date.now()) return null;
  return db.customer.findUnique({ where: { id } });
}

export async function logoutCustomer() {
  (await cookies()).delete(COOKIE);
}
