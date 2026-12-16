import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { readStoredFile, safeName } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });
  const { id } = await params;
  const f = await db.uploadFile.findUnique({ where: { id }, include: { item: true } });
  if (!f) return new NextResponse("Not found", { status: 404 });
  const data = await readStoredFile(f.item.orderId, f.storedName);
  return new NextResponse(new Uint8Array(data), {
    headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="${safeName(f.originalName)}"` },
  });
}
