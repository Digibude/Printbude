import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { DATA_STATUS, ORDER_STATUS, PAYMENT_LABEL } from "@/lib/orders";
import { euro } from "@/catalog/pricing";
import { Uploader } from "@/components/Uploader";
import { mollieEnabled, syncMollie } from "@/lib/payment";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dein Auftrag", robots: { index: false } };

const FLOW = ["EINGEGANGEN", "DATENCHECK", "IN_PRODUKTION", "VERSANDT"];

export default async function OrderStatus({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string>> }) {
  const { token } = await params;
  const sp = await searchParams;
  let order = await db.order.findUnique({ where: { uploadToken: token }, include: { items: { include: { files: true } } } });
  if (!order) notFound();

  // Rückkehr von Mollie: Status direkt abgleichen (Webhook greift lokal nicht)
  if (sp.bezahlt && order.molliePaymentId && order.paymentStatus === "OFFEN" && mollieEnabled()) {
    await syncMollie(order.id, order.molliePaymentId).catch(() => {});
    order = (await db.order.findUnique({ where: { uploadToken: token }, include: { items: { include: { files: true } } } }))!;
  }

  const stepIndex = order.status === "WARTET_AUF_DATEN" || order.status === "IN_GESTALTUNG" ? 0 : Math.max(0, FLOW.indexOf(order.status));

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {sp.neu && (
        <div className="rounded-2xl bg-ink text-white p-6 mb-8">
          <p className="display text-3xl font-extrabold">Danke für Deine Bestellung!</p>
          <p className="text-white/70 mt-2">Wir haben Dir eine Bestätigung an {order.email} geschickt. Speicher Dir diese Seite, hier siehst Du jederzeit den Status.</p>
        </div>
      )}
      <p className="text-sm text-muted">Auftrag</p>
      <h1 className="text-4xl font-extrabold">{order.number}</h1>
      <p className="mt-2"><span className="rounded-full bg-magenta text-white text-sm font-semibold px-3 py-1">{ORDER_STATUS[order.status]}</span></p>

      <ol className="mt-8 grid grid-cols-4 gap-2 text-xs sm:text-sm">
        {["Eingegangen", "Datencheck", "Produktion", "Versand"].map((s, i) => (
          <li key={s} className={`rounded-lg px-3 py-2 text-center font-semibold ${i <= stepIndex && order!.status !== "STORNIERT" ? "bg-ink text-white" : "bg-line text-muted"}`}>{s}</li>
        ))}
      </ol>

      {order.paymentMethod === "VORKASSE" && order.paymentStatus !== "BEZAHLT" && (
        <div className="mt-8 rounded-2xl border-2 border-yellow bg-yellow/20 p-5 text-sm">
          <p className="font-bold">Bitte überweise {euro(order.grossTotal)}</p>
          <p className="mt-1">Empfänger: Printbude · IBAN: DE00 0000 0000 0000 0000 00 · Verwendungszweck: <b>{order.number}</b></p>
          <p className="text-muted mt-1">Die Produktion startet nach Zahlungseingang und bestandenem Datencheck.</p>
        </div>
      )}
      {order.paymentMethod === "MOLLIE" && (
        <p className="mt-6 text-sm">Zahlung: <b>{order.paymentStatus === "BEZAHLT" ? "erhalten ✓" : order.paymentStatus === "FEHLGESCHLAGEN" ? "fehlgeschlagen, bitte melde Dich bei uns" : "wird verarbeitet"}</b></p>
      )}

      <h2 className="text-2xl font-extrabold mt-12 mb-4">Positionen & Druckdaten</h2>
      <ul className="space-y-4">
        {order.items.map((it) => (
          <li key={it.id} className="rounded-2xl bg-card border border-line p-5">
            <div className="flex justify-between gap-4">
              <p className="font-bold text-lg">{it.quantity > 1 ? `${it.quantity.toLocaleString("de-DE")} × ` : ""}{it.productName}</p>
              <p className="font-bold">{euro(it.netPrice)}</p>
            </div>
            <p className="text-xs text-muted mt-1">{it.configLabel}</p>
            {it.reusedFromId && <p className="text-xs mt-2 text-green-800">✓ Nachbestellung, Druckdaten aus Deinem früheren Auftrag übernommen</p>}
            <p className="text-sm mt-3">Status: <b>{it.designService ? "Gestaltung durch Printbude" : DATA_STATUS[it.dataStatus]}</b></p>
            {it.files.length > 0 && (
              <ul className="text-sm mt-2 space-y-1">
                {it.files.map((f) => <li key={f.id}>📄 {f.originalName} <span className="text-muted">({(f.size / 1024 / 1024).toFixed(1)} MB)</span></li>)}
              </ul>
            )}
            {!it.designService && it.dataStatus !== "GEPRUEFT" && !["IN_PRODUKTION", "VERSANDT", "ABGESCHLOSSEN", "STORNIERT"].includes(order!.status) && (
              <div className="mt-4"><Uploader token={token} itemId={it.id} /></div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-2xl bg-card border border-line p-5 text-sm space-y-1">
        <div className="flex justify-between"><span>Netto</span><span>{euro(order.netTotal)}</span></div>
        <div className="flex justify-between"><span>Versand</span><span>{order.shippingNet ? euro(order.shippingNet) : "kostenlos"}</span></div>
        <div className="flex justify-between"><span>MwSt.</span><span>{euro(order.vatTotal)}</span></div>
        <div className="flex justify-between font-extrabold text-lg"><span>Gesamt</span><span>{euro(order.grossTotal)}</span></div>
        <p className="text-muted pt-2">Zahlart: {PAYMENT_LABEL[order.paymentMethod]}</p>
      </div>
      <p className="text-sm text-muted mt-8">Unsicher bei den Druckdaten? Schau in unseren <Link href="/druckdaten" className="underline">Druckdaten-Leitfaden</Link>.</p>
    </div>
  );
}
