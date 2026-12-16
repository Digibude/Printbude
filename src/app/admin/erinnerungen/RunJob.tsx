"use client";
import { useActionState } from "react";
import { runReminderJob } from "../actions";

export function RunJob() {
  const [r, action, pending] = useActionState(runReminderJob, null);
  return (
    <div className="rounded-2xl bg-ink text-white p-5">
      <p className="font-bold">Lauf starten</p>
      <p className="text-xs text-white/60 mt-1">Läuft im Betrieb automatisch täglich. Hier manuell für Tests.</p>
      <div className="flex gap-2 mt-4">
        <form action={action}><input type="hidden" name="dryRun" value="1" /><button disabled={pending} className="btn bg-white text-ink !py-2 text-sm">Probelauf</button></form>
        <form action={action}><input type="hidden" name="dryRun" value="0" /><button disabled={pending} className="btn btn-primary !py-2 text-sm">Jetzt senden</button></form>
      </div>
      {r && (
        <div className="mt-4 text-sm space-y-1" data-testid="run-result">
          <p className="font-semibold">{r.dryRun ? "Probelauf (nichts gesendet)" : "Gesendet"}: {r.mails} Mail(s), {r.sent} Position(en)</p>
          {Object.entries(r.skipped).map(([k, v]) => <p key={k} className="text-white/70">Übersprungen ({k}): {v}</p>)}
          {r.deferred > 0 && <p className="text-white/70">Verschoben (Mindestabstand): {r.deferred}</p>}
          {r.preview.map((p) => <p key={p.email} className="text-white/70">→ {p.email}: {p.items.join(", ")}</p>)}
          {r.errors.map((e) => <p key={e} className="text-red-300">{e}</p>)}
        </div>
      )}
    </div>
  );
}
