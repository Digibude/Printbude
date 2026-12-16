import createMollieClient from "@mollie/api-client";

export const mollieEnabled = () => !!process.env.MOLLIE_API_KEY;

export async function createMolliePayment(opts: {
  orderNumber: string;
  grossCents: number;
  token: string;
}) {
  const mollie = createMollieClient({ apiKey: process.env.MOLLIE_API_KEY! });
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const payment = await mollie.payments.create({
    amount: { currency: "EUR", value: (opts.grossCents / 100).toFixed(2) },
    description: `Printbude Auftrag ${opts.orderNumber}`,
    redirectUrl: `${site}/auftrag/${opts.token}?bezahlt=1`,
    // Webhook funktioniert nur mit öffentlich erreichbarer URL
    webhookUrl: site.startsWith("http://localhost") ? undefined : `${site}/api/mollie/webhook`,
    metadata: { orderNumber: opts.orderNumber },
  });
  return { id: payment.id, checkoutUrl: payment.getCheckoutUrl() };
}

export async function getMolliePaymentStatus(id: string) {
  const mollie = createMollieClient({ apiKey: process.env.MOLLIE_API_KEY! });
  const p = await mollie.payments.get(id);
  return p.status; // open | paid | failed | canceled | expired ...
}

export async function syncMollie(orderId: string, paymentId: string) {
  const { db } = await import("./db");
  const { logEvent } = await import("./orders");
  const status = await getMolliePaymentStatus(paymentId);
  const map: Record<string, string> = { paid: "BEZAHLT", failed: "FEHLGESCHLAGEN", canceled: "FEHLGESCHLAGEN", expired: "FEHLGESCHLAGEN" };
  const next = map[status];
  if (!next) return;
  await db.order.update({ where: { id: orderId }, data: { paymentStatus: next } });
  await logEvent(orderId, "PAYMENT", `Zahlung: ${status}`);
}
