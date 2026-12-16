import { redirect } from "next/navigation";
import { currentCustomer } from "@/lib/customer";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Anmelden", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ abgelaufen?: string; next?: string }> }) {
  const sp = await searchParams;
  if (await currentCustomer()) redirect(sp.next || "/konto");
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 grid md:grid-cols-2 gap-12 items-start">
      <div>
        <h1 className="text-5xl font-extrabold">Mein Printbude</h1>
        <p className="text-lg text-muted mt-4">Ohne Passwort. Du bekommst einen Anmeldelink per E-Mail.</p>
        <ul className="mt-6 space-y-2">
          <li className="flex gap-2"><span className="text-magenta font-bold">✓</span>Alle Aufträge an einem Ort, auch frühere Gastbestellungen</li>
          <li className="flex gap-2"><span className="text-magenta font-bold">✓</span><b>Nochmal bestellen mit einem Klick</b>, inklusive Deiner geprüften Druckdaten</li>
          <li className="flex gap-2"><span className="text-magenta font-bold">✓</span>Adresse gespeichert, Kasse in Sekunden erledigt</li>
        </ul>
      </div>
      <div className="rounded-2xl bg-card border border-line p-6">
        {sp.abgelaufen && <p className="text-sm rounded-lg bg-yellow/40 p-3 mb-4">Dieser Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.</p>}
        <LoginForm next={sp.next || "/konto"} />
      </div>
    </div>
  );
}
