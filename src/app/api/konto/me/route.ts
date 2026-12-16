import { NextResponse } from "next/server";
import { currentCustomer } from "@/lib/customer";

// Für die Kasse: Adresse vorbefüllen, ohne alle Seiten dynamisch zu machen
export async function GET() {
  const c = await currentCustomer();
  if (!c) return NextResponse.json({ customer: null });
  const { email, firstName, lastName, company, vatId, street, zip, city, phone } = c;
  return NextResponse.json({ customer: { email, firstName, lastName, company, vatId, street, zip, city, phone } });
}
