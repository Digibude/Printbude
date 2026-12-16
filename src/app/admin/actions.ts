"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminConfigured, checkPassword, createSession, destroySession, isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { DATA_STATUS, logEvent, ORDER_STATUS } from "@/lib/orders";
import { sendMail } from "@/lib/mail";

async function guard() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function login(_: unknown, form: FormData) {
  if (!adminConfigured()) return { error: "ADMIN_PASSWORD ist nicht gesetzt (Standardwert ist im Livebetrieb gesperrt)." };
  if (!checkPassword(String(form.get("password") || ""))) return { error: "Falsches Passwort" };
  await createSession();
  redirect("/admin/auftraege");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

export async function setOrderStatus(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const status = String(form.get("status"));
  if (!ORDER_STATUS[status]) return;
  const tracking = String(form.get("tracking") || "").trim();
  const current = await db.order.findUnique({ where: { id }, select: { shippedAt: true } });
  const o = await db.order.update({
    where: { id },
    data: { status, ...(status === "VERSANDT" && !current?.shippedAt ? { shippedAt: new Date() } : {}) },
  });
  await logEvent(id, "STATUS", `Status → ${ORDER_STATUS[status]}${tracking ? ` (Sendung ${tracking})` : ""}`);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (["IN_PRODUKTION", "VERSANDT"].includes(status)) {
    await sendMail(o.email, `Auftrag ${o.number}: ${ORDER_STATUS[status]}`,
      `Hallo ${o.firstName},\n\nDein Auftrag ${o.number} ist jetzt: ${ORDER_STATUS[status]}.${tracking ? `\nSendungsnummer: ${tracking}` : ""}\n\nStatus: ${site}/auftrag/${o.uploadToken}\n\nDein Printbude-Team`);
  }
  revalidatePath(`/admin/auftraege/${id}`);
}

export async function setPaymentStatus(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const status = String(form.get("paymentStatus"));
  if (!["OFFEN", "BEZAHLT", "FEHLGESCHLAGEN"].includes(status)) return;
  await db.order.update({ where: { id }, data: { paymentStatus: status } });
  await logEvent(id, "PAYMENT", `Zahlstatus manuell → ${status}`);
  revalidatePath(`/admin/auftraege/${id}`);
}

export async function setDataStatus(form: FormData) {
  await guard();
  const itemId = String(form.get("itemId"));
  const status = String(form.get("dataStatus"));
  const reason = String(form.get("reason") || "").trim();
  if (!DATA_STATUS[status]) return;
  const item = await db.orderItem.update({ where: { id: itemId }, data: { dataStatus: status }, include: { order: true } });
  await logEvent(item.orderId, "DATA", `${item.productName}: ${DATA_STATUS[status]}${reason ? ` (${reason})` : ""}`);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (status === "ABGELEHNT") {
    await db.order.update({ where: { id: item.orderId }, data: { status: "WARTET_AUF_DATEN" } });
    await sendMail(item.order.email, `Auftrag ${item.order.number}: Bitte Druckdaten prüfen`,
      `Hallo ${item.order.firstName},\n\nbei Deinen Druckdaten für "${item.productName}" ist uns etwas aufgefallen:\n\n${reason || "Bitte melde Dich kurz bei uns."}\n\nBitte lade eine korrigierte Datei hoch:\n${site}/auftrag/${item.order.uploadToken}\n\nDein Printbude-Team`);
  }
  revalidatePath(`/admin/auftraege/${item.orderId}`);
}

export async function runReminderJob(_: unknown, form: FormData) {
  await guard();
  const { runReminders } = await import("@/lib/reminders");
  const dryRun = String(form.get("dryRun")) === "1";
  const r = await runReminders({ dryRun });
  revalidatePath("/admin/erinnerungen");
  return { ...r, dryRun };
}
