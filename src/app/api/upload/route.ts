import { NextResponse } from "next/server";
import path from "path";
import { db } from "@/lib/db";
import { ALLOWED_EXT, MAX_UPLOAD_BYTES, saveFile } from "@/lib/storage";
import { logEvent } from "@/lib/orders";
import { sendMail } from "@/lib/mail";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Ungültige Anfrage" }, { status: 400 });
  const token = String(form.get("token") || "");
  const itemId = String(form.get("itemId") || "");
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Keine Datei" }, { status: 400 });

  const order = await db.order.findUnique({ where: { uploadToken: token }, include: { items: true } });
  const item = order?.items.find((i) => i.id === itemId);
  if (!order || !item) return NextResponse.json({ error: "Auftrag nicht gefunden" }, { status: 404 });
  if (["IN_PRODUKTION", "VERSANDT", "ABGESCHLOSSEN", "STORNIERT"].includes(order.status))
    return NextResponse.json({ error: "Für diesen Auftrag sind keine Uploads mehr möglich." }, { status: 409 });

  if (item.dataStatus === "GEPRUEFT")
    return NextResponse.json({ error: "Die Druckdaten sind bereits freigegeben. Für Änderungen melde Dich bitte bei uns." }, { status: 409 });

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) return NextResponse.json({ error: `Dateityp ${ext || "?"} nicht erlaubt. Am besten PDF/X.` }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Datei größer als 100 MB" }, { status: 400 });

  const stored = await saveFile(order.id, file.name, Buffer.from(await file.arrayBuffer()));
  await db.uploadFile.create({ data: { itemId, originalName: file.name, storedName: stored, size: file.size, mime: file.type || "application/octet-stream" } });
  await db.orderItem.update({ where: { id: itemId }, data: { dataStatus: "HOCHGELADEN" } });

  const items = await db.orderItem.findMany({ where: { orderId: order.id } });
  if (items.every((i) => i.dataStatus !== "AUSSTEHEND" && i.dataStatus !== "ABGELEHNT") && order.status === "WARTET_AUF_DATEN") {
    await db.order.update({ where: { id: order.id }, data: { status: "DATENCHECK" } });
  }
  await logEvent(order.id, "UPLOAD", `Datei hochgeladen: ${file.name} (${item.productName})`);
  await sendMail(process.env.MAIL_ADMIN || "", `Druckdaten zu ${order.number}`, `${file.name} für ${item.productName} ist eingegangen.`);
  return NextResponse.json({ ok: true });
}
