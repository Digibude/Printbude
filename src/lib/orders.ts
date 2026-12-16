import { db } from "./db";

export const ORDER_STATUS: Record<string, string> = {
  EINGEGANGEN: "Eingegangen",
  WARTET_AUF_DATEN: "Wartet auf Druckdaten",
  IN_GESTALTUNG: "In Gestaltung",
  DATENCHECK: "Im Datencheck",
  IN_PRODUKTION: "In Produktion",
  VERSANDT: "Versandt",
  ABGESCHLOSSEN: "Abgeschlossen",
  STORNIERT: "Storniert",
};

export const DATA_STATUS: Record<string, string> = {
  AUSSTEHEND: "Daten ausstehend",
  HOCHGELADEN: "Daten hochgeladen",
  GEPRUEFT: "Datencheck OK",
  ABGELEHNT: "Daten fehlerhaft",
};

export const PAYMENT_LABEL: Record<string, string> = {
  VORKASSE: "Vorkasse (Überweisung)",
  RECHNUNG: "Rechnung (nur Firmenkunden)",
  MOLLIE: "Online (PayPal, Karte, Klarna, SEPA)",
};

export async function nextOrderNumber() {
  const year = new Date().getFullYear();
  const id = `order-${year}`;
  const c = await db.counter.upsert({
    where: { id },
    create: { id, value: 1 },
    update: { value: { increment: 1 } },
  });
  return `PB-${year}-${String(c.value).padStart(6, "0")}`;
}

export async function logEvent(orderId: string, type: string, message: string) {
  await db.orderEvent.create({ data: { orderId, type, message } });
}
