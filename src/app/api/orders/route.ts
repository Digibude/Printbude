import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { getProduct } from "@/catalog/products";
import { ConfigError, configLabel, euro, itemNet, totals, validateConfig } from "@/catalog/pricing";
import { logEvent, nextOrderNumber, PAYMENT_LABEL } from "@/lib/orders";
import { createMolliePayment, mollieEnabled } from "@/lib/payment";
import { sendMail } from "@/lib/mail";
import { currentCustomer, normEmail } from "@/lib/customer";
import { copyStoredFile } from "@/lib/storage";

const s = (max = 120) => z.string().trim().max(max);
const Body = z.object({
  b2b: z.boolean(),
  altShip: z.boolean(),
  paymentMethod: z.enum(["VORKASSE", "RECHNUNG", "MOLLIE"]),
  company: s().optional(),
  vatId: s(30).optional(),
  firstName: s().min(1),
  lastName: s().min(1),
  street: s().min(3),
  zip: z.string().regex(/^\d{5}$/),
  city: s().min(2),
  email: z.string().email().max(200),
  phone: s(40).optional(),
  shipCompany: s().optional(),
  shipFirstName: s().optional(),
  shipLastName: s().optional(),
  shipStreet: s().optional(),
  shipZip: z.string().optional(),
  shipCity: s().optional(),
  note: s(2000).optional(),
  items: z.array(z.object({ slug: z.string(), config: z.any(), reuseItemId: z.string().max(40).optional() })).min(1).max(50),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) { console.warn("[orders] invalid", parsed.error.issues.map((i) => i.path.join(".")).join(", ")); return NextResponse.json({ error: "Bitte prüfe Deine Angaben." }, { status: 400 }); }
  const b = parsed.data;
  const customer = await currentCustomer();
  // Eingeloggt: Bestellung läuft immer auf die Konto-E-Mail (sonst wäre sie im Konto unsichtbar)
  const email = customer ? customer.email : normEmail(b.email);

  if (b.paymentMethod === "RECHNUNG" && (!b.b2b || !b.company)) {
    return NextResponse.json({ error: "Kauf auf Rechnung ist nur für Firmenkunden möglich." }, { status: 400 });
  }
  if (b.paymentMethod === "MOLLIE" && !mollieEnabled()) {
    return NextResponse.json({ error: "Online-Zahlung ist gerade nicht verfügbar. Bitte wähle Vorkasse." }, { status: 400 });
  }

  // Preise IMMER serverseitig neu berechnen
  let lines;
  try {
    lines = b.items.map((i) => {
      const product = getProduct(i.slug);
      if (!product) throw new ConfigError("Unbekanntes Produkt");
      const cfg = validateConfig(product, i.config);
      return { product, cfg, net: itemNet(product, cfg), bulky: !!product.bulky, reuseItemId: i.reuseItemId };
    });
  } catch (e) {
    const msg = e instanceof ConfigError ? e.message : "Ungültiger Warenkorb";
    return NextResponse.json({ error: `${msg}. Bitte Warenkorb prüfen.` }, { status: 400 });
  }
  // Nachbestellung: Druckdaten nur übernehmen, wenn
  // 1) Kunde eingeloggt, 2) Ursprungsauftrag gehört ihm, 3) gleiches Produkt mit identischen Optionen
  const reuse = new Map<number, { sourceId: string; orderId: string; checked: boolean; files: { originalName: string; storedName: string; size: number; mime: string }[] }>();
  if (customer) {
    for (const [idx, l] of lines.entries()) {
      if (!l.reuseItemId || l.product.fixedPrice != null) continue;
      const src = await db.orderItem.findUnique({ where: { id: l.reuseItemId }, include: { order: true, files: true } });
      if (!src || src.order.email !== customer.email || src.productSlug !== l.product.slug || src.files.length === 0) continue;
      const srcOpts = (JSON.parse(src.config) as { options: Record<string, string> }).options;
      if (JSON.stringify(srcOpts) !== JSON.stringify(l.cfg.options)) continue;
      l.cfg.designService = false;
      l.net = itemNet(l.product, l.cfg);
      reuse.set(idx, { sourceId: src.id, orderId: src.orderId, checked: src.dataStatus === "GEPRUEFT", files: src.files });
    }
  }
  const t = totals(lines);
  const number = await nextOrderNumber();
  const token = randomBytes(24).toString("base64url");
  const dataStatusOf = (l: (typeof lines)[number], idx: number) => {
    if (l.cfg.designService || l.product.fixedPrice != null) return "GEPRUEFT";
    const r = reuse.get(idx);
    return r ? (r.checked ? "GEPRUEFT" : "HOCHGELADEN") : "AUSSTEHEND";
  };
  const statuses = lines.map(dataStatusOf);
  const needsData = statuses.includes("AUSSTEHEND");
  const hasDesign = lines.some((l) => l.cfg.designService || l.product.fixedPrice != null);
  const initialStatus = needsData ? "WARTET_AUF_DATEN" : hasDesign ? "IN_GESTALTUNG" : statuses.includes("HOCHGELADEN") ? "DATENCHECK" : "EINGEGANGEN";

  const order = await db.order.create({
    data: {
      number,
      uploadToken: token,
      status: initialStatus,
      paymentMethod: b.paymentMethod,
      email,
      phone: b.phone || null,
      company: b.b2b ? b.company || null : null,
      vatId: b.b2b ? b.vatId || null : null,
      firstName: b.firstName,
      lastName: b.lastName,
      street: b.street,
      zip: b.zip,
      city: b.city,
      ...(b.altShip
        ? { shipCompany: b.shipCompany || null, shipFirstName: b.shipFirstName, shipLastName: b.shipLastName, shipStreet: b.shipStreet, shipZip: b.shipZip, shipCity: b.shipCity }
        : {}),
      note: b.note || null,
      netTotal: t.net,
      shippingNet: t.shipping,
      vatTotal: t.vat,
      grossTotal: t.gross,
      items: {
        create: lines.map((l, idx) => ({
          productSlug: l.product.slug,
          productName: l.product.name,
          config: JSON.stringify(l.cfg),
          configLabel: configLabel(l.product, l.cfg),
          quantity: l.cfg.quantity,
          netPrice: l.net,
          designService: l.cfg.designService || l.product.fixedPrice != null,
          dataStatus: statuses[idx],
          reusedFromId: reuse.get(idx)?.sourceId ?? null,
        })),
      },
    },
  });
  await logEvent(order.id, "CREATED", `Bestellung eingegangen (${PAYMENT_LABEL[b.paymentMethod]})${customer ? " · Kundenkonto" : ""}`);

  // Dateien physisch in den neuen Auftrag kopieren (alter Auftrag bleibt unverändert)
  if (reuse.size) {
    const created = await db.orderItem.findMany({ where: { orderId: order.id } });
    for (const it of created) {
      if (!it.reusedFromId) continue;
      const r = [...reuse.values()].find((x) => x.sourceId === it.reusedFromId)!;
      for (const f of r.files) {
        const stored = await copyStoredFile(r.orderId, f.storedName, order.id);
        await db.uploadFile.create({ data: { itemId: it.id, originalName: f.originalName, storedName: stored, size: f.size, mime: f.mime } });
      }
      await logEvent(order.id, "REORDER", `${it.productName}: Druckdaten aus Position ${it.reusedFromId} übernommen${r.checked ? " (bereits geprüft)" : ""}`);
    }
  }
  // Wirkung messen: Wurde dasselbe Produkt innerhalb von 30 Tagen nach einer Erinnerung bestellt?
  await db.reminder.updateMany({
    where: {
      email, status: "GESENDET", reorderedAt: null,
      sentAt: { gt: new Date(Date.now() - 30 * 86_400_000) },
      orderItem: { productSlug: { in: lines.map((l) => l.product.slug) } },
    },
    data: { reorderedAt: new Date() },
  });

  // Adresse ins Konto übernehmen, falls dort noch leer
  if (customer && !customer.street) {
    await db.customer.update({ where: { id: customer.id }, data: { firstName: b.firstName, lastName: b.lastName, company: b.b2b ? b.company || null : null, vatId: b.b2b ? b.vatId || null : null, street: b.street, zip: b.zip, city: b.city, phone: b.phone || null } });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const link = `${site}/auftrag/${token}`;
  const summary = lines.map((l) => `• ${l.product.fixedPrice != null ? "" : l.cfg.quantity + " × "}${l.product.name}: ${euro(l.net)} netto\n  ${configLabel(l.product, l.cfg)}`).join("\n");

  await sendMail(
    email,
    `Deine Bestellung ${number} bei Printbude`,
    `Hallo ${b.firstName},\n\ndanke für Deine Bestellung! Hier ist die Übersicht:\n\n${summary}\n\nGesamt: ${euro(t.gross)} inkl. MwSt.\nZahlart: ${PAYMENT_LABEL[b.paymentMethod]}\n\n${needsData ? "Nächster Schritt: Lade Deine Druckdaten hier hoch:" : hasDesign ? "Unsere Designer melden sich in Kürze bei Dir. Status jederzeit hier:" : "Deine Druckdaten liegen uns bereits vor. Status jederzeit hier:"}\n${link}\n\nDein Printbude-Team`
  );
  await sendMail(process.env.MAIL_ADMIN || "", `Neue Bestellung ${number} (${euro(t.gross)})`, `${summary}\n\nAdmin: ${site}/admin/auftraege/${order.id}`);

  if (b.paymentMethod === "MOLLIE") {
    try {
      const p = await createMolliePayment({ orderNumber: number, grossCents: t.gross, token });
      await db.order.update({ where: { id: order.id }, data: { molliePaymentId: p.id } });
      return NextResponse.json({ redirect: p.checkoutUrl });
    } catch (e) {
      console.error(e);
      await db.order.update({ where: { id: order.id }, data: { paymentMethod: "VORKASSE" } });
      await logEvent(order.id, "PAYMENT", "Mollie nicht erreichbar, auf Vorkasse umgestellt");
    }
  }
  return NextResponse.json({ redirect: `/auftrag/${token}?neu=1` });
}
