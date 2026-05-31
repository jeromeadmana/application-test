import fs from "node:fs";
import path from "node:path";
import mock from "@/data/mock.json";
import type { Booking, Customer } from "@/lib/types";

// Vercel's filesystem is read-only except /tmp.
const dir = process.env.VERCEL ? "/tmp" : process.cwd();
const file = path.join(dir, "db.json");

type Data = { bookings: Booking[]; customers: Customer[] };

function read(): Data {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as Data;
  } catch {
    const seed = structuredClone(mock) as Data;
    write(seed);
    return seed;
  }
}

function write(data: Data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function listBookings(): Booking[] {
  return read().bookings.slice().reverse();
}

export function getBooking(id: number): Booking | undefined {
  return read().bookings.find((b) => b.id === id);
}

export function addBooking(b: Omit<Booking, "id" | "createdAt">): Booking {
  const data = read();
  const id = data.bookings.reduce((max, x) => Math.max(max, x.id), 0) + 1;
  const booking: Booking = { ...b, id, createdAt: new Date().toISOString() };
  data.bookings.push(booking);
  write(data);
  return booking;
}

export function getCustomer(phone: string): Customer | undefined {
  return read().customers.find((c) => c.phone === phone);
}

export function upsertCustomer(c: Customer) {
  const data = read();
  const i = data.customers.findIndex((x) => x.phone === c.phone);
  if (i >= 0) data.customers[i] = c;
  else data.customers.push(c);
  write(data);
}
