import { isOptedOut, setOptOut, verifyUnsubscribe } from "@/lib/optout";

export const dynamic = "force-dynamic";
export const metadata = { title: "Abmelden", robots: { index: false } };

async function unsubscribe(form: FormData) {
  "use server";
  const email = verifyUnsubscribe(String(form.get("e")), String(form.get("s")));
  if (email) await setOptOut(email, true);
}

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ e?: string; s?: string }> }) {
  const sp = await searchParams;
  const email = verifyUnsubscribe(sp.e ?? null, sp.s ?? null);
  if (!email) return <div className="mx-auto max-w-md px-4 py-24 text-center"><h1 className="text-3xl font-extrabold">Ungültiger Link</h1><p className="text-muted mt-3">Schreib uns einfach eine kurze Mail, wir tragen Dich sofort aus.</p></div>;
  const done = await isOptedOut(email);
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      {done ? (
        <>
          <h1 className="text-4xl font-extrabold">Erledigt</h1>
          <p className="text-muted mt-3">{email} bekommt keine Nachbestell-Erinnerungen mehr. Bestellbestätigungen und Versandinfos zu Deinen Aufträgen erhältst Du natürlich weiterhin.</p>
        </>
      ) : (
        <>
          <h1 className="text-4xl font-extrabold">Keine Erinnerungen mehr?</h1>
          <p className="text-muted mt-3">Wir schicken {email} dann keine Nachbestell-Erinnerungen mehr.</p>
          <form action={unsubscribe} className="mt-8">
            <input type="hidden" name="e" value={sp.e} /><input type="hidden" name="s" value={sp.s} />
            <button className="btn btn-dark w-full">Abmelden</button>
          </form>
        </>
      )}
    </div>
  );
}
