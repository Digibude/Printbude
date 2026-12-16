import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { DATA_STATUS, ORDER_STATUS, PAYMENT_LABEL } from "@/lib/orders";
import { euro } from "@/catalog/pricing";
import { setDataStatus, setOrderStatus, setPaymentStatus } from "../../actions";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: { include: { files: true } }, events: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();
  const ship = o.shipStreet
    ? [o.shipCompany, `${o.shipFirstName} ${o.shipLastName}`, o.shipStreet, `${o.shipZip} ${o.shipCity}`]
    : [o.company, `${o.firstName} ${o.lastName}`, o.street, `${o.zip} ${o.city}`];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Link href="/admin/auftraege" className="text-sm underline">← Alle Aufträge</Link>
      <div className="flex flex-wrap items-end justify-between gap-4 mt-3">
        <div>
          <h1 className="text-4xl font-extrabold">{o.number}</h1>
          <p className="text-muted">{o.createdAt.toLocaleString("de-DE")} · {PAYMENT_LABEL[o.paymentMethod]}</p>
        </div>
        <Link href={`/auftrag/${o.uploadToken}`} target="_blank" className="text-sm underline">Kundenansicht öffnen</Link>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-8 mt-8 items-start">
        <div className="space-y-4">
          {o.items.map((it) => (
            <div key={it.id} className="rounded-2xl bg-card border border-line p-5">
              <div className="flex justify-between gap-4">
                <p className="font-bold text-lg">{it.quantity.toLocaleString("de-DE")} × {it.productName}</p>
                <p className="font-bold">{euro(it.netPrice)} netto</p>
              </div>
              <p className="text-sm mt-1">{it.configLabel}</p>
              {it.reusedFromId && <p className="text-xs mt-1 inline-block rounded-full bg-cyan/15 text-cyan px-2 py-0.5 font-semibold">Nachbestellung · Daten übernommen</p>}
              <p className="text-sm mt-3">Daten: <b>{it.designService ? "Gestaltung durch Printbude" : DATA_STATUS[it.dataStatus]}</b></p>
              <ul className="mt-2 text-sm space-y-1">
                {it.files.map((f) => (
                  <li key={f.id}>📄 <a className="underline" href={`/api/admin/file/${f.id}`}>{f.originalName}</a> <span className="text-muted">{(f.size / 1024 / 1024).toFixed(1)} MB · {f.createdAt.toLocaleString("de-DE")}</span></li>
                ))}
              </ul>
              {!it.designService && (
                <form action={setDataStatus} className="mt-4 flex flex-wrap gap-2 items-center">
                  <input type="hidden" name="itemId" value={it.id} />
                  <select name="dataStatus" defaultValue={it.dataStatus} className="input !w-auto">
                    {Object.entries(DATA_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <input name="reason" placeholder="Begründung bei Ablehnung (geht an Kunden)" className="input !w-auto flex-1 min-w-56" />
                  <button className="btn btn-dark !py-2">Speichern</button>
                </form>
              )}
            </div>
          ))}
          {o.note && <div className="rounded-2xl border-2 border-yellow bg-yellow/20 p-5 text-sm"><b>Kundenhinweis:</b> {o.note}</div>}
          <div className="rounded-2xl bg-card border border-line p-5">
            <h2 className="font-bold mb-3">Verlauf</h2>
            <ul className="text-sm space-y-1">
              {o.events.map((e) => <li key={e.id}><span className="text-muted">{e.createdAt.toLocaleString("de-DE")}</span> · {e.message}</li>)}
            </ul>
          </div>
        </div>

        <aside className="space-y-4">
          <form action={setOrderStatus} className="rounded-2xl bg-ink text-white p-5 space-y-3">
            <input type="hidden" name="id" value={o.id} />
            <label className="label !text-white/60">Auftragsstatus</label>
            <select name="status" defaultValue={o.status} className="input !text-ink">
              {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input name="tracking" placeholder="Sendungsnummer (bei Versand)" className="input !text-ink" />
            <button className="btn btn-primary w-full">Status setzen</button>
            <p className="text-xs text-white/50">Bei „In Produktion“ und „Versandt“ wird der Kunde per Mail informiert.</p>
          </form>
          <form action={setPaymentStatus} className="rounded-2xl bg-card border border-line p-5 space-y-3">
            <input type="hidden" name="id" value={o.id} />
            <label className="label">Zahlstatus</label>
            <select name="paymentStatus" defaultValue={o.paymentStatus} className="input">
              <option value="OFFEN">offen</option><option value="BEZAHLT">bezahlt</option><option value="FEHLGESCHLAGEN">fehlgeschlagen</option>
            </select>
            <button className="btn btn-dark w-full !py-2">Speichern</button>
          </form>
          <div className="rounded-2xl bg-card border border-line p-5 text-sm space-y-3">
            <div><p className="label">Rechnung an</p>{[o.company, `${o.firstName} ${o.lastName}`, o.street, `${o.zip} ${o.city}`].filter(Boolean).map((l) => <p key={l}>{l}</p>)}{o.vatId && <p>USt-IdNr. {o.vatId}</p>}</div>
            <div><p className="label">Lieferung an</p>{ship.filter(Boolean).map((l) => <p key={l}>{l}</p>)}</div>
            <div><p className="label">Kontakt</p><p><a className="underline" href={`mailto:${o.email}`}>{o.email}</a></p>{o.phone && <p>{o.phone}</p>}</div>
            <div className="border-t border-line pt-3 space-y-1">
              <div className="flex justify-between"><span>Netto</span><span>{euro(o.netTotal)}</span></div>
              <div className="flex justify-between"><span>Versand</span><span>{euro(o.shippingNet)}</span></div>
              <div className="flex justify-between"><span>MwSt.</span><span>{euro(o.vatTotal)}</span></div>
              <div className="flex justify-between font-bold"><span>Brutto</span><span>{euro(o.grossTotal)}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
