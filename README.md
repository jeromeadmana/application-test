# ExampleIQ — Ride Booking Form

A single-page ride-booking form built with Next.js. Enter a trip, validate the
details, recognize returning customers by phone, and confirm with live
distance + travel time from Google Maps.

## Features

- **Matches the layout** — One-way/Hourly, Pickup (date/time + location), Drop off, Contact, passengers.
- **Responsive** — single column on mobile, two columns on larger screens.
- **Input validation** — date, time, pickup, drop-off, phone, name/email, passengers, with inline errors.
- **Google Maps distance + travel time** — computed server-side via the Distance Matrix API, shown on the confirmation page.
- **Phone recognition** — known numbers are greeted by first name and auto-filled; unknown numbers are asked for first name, last name, and email, then saved.
- **Mock API** — submit persists to a JSON store and the confirmation page reads it back.

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- [lucide-react](https://lucide.dev/) icons, [country-flag-icons](https://www.npmjs.com/package/country-flag-icons) flags
- JSON file store (no database)

## Getting started

### 1. Install

```bash
npm install
```

### 2. Add a Google Maps API key

Create `.env.local` in the project root:

```bash
GOOGLE_MAPS_API_KEY=your_key_here
```

Enable the **Distance Matrix API** (and Billing) for the project in the
[Google Cloud Console](https://console.cloud.google.com/). Without a key the
form still works — the confirmation page just shows a distance error instead of
the mileage.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

1. Fill in the form and press **Continue**. Inputs are validated client-side.
2. The form `POST`s to `/api/bookings`, which saves the booking (and the
   customer, keyed by phone) and returns a reference id.
3. You're redirected to `/confirm/[id]`, which fetches `/api/bookings/[id]` —
   the booking enriched with distance and travel time.

Returning to the form and entering the same number again greets the customer by
name and pre-fills their details.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/bookings` | Create a booking, upsert the customer |
| `GET` | `/api/bookings` | List bookings |
| `GET` | `/api/bookings/[id]` | Get a booking + distance/travel time |
| `GET` | `/api/customers?phone=` | Look up a customer by phone |

## Project structure

```
src/
  app/
    page.tsx                 # the booking form
    confirm/[id]/            # confirmation page (server wrapper + client view)
    api/                     # bookings + customers routes
  lib/
    store.ts                 # JSON file store (bookings + customers)
    distance.ts              # Google Distance Matrix call
    phone.ts                 # phone normalization
    types.ts                 # shared types
  data/
    addresses.json           # mock pickup / drop-off addresses
    mock.json                # seed for the store
  instrumentation.ts         # resets the store on each server start
```

## Notes

- **Fresh data each run.** The store file (`db.json`) is deleted on every server
  start and re-seeded from `src/data/mock.json`, so each run begins empty.
- **Phone numbers.** US and Canada use `+1`, Australia uses `+61`. Numbers are
  normalized (digits only, leading US `1` dropped) so formatting doesn't matter.
- **Addresses.** Pickup and drop-off lists in `src/data/addresses.json` are
  disjoint — an address never appears in both.

## Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build
npm run start   # run the production build
npm run lint    # eslint
```
