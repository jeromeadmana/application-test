"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BookingWithDistance } from "@/lib/types";

export default function Confirmation({ id }: { id: string }) {
  const [booking, setBooking] = useState<BookingWithDistance | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "notfound">("loading");

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: BookingWithDistance) => {
        setBooking(data);
        setStatus("ok");
      })
      .catch(() => setStatus("notfound"));
  }, [id]);

  if (status === "loading") {
    return (
      <Shell>
        <p>Loading your booking…</p>
      </Shell>
    );
  }

  if (status === "notfound" || !booking) {
    return (
      <Shell>
        <p>Booking not found.</p>
        <Link href="/" className="text-sm underline">
          ← Back to form
        </Link>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="mb-2 text-2xl font-semibold">Booking confirmed</h1>
      <p className="mb-6 text-sm">Reference #{booking.id}</p>

      <div className="mb-6 grid grid-cols-2 gap-4 rounded-md border border-gray-300 p-4">
        <Stat label="Distance" value={booking.distanceError ? "—" : booking.distance} />
        <Stat label="Travel time" value={booking.distanceError ? "—" : booking.duration} />
      </div>

      {booking.distanceError && (
        <p className="mb-6 text-sm text-red-500">
          Couldn&apos;t load distance: {booking.distanceError}
        </p>
      )}

      <dl className="space-y-2 text-sm">
        <Row label="Ride type" value={booking.mode === "hourly" ? "Hourly" : "One-way"} />
        <Row label="Pickup" value={booking.pickup} />
        <Row label="Drop off" value={booking.dropoff} />
        <Row label="Date" value={booking.date} />
        <Row label="Time" value={booking.time} />
        <Row label="Passenger" value={`${booking.firstName} ${booking.lastName}`} />
        <Row label="Passengers" value={String(booking.passengers)} />
      </dl>

      <Link
        href="/"
        className="mt-8 inline-block rounded-md bg-[#C9A227] px-4 py-2 text-sm font-semibold"
      >
        Book another ride
      </Link>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white px-4 py-8 text-black">
      <div className="mx-auto w-full max-w-xl">{children}</div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
