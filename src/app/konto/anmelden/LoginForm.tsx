"use client";
import { useActionState } from "react";
import { sendLink } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(sendLink, null);
  if (state && "sent" in state)
    return (
      <div className="rounded-2xl bg-ink text-white p-6">
        <p className="display text-2xl font-extrabold">Schau in Dein Postfach</p>
        <p className="text-white/70 mt-2">Wenn {state.sent} bei uns bekannt ist oder neu dazukommt, ist der Anmeldelink unterwegs. Er gilt 30 Minuten.</p>
        <p className="text-white/50 text-sm mt-4">Keine Mail da? Spam-Ordner prüfen oder in ein paar Minuten erneut anfordern.</p>
      </div>
    );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label">E-Mail-Adresse</label><input name="email" type="email" required autoComplete="email" className="input" placeholder="Die Adresse aus Deiner Bestellung" /></div>
      {state && "error" in state && <p className="text-sm text-red-700">{state.error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Wird gesendet …" : "Anmeldelink senden"}</button>
    </form>
  );
}
