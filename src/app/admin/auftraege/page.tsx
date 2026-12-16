import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ORDER_STATUS } from "@/lib/orders";
import { euro } from "@/catalog/pricing";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { status } = await searchParams;
  const where = status ? { status } : { status: { notIn: ["ABGESCHLOSSEN", "STORNIERT"] } };
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { items: true } });
  const counts = await db.order.groupBy({ by: ["status"], _count: true });
  const c = Object.fromEntries(counts.map((x) => [x.status, x._count]));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-extrabold">Aufträge</h1>
        <div className="flex gap-4 items-center">
          <Link href="/admin/erinnerungen" className="text-sm font-semibold underline">Nachbestell-Erinnerungen</Link>
          <form action={logout}><button className="text-sm underline">Abmelden</button></form>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-6 text-sm">
        <Link href="/admin/auftraege" className={`rounded-full px-3 py-1 border ${!status ? "bg-ink text-white" : "border-line"}`}>Offen</Link>
        {Object.entries(ORDER_STATUS).map(([k, v]) => (
          <Link key={k} href={`/admin/auftraege?status=${k}`} className={`rounded-full px-3 py-1 border ${status === k ? "bg-ink text-white" : "border-line"}`}>{v} ({c[k] ?? 0})</Link>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-line bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-muted">
            <tr><th className="p-3">Nr.</th><th className="p-3">Datum</th><th className="p-3">Kunde</th><th className="p-3">Positionen</th><th className="p-3">Status</th><th className="p-3">Zahlung</th><th className="p-3 text-right">Brutto</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line hover:bg-paper">
                <td className="p-3 font-semibold"><Link href={`/admin/auftraege/${o.id}`} className="hover:text-magenta">{o.number}</Link></td>
                <td className="p-3">{o.createdAt.toLocaleDateString("de-DE")}</td>
                <td className="p-3">{o.company || `${o.firstName} ${o.lastName}`}</td>
                <td className="p-3">{o.items.map((i) => i.productName).join(", ")}</td>
                <td className="p-3">{ORDER_STATUS[o.status]}</td>
                <td className="p-3">{o.paymentStatus === "BEZAHLT" ? "✓ bezahlt" : o.paymentMethod === "RECHNUNG" ? "Rechnung" : "offen"}</td>
                <td className="p-3 text-right">{euro(o.grossTotal)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted">Keine Aufträge</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
