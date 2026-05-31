import { NextResponse } from "next/server";
import { normalizePhone } from "@/lib/phone";
import { getCustomer } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const phone = new URL(req.url).searchParams.get("phone") ?? "";
  const key = normalizePhone(phone);
  if (!key) return NextResponse.json({ customer: null });
  return NextResponse.json({ customer: getCustomer(key) ?? null });
}
