"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  AtSign,
  Calendar,
  ChevronDown,
  Clock,
  Hash,
  Hourglass,
  MapPin,
  User,
} from "lucide-react";
import { US, CA, AU } from "country-flag-icons/react/3x2";
import { normalizePhone } from "@/lib/phone";
import type { Customer } from "@/lib/types";
import addresses from "@/data/addresses.json";

type Mode = "one-way" | "hourly";
type Place = "location" | "airport";

// Only countries we serve. US & Canada share +1; Australia is +61.
const COUNTRIES = [
  { code: "US", dial: "1" },
  { code: "CA", dial: "1" },
  { code: "AU", dial: "61" },
] as const;

const FLAGS: Record<string, React.ComponentType<{ className?: string }>> = {
  US,
  CA,
  AU,
};

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("one-way");
  const [pickupType, setPickupType] = useState<Place>("location");
  const [dropoffType, setDropoffType] = useState<Place>("location");

  const [date, setDate] = useState("2023-05-13");
  const [time, setTime] = useState("15:00");
  const [pickup, setPickup] = useState(addresses.pickup[0]);
  const [dropoff, setDropoff] = useState(addresses.dropoff[0]);
  const [country, setCountry] = useState<string>("US");
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [checking, setChecking] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [passengers, setPassengers] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const dial = COUNTRIES.find((c) => c.code === country)!.dial;
  const phoneKey = normalizePhone(dial + phone);
  const fullPhone = `+${dial} ${phone.trim()}`;
  const phoneComplete = phoneKey.length >= 10;
  const verified = phoneComplete && !checking;
  const contactLocked = !verified || !!customer;

  useEffect(() => {
    if (phoneKey.length < 10) {
      setCustomer(null);
      setChecking(false);
      return;
    }
    let ignore = false;
    setChecking(true);
    fetch(`/api/customers?phone=${encodeURIComponent(phoneKey)}`)
      .then((r) => r.json())
      .then((data) => {
        if (ignore) return;
        setCustomer(data.customer ?? null);
        setChecking(false);
      })
      .catch(() => {
        if (ignore) return;
        setCustomer(null);
        setChecking(false);
      });
    return () => {
      ignore = true;
    };
  }, [phoneKey]);

  const prevCustomer = useRef<Customer | null>(null);
  useEffect(() => {
    if (customer) {
      setFirstName(customer.firstName);
      setLastName(customer.lastName);
      setEmail(customer.email);
    } else if (prevCustomer.current) {
      setFirstName("");
      setLastName("");
      setEmail("");
    }
    prevCustomer.current = customer;
  }, [customer]);

  function validate() {
    const next: Record<string, string> = {};
    if (!date) next.date = "Date is required";
    if (!time) next.time = "Time is required";
    if (!pickup.trim()) next.pickup = "Pickup location is required";
    if (!dropoff.trim()) next.dropoff = "Drop off location is required";
    if (!verified) {
      next.phone = "Enter a valid phone number";
    } else if (!customer) {
      if (!firstName.trim()) next.firstName = "First name is required";
      if (!lastName.trim()) next.lastName = "Last name is required";
      if (!email.trim()) next.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        next.email = "Enter a valid email";
    }
    if (!passengers.trim()) next.passengers = "Passengers is required";
    else if (Number(passengers) < 1) next.passengers = "Must be at least 1";
    return next;
  }

  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const contact = customer
      ? { firstName: customer.firstName, lastName: customer.lastName, email: customer.email }
      : { firstName, lastName, email };

    setSaving(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          pickupType,
          dropoffType,
          date,
          time,
          pickup,
          dropoff,
          phone: fullPhone,
          ...contact,
          passengers,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      router.push(`/confirm/${data.id}`);
    } catch {
      alert("Something went wrong saving your booking. Please try again.");
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-white py-8 px-4 text-black">
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl">        

        <h1 className="mb-6 text-2xl font-semibold text-black">
          Let&apos;s get you on your way!
        </h1>

        <div className="mb-8 grid grid-cols-2 overflow-hidden rounded-md border border-gray-300">
          <TabButton active={mode === "one-way"} onClick={() => setMode("one-way")}>
            <ArrowRight size={16} /> One-way
          </TabButton>
          <TabButton active={mode === "hourly"} onClick={() => setMode("hourly")}>
            <Hourglass size={16} /> Hourly
          </TabButton>
        </div>

        <h2 className="mb-3 font-bold">Pickup</h2>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Field className="flex-1" icon={<Calendar size={16} />} error={errors.date}>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-transparent text-black outline-none"
            />
          </Field>
          <Field icon={<Clock size={16} />} error={errors.time}>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-transparent text-black outline-none"
            />
          </Field>
        </div>

        <PlaceToggle value={pickupType} onChange={setPickupType} />

        <LabeledSelect
          label="Location"
          value={pickup}
          onChange={setPickup}
          options={addresses.pickup}
          error={errors.pickup}
        />

        <button
          type="button"
          className="mb-8 mt-3 text-sm font-medium text-black"
        >
          + Add a stop
        </button>

        <h2 className="mb-3 font-bold">Drop off</h2>

        <PlaceToggle value={dropoffType} onChange={setDropoffType} />

        <LabeledSelect
          label="Location"
          value={dropoff}
          onChange={setDropoff}
          options={addresses.dropoff}
          error={errors.dropoff}
        />

        <h2 className="mb-3 mt-8 font-bold">Contact Information</h2>

        <div className="mb-3">
          <div
            className={`flex items-center gap-2 rounded-md border px-3 py-3 ${
              errors.phone ? "border-red-500" : "border-gray-300"
            }`}
          >
            <CountrySelect value={country} onChange={setCountry} />
            <span className="text-gray-500">+{dial}</span>
            <input
              type="tel"
              value={phone}
              placeholder="555 555 5555"
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-transparent text-black outline-none placeholder:text-gray-400"
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
          )}
        </div>

        <p className="mb-4 text-sm text-black">
          {checking
            ? "Checking number…"
            : customer
            ? `Welcome back, ${customer.firstName}! 👋`
            : phoneComplete
            ? "We don't have that phone number on file. Please provide additional contact information."
            : "Enter your phone number to continue."}
        </p>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <LabeledInput
            label="First name"
            placeholder="First name"
            icon={<User size={16} />}
            value={firstName}
            onChange={setFirstName}
            error={errors.firstName}
            disabled={contactLocked}
          />
          <LabeledInput
            label="Last name"
            placeholder="Last name"
            icon={<User size={16} />}
            value={lastName}
            onChange={setLastName}
            error={errors.lastName}
            disabled={contactLocked}
          />
        </div>

        <LabeledInput
          label="Email"
          placeholder="name@example.com"
          icon={<AtSign size={16} />}
          type="email"
          value={email}
          onChange={setEmail}
          error={errors.email}
          disabled={contactLocked}
        />

        <p className="mb-4 mt-6 text-sm text-black">
          How many passengers are expected for the trip?
        </p>

        <div className="max-w-[200px]">
          <LabeledInput
            label="# Passengers"
            placeholder="#"
            icon={<Hash size={16} />}
            type="number"
            value={passengers}
            onChange={setPassengers}
            error={errors.passengers}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-8 w-full rounded-md bg-[#C9A227] py-3 font-semibold text-black disabled:opacity-60"
        >
          {saving ? "Saving…" : "Continue"}
        </button>
      </form>
    </main>
  );
}

function CountrySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const Flag = FLAGS[value];

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1"
        aria-label="Country"
      >
        <Flag className="h-4 w-6 rounded-sm" />
        <ChevronDown size={14} className="text-gray-500" />
      </button>
      {open && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-24 rounded-md border border-gray-300 bg-white py-1 shadow-md">
          {COUNTRIES.map((c) => {
            const F = FLAGS[c.code];
            return (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-100"
                >
                  <F className="h-4 w-6 rounded-sm" />
                  <span className="text-gray-600">+{c.dial}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-black ${
        active ? "bg-[#FBF4DC] shadow-[inset_0_0_0_1px_#C9A227]" : ""
      }`}
    >
      {children}
    </button>
  );
}

function Field({
  children,
  icon,
  className = "",
  error,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  error?: string;
}) {
  return (
    <div className={className}>
      <div
        className={`flex items-center gap-2 rounded-md border px-3 py-3 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {icon && <span aria-hidden>{icon}</span>}
        <div className="flex-1">{children}</div>
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function PlaceToggle({
  value,
  onChange,
}: {
  value: Place;
  onChange: (p: Place) => void;
}) {
  return (
    <div className="mb-3 inline-flex overflow-hidden rounded-md border border-gray-300 text-sm">
      {(["location", "airport"] as Place[]).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={`px-4 py-1.5 capitalize text-black ${
            value === p ? "bg-[#FBF4DC]" : ""
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}

function LabeledSelect({
  label,
  value,
  onChange,
  options,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  error?: string;
}) {
  return (
    <div>
      <label
        className={`relative block rounded-md border px-3 pb-2 pt-1.5 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        <span className="text-xs text-black">{label}</span>
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-[#C9A227]">
            <MapPin size={16} />
          </span>
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full appearance-none bg-transparent text-black outline-none"
          >
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </label>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function LabeledInput({
  label,
  placeholder,
  icon,
  value,
  onChange,
  type = "text",
  error,
  disabled = false,
}: {
  label: string;
  placeholder: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        className={`relative block rounded-md border px-3 pb-2 pt-1.5 ${
          error ? "border-red-500" : "border-gray-300"
        } ${disabled ? "bg-gray-50" : ""}`}
      >
        <span className="text-xs text-black">{label}</span>
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-gray-400">
            {icon}
          </span>
          <input
            type={type}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent text-black outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500"
          />
        </div>
      </label>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
