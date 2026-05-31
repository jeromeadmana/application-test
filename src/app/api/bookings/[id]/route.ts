import { NextResponse } from "next/server";
import { getBooking } from "@/lib/store";
import { getDistance } from "@/lib/distance";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = getBooking(Number(id));
  if (!booking) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let distance = "";
  let duration = "";
  let distanceError = "";
  try {
    const r = await getDistance(booking.pickup, booking.dropoff);
    distance = r.distance;
    duration = r.duration;
  } catch (e) {
    distanceError = e instanceof Error ? e.message : "Could not load distance";
  }

  return NextResponse.json({ ...booking, distance, duration, distanceError });
}
