"use client";
import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">Passwort</label><input name="password" type="password" className="input" autoFocus required /></div>
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button className="btn btn-dark w-full" disabled={pending}>Anmelden</button>
    </form>
  );
}
