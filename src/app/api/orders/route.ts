import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { getProduct } from "@/catalog/products";
import { ConfigError, configLabel, euro, itemNet, totals, validateConfig } from "@/catalog/pricing";
import { logEvent, nextOrderNumber, PAYMENT_LABEL } from "@/lib/orders";
import { createMolliePayment, mollieEnabled } from "@/lib/payment";
import { sendMail } from "@/lib/mail";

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
  items: z.array(z.object({ slug: z.string(), config: z.any() })).min(1).max(50),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bitte prüfe Deine Angaben." }, { status: 400 });
  const b = parsed.data;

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
      return { product, cfg, net: itemNet(product, cfg), bulky: !!product.bulky };
    });
  } catch (e) {
    const msg = e instanceof ConfigError ? e.message : "Ungültiger Warenkorb";
    return NextResponse.json({ error: `${msg}. Bitte Warenkorb prüfen.` }, { status: 400 });
  }
  const t = totals(lines);
  const number = await nextOrderNumber();
  const token = randomBytes(24).toString("base64url");
  const needsData = lines.some((l) => !l.cfg.designService && l.product.fixedPrice == null);

  const order = await db.order.create({
    data: {
      number,
      uploadToken: token,
      status: needsData ? "WARTET_AUF_DATEN" : "IN_GESTALTUNG",
      paymentMethod: b.paymentMethod,
      email: b.email,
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
        create: lines.map((l) => ({
          productSlug: l.product.slug,
          productName: l.product.name,
          config: JSON.stringify(l.cfg),
          configLabel: configLabel(l.product, l.cfg),
          quantity: l.cfg.quantity,
          netPrice: l.net,
          designService: l.cfg.designService || l.product.fixedPrice != null,
          dataStatus: l.cfg.designService || l.product.fixedPrice != null ? "GEPRUEFT" : "AUSSTEHEND",
        })),
      },
    },
  });
  await logEvent(order.id, "CREATED", `Bestellung eingegangen (${PAYMENT_LABEL[b.paymentMethod]})`);

  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const link = `${site}/auftrag/${token}`;
  const summary = lines.map((l) => `• ${l.product.fixedPrice != null ? "" : l.cfg.quantity + " × "}${l.product.name}: ${euro(l.net)} netto\n  ${configLabel(l.product, l.cfg)}`).join("\n");

  await sendMail(
    b.email,
    `Deine Bestellung ${number} bei Printbude`,
    `Hallo ${b.firstName},\n\ndanke für Deine Bestellung! Hier ist die Übersicht:\n\n${summary}\n\nGesamt: ${euro(t.gross)} inkl. MwSt.\nZahlart: ${PAYMENT_LABEL[b.paymentMethod]}\n\n${needsData ? "Nächster Schritt: Lade Deine Druckdaten hier hoch:" : "Unsere Designer melden sich in Kürze bei Dir. Status jederzeit hier:"}\n${link}\n\nDein Printbude-Team`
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
