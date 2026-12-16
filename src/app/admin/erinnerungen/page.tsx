import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { upcomingReminders } from "@/lib/reminders";
import { brevoEnabled } from "@/lib/brevo";
import { products } from "@/catalog/products";
import { RunJob } from "./RunJob";

export const dynamic = "force-dynamic";

export default async function Reminders() {
  if (!(await isAdmin())) redirect("/admin");
  const since = new Date(Date.now() - 90 * 86_400_000);
  const [sent, clicked, reordered, optOuts, upcoming, recent] = await Promise.all([
    db.reminder.count({ where: { status: "GESENDET", sentAt: { gt: since } } }),
    db.reminder.count({ where: { status: "GESENDET", sentAt: { gt: since }, clickedAt: { not: null } } }),
    db.reminder.findMany({ where: { status: "GESENDET", sentAt: { gt: since }, reorderedAt: { not: null } }, include: { orderItem: true } }),
    db.emailOptOut.count(),
    upcomingReminders(30),
    db.reminder.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { orderItem: true } }),
  ]);
  const pct = (a: number) => (sent ? `${Math.round((a / sent) * 100)} %` : "–");
  const revenue = reordered.reduce((s, r) => s + r.orderItem.netPrice, 0);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Link href="/admin/auftraege" className="text-sm underline">← Aufträge</Link>
      <h1 className="text-4xl font-extrabold mt-3">Nachbestell-Erinnerungen</h1>
      <p className="text-muted">Versand über {brevoEnabled() ? "Brevo" : <b className="text-magenta">Entwicklungsmodus (BREVO_API_KEY fehlt, Mails nur im Log)</b>}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
        {[["Gesendet (90 T.)", String(sent)], ["Klickrate", pct(clicked)], ["Nachbestellt", `${reordered.length} · ${pct(reordered.length)}`], ["Nachbestell-Umsatz (Schätzung)", (revenue / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" })], ["Abmeldungen gesamt", String(optOuts)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-card border border-line p-5"><p className="text-xs text-muted">{k}</p><p className="display text-3xl font-extrabold mt-1">{v}</p></div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 mt-8 items-start">
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-extrabold mb-3">Fällig in den nächsten 30 Tagen ({upcoming.length})</h2>
            <div className="rounded-2xl border border-line bg-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-paper text-left text-muted"><tr><th className="p-3">Fällig</th><th className="p-3">Kunde</th><th className="p-3">Produkt</th><th className="p-3">Auftrag</th></tr></thead>
                <tbody>
                  {upcoming.map(({ it, due }) => (
                    <tr key={it.id} className="border-t border-line">
                      <td className="p-3">{due < new Date() ? <b className="text-magenta">heute</b> : due.toLocaleDateString("de-DE")}</td>
                      <td className="p-3">{it.order.email}</td>
                      <td className="p-3">{it.quantity.toLocaleString("de-DE")} × {it.productName}</td>
                      <td className="p-3"><Link className="underline" href={`/admin/auftraege/${it.orderId}`}>{it.order.number}</Link></td>
                    </tr>
                  ))}
                  {upcoming.length === 0 && <tr><td colSpan={4} className="p-5 text-center text-muted">Nichts fällig</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <section>
            <h2 className="text-2xl font-extrabold mb-3">Verlauf</h2>
            <div className="rounded-2xl border border-line bg-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-paper text-left text-muted"><tr><th className="p-3">Datum</th><th className="p-3">Kunde</th><th className="p-3">Produkt</th><th className="p-3">Ergebnis</th></tr></thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="p-3">{r.createdAt.toLocaleDateString("de-DE")}</td>
                      <td className="p-3">{r.email}</td>
                      <td className="p-3">{r.orderItem.productName}</td>
                      <td className="p-3">{r.status === "GESENDET" ? (r.reorderedAt ? "✓ nachbestellt" : r.clickedAt ? "geklickt" : "gesendet") : <span className="text-muted">übersprungen: {r.reason}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <aside className="space-y-4">
          <RunJob />
          <div className="rounded-2xl bg-card border border-line p-5 text-sm">
            <p className="font-bold mb-2">Rhythmus pro Produkt</p>
            <ul className="space-y-1">{products.filter((p) => p.reorderAfterDays).map((p) => <li key={p.slug} className="flex justify-between"><span>{p.name}</span><span className="text-muted">{p.reorderAfterDays} Tage</span></li>)}</ul>
            <p className="text-xs text-muted mt-3">Ab Versanddatum. Anpassen in src/catalog/products.ts.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
