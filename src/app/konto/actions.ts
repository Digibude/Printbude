"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { currentCustomer, logoutCustomer, requestLoginLink } from "@/lib/customer";
import { db } from "@/lib/db";

export async function sendLink(_: unknown, form: FormData) {
  const email = String(form.get("email") || "");
  if (!z.string().email().safeParse(email.trim()).success) return { error: "Bitte gib eine gültige E-Mail-Adresse ein." };
  await requestLoginLink(email, String(form.get("next") || "/konto"));
  return { sent: email.trim() };
}

export async function logout() {
  await logoutCustomer();
  redirect("/");
}

const s = (max = 120) => z.string().trim().max(max).optional().transform((v) => v || null);
const Profile = z.object({
  firstName: s(), lastName: s(), company: s(), vatId: s(30), street: s(), city: s(), phone: s(40),
  zip: z.string().trim().regex(/^(\d{5})?$/).optional().transform((v) => v || null),
});

export async function saveProfile(_: unknown, form: FormData) {
  const c = await currentCustomer();
  if (!c) redirect("/konto/anmelden");
  const p = Profile.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Bitte prüfe Deine Angaben (PLZ 5-stellig)." };
  await db.customer.update({ where: { id: c.id }, data: p.data });
  revalidatePath("/konto");
  return { ok: true };
}

export async function toggleReminders(form: FormData) {
  const c = await currentCustomer();
  if (!c) redirect("/konto/anmelden");
  const { setOptOut } = await import("@/lib/optout");
  await setOptOut(c.email, String(form.get("off")) === "1");
  revalidatePath("/konto");
}
