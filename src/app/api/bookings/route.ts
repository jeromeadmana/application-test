import { NextResponse } from "next/server";
import { normalizePhone } from "@/lib/phone";
import { addBooking, listBookings, upsertCustomer } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(listBookings());
}

export async function POST(req: Request) {
  const b = await req.json();
  const phone = normalizePhone(b.phone ?? "");

  const booking = addBooking({
    mode: b.mode,
    pickupType: b.pickupType,
    dropoffType: b.dropoffType,
    date: b.date,
    time: b.time,
    pickup: b.pickup,
    dropoff: b.dropoff,
    phone,
    firstName: b.firstName,
    lastName: b.lastName,
    email: b.email,
    passengers: Number(b.passengers),
  });

  if (phone) {
    upsertCustomer({
      phone,
      firstName: b.firstName,
      lastName: b.lastName,
      email: b.email,
    });
  }

  return NextResponse.json({ id: booking.id }, { status: 201 });
}
