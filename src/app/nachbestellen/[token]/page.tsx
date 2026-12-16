import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashToken, LINK_VALID_DAYS } from "@/lib/reminders";
import { startSession } from "@/lib/customer";
import { getProduct } from "@/catalog/products";
import { ProductVisual } from "@/components/ProductVisual";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nachbestellen", robots: { index: false } };

async function findReminder(token: string) {
  const r = await db.reminder.findUnique({ where: { tokenHash: hashToken(token) }, include: { orderItem: { include: { files: { select: { id: true } } } } } });
  if (!r || !r.sentAt || Date.now() - r.sentAt.getTime() > LINK_VALID_DAYS * 86_400_000) return null;
  return r;
}

async function reorder(form: FormData) {
  "use server";
  const r = await findReminder(String(form.get("token") || ""));
  if (!r) redirect("/konto/anmelden?next=/konto");
  await db.reminder.update({ where: { id: r.id }, data: { clickedAt: r.clickedAt ?? new Date() } });
  // Der Link kam an die Bestelladresse: Kunde direkt anmelden, damit Druckdaten übernommen werden dürfen
  await startSession(r.email);
  redirect(`/konto?nachbestellen=${r.orderItemId}`);
}

export default async function Reorder({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const r = await findReminder(token);
  if (!r) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl font-extrabold">Link abgelaufen</h1>
        <p className="text-muted mt-3">Kein Problem: Melde Dich an, in Deinem Konto findest Du alle Aufträge zum Nachbestellen.</p>
        <a href="/konto/anmelden" className="btn btn-primary mt-8">Zum Konto</a>
      </div>
    );
  }
  const it = r.orderItem;
  const p = getProduct(it.productSlug);
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-4xl font-extrabold">Nachbestellen</h1>
      <div className="mt-8 rounded-2xl bg-card border border-line p-5 flex gap-4">
        {p && <ProductVisual visual={p.visual} className="w-24 h-20 rounded-xl shrink-0" />}
        <div>
          <p className="font-bold text-lg">{it.quantity > 1 ? `${it.quantity.toLocaleString("de-DE")} × ` : ""}{it.productName}</p>
          <p className="text-xs text-muted mt-1">{it.configLabel}</p>
          {it.files.length > 0 && it.dataStatus === "GEPRUEFT" && <p className="text-xs mt-2 text-green-800">✓ Geprüfte Druckdaten werden übernommen</p>}
        </div>
      </div>
      <form action={reorder} className="mt-6">
        <input type="hidden" name="token" value={token} />
        <button className="btn btn-primary w-full">In den Warenkorb</button>
      </form>
      <p className="text-xs text-muted mt-4 text-center">Du wirst dabei automatisch in Deinem Kundenkonto angemeldet. Preis und Lieferdatum siehst Du im Warenkorb.</p>
    </div>
  );
}
