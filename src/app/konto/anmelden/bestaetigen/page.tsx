import { redirect } from "next/navigation";
import { redeemLoginToken } from "@/lib/customer";

export const metadata = { title: "Anmelden", robots: { index: false } };

// Bewusst zweistufig: Mail-Scanner (z. B. Outlook Safe Links) rufen Links automatisch auf.
// Erst der Klick auf den Button löst den Einmal-Link ein.
async function confirm(form: FormData) {
  "use server";
  const next = String(form.get("next") || "/konto");
  const ok = await redeemLoginToken(String(form.get("token") || ""));
  redirect(ok ? (next.startsWith("/") && !next.startsWith("//") ? next : "/konto") : "/konto/anmelden?abgelaufen=1");
}

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token?: string; next?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-4xl font-extrabold">Fast geschafft</h1>
      <p className="text-muted mt-3">Klick auf den Button, um Dich anzumelden.</p>
      <form action={confirm} className="mt-8">
        <input type="hidden" name="token" value={sp.token || ""} />
        <input type="hidden" name="next" value={sp.next || "/konto"} />
        <button className="btn btn-primary w-full">Jetzt anmelden</button>
      </form>
    </div>
  );
}
