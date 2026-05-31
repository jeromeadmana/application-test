export type DistanceResult = { distance: string; duration: string };

export async function getDistance(
  origin: string,
  destination: string
): Promise<DistanceResult> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY is not set in .env.local");

  const url =
    "https://maps.googleapis.com/maps/api/distancematrix/json" +
    `?origins=${encodeURIComponent(origin)}` +
    `&destinations=${encodeURIComponent(destination)}` +
    `&units=imperial&key=${key}`;

  const res = await fetch(url);
  const data = await res.json();
  const el = data?.rows?.[0]?.elements?.[0];

  if (data.status !== "OK" || !el || el.status !== "OK") {
    throw new Error(
      el?.status || data.error_message || data.status || "Distance lookup failed"
    );
  }

  return { distance: el.distance.text, duration: el.duration.text };
}
