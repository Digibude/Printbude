"use client";
import { useActionState } from "react";
import { saveProfile } from "./actions";

type P = Record<string, string | null>;

export function ProfileForm({ c }: { c: P }) {
  const [state, action, pending] = useActionState(saveProfile, null);
  const f = (name: string, label: string, cls = "") => (
    <div className={cls}><label className="label">{label}</label><input name={name} defaultValue={c[name] ?? ""} className="input" /></div>
  );
  return (
    <form action={action} className="grid sm:grid-cols-2 gap-4">
      {f("company", "Firma")}{f("vatId", "USt-IdNr.")}
      {f("firstName", "Vorname")}{f("lastName", "Nachname")}
      {f("street", "Straße und Hausnummer", "sm:col-span-2")}
      {f("zip", "PLZ")}{f("city", "Ort")}
      {f("phone", "Telefon", "sm:col-span-2")}
      <div className="sm:col-span-2 flex items-center gap-3">
        <button className="btn btn-dark !py-2" disabled={pending}>Speichern</button>
        {state && "ok" in state && <span className="text-sm text-green-700">✓ Gespeichert</span>}
        {state && "error" in state && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
