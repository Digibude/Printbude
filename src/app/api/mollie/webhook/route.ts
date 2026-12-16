import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mollieEnabled, syncMollie } from "@/lib/payment";

// Mollie sendet nur die Payment-ID. Status holen wir immer selbst ab (fälschungssicher).
export async function POST(req: Request) {
  if (!mollieEnabled()) return NextResponse.json({}, { status: 404 });
  const form = await req.formData();
  const id = String(form.get("id") || "");
  const order = await db.order.findFirst({ where: { molliePaymentId: id } });
  if (!order) return NextResponse.json({});
  await syncMollie(order.id, id);
  return NextResponse.json({});
}

