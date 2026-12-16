import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { getProduct, products } from "@/catalog/products";
import { euro, itemNet, validateConfig } from "@/catalog/pricing";
import type { ProductConfig } from "@/catalog/types";
import { isOptedOut, unsubscribeParams } from "./optout";
import { sendBrevo } from "./brevo";
import { reminderHtml, reminderSubject, reminderText, type ReminderLine } from "./reminderMail";

const DAY = 86_400_000;
/** Erinnerungen, die länger als das überfällig sind, werden nicht mehr gesendet (z. B. beim ersten Start mit Altbestand) */
export const MAX_OVERDUE_DAYS = 45;
/** Mindestabstand zwischen zwei Erinnerungen an dieselbe Adresse */
export const MIN_GAP_DAYS = 21;
/** Wie lange der Nachbestell-Link aus der Mail gültig ist */
export const LINK_VALID_DAYS = 30;

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

type Candidate = { itemId: string; email: string; firstName: string; slug: string; name: string; config: string; configLabel: string; quantity: number; dataReady: boolean; due: Date };

export type RunResult = { checked: number; sent: number; mails: number; skipped: Record<string, number>; deferred: number; errors: string[]; preview: { email: string; items: string[] }[] };

/** Täglicher Lauf. Idempotent: jede Position wird genau einmal erinnert oder übersprungen. */
export async function runReminders({ dryRun = false, now = new Date() } = {}): Promise<RunResult> {
  const slugs = products.filter((p) => p.reorderAfterDays).map((p) => p.slug);
  const items = await db.orderItem.findMany({
    where: { productSlug: { in: slugs }, reminder: null, order: { status: { in: ["VERSANDT", "ABGESCHLOSSEN"] }, shippedAt: { not: null } } },
    include: { order: true, files: { select: { id: true } } },
  });

  const result: RunResult = { checked: items.length, sent: 0, mails: 0, skipped: {}, deferred: 0, errors: [], preview: [] };
  const skip = async (itemId: string, email: string, reason: string) => {
    result.skipped[reason] = (result.skipped[reason] ?? 0) + 1;
    if (!dryRun) await db.reminder.create({ data: { orderItemId: itemId, email, status: "UEBERSPRUNGEN", reason } });
  };

  const due: Candidate[] = [];
  for (const it of items) {
    const p = getProduct(it.productSlug)!;
    const dueAt = new Date(it.order.shippedAt!.getTime() + p.reorderAfterDays! * DAY);
    if (dueAt > now) continue; // noch nicht fällig, kein Eintrag
    const email = it.order.email;
    if (now.getTime() - dueAt.getTime() > MAX_OVERDUE_DAYS * DAY) { await skip(it.id, email, "zu lange überfällig"); continue; }
    if (await isOptedOut(email)) { await skip(it.id, email, "abgemeldet"); continue; }
    const newer = await db.orderItem.count({
      where: { productSlug: it.productSlug, order: { email, createdAt: { gt: it.order.createdAt }, status: { not: "STORNIERT" } } },
    });
    if (newer > 0) { await skip(it.id, email, "bereits nachbestellt"); continue; }
    try { validateConfig(p, JSON.parse(it.config) as ProductConfig); } catch { await skip(it.id, email, "Produkt geändert"); continue; }
    due.push({
      itemId: it.id, email, firstName: it.order.firstName, slug: it.productSlug, name: it.productName, config: it.config,
      configLabel: it.configLabel, quantity: it.quantity, due: dueAt,
      dataReady: it.files.length > 0 && it.dataStatus === "GEPRUEFT",
    });
  }

  // Pro Adresse bündeln: eine Mail statt mehrerer
  const byEmail = new Map<string, Candidate[]>();
  for (const c of due) byEmail.set(c.email, [...(byEmail.get(c.email) ?? []), c]);

  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  for (const [email, list] of byEmail) {
    const recent = await db.reminder.count({ where: { email, status: "GESENDET", sentAt: { gt: new Date(now.getTime() - MIN_GAP_DAYS * DAY) } } });
    if (recent > 0) { result.deferred += list.length; continue; } // nächster Lauf
    // Gleiches Produkt mehrfach fällig? Nur die neueste Position erinnern
    const latest = new Map<string, Candidate>();
    for (const c of list.sort((a, b) => a.due.getTime() - b.due.getTime())) latest.set(c.slug, c);
    const send = [...latest.values()];
    for (const c of list) if (!send.includes(c)) await skip(c.itemId, email, "doppelt (neuere Position)");

    result.preview.push({ email, items: send.map((c) => c.name) });
    if (dryRun) { result.sent += send.length; result.mails++; continue; }

    const tokens = send.map(() => randomBytes(24).toString("base64url"));
    const lines: ReminderLine[] = send.map((c, i) => {
      const p = getProduct(c.slug)!;
      const cfg = validateConfig(p, JSON.parse(c.config) as ProductConfig);
      if (c.dataReady) cfg.designService = false;
      return { name: c.name, quantity: c.quantity, config: c.configLabel, priceNow: itemNet(p, cfg), dataReady: c.dataReady, url: `${site}/nachbestellen/${tokens[i]}` };
    });
    const unsub = `${site}/abmelden?${unsubscribeParams(email)}`;
    const firstName = send[0].firstName;
    const res = await sendBrevo({
      to: { email, name: firstName },
      subject: reminderSubject(lines),
      html: reminderHtml(firstName, lines, unsub),
      text: reminderText(firstName, lines, unsub),
      // Variablen exakt wie im Brevo-Template abgestimmt (brevo/beispiel-payload.json)
      params: {
        FIRSTNAME: firstName,
        UNSUBSCRIBE_URL: unsub,
        ITEMS: lines.map((l) => ({
          name: l.name,
          quantityLabel: l.quantity > 1 ? `${l.quantity.toLocaleString("de-DE")} × ` : "",
          config: l.config,
          price: euro(l.priceNow),
          url: l.url,
          dataReady: l.dataReady,
        })),
      },
      tags: ["nachbestell-erinnerung"],
      // One-Click-Abmeldung (RFC 8058), Pflicht für Gmail/Yahoo
      headers: { "List-Unsubscribe": `<${site}/api/abmelden?${unsubscribeParams(email)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
    if (!res.ok) { result.errors.push(`${email}: ${res.error}`); continue; } // kein Eintrag, nächster Lauf versucht es erneut
    for (const [i, c] of send.entries()) {
      await db.reminder.create({ data: { orderItemId: c.itemId, email, status: "GESENDET", tokenHash: hashToken(tokens[i]), sentAt: now } });
    }
    result.sent += send.length;
    result.mails++;
  }
  return result;
}

/** Vorschau für den Admin: was wird in den nächsten Tagen fällig */
export async function upcomingReminders(days = 30, now = new Date()) {
  const slugs = products.filter((p) => p.reorderAfterDays).map((p) => p.slug);
  const items = await db.orderItem.findMany({
    where: { productSlug: { in: slugs }, reminder: null, order: { status: { in: ["VERSANDT", "ABGESCHLOSSEN"] }, shippedAt: { not: null } } },
    include: { order: true },
  });
  return items
    .map((it) => ({ it, due: new Date(it.order.shippedAt!.getTime() + getProduct(it.productSlug)!.reorderAfterDays! * DAY) }))
    .filter((x) => x.due.getTime() <= now.getTime() + days * DAY)
    .sort((a, b) => a.due.getTime() - b.due.getTime());
}
