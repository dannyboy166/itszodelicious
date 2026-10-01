import { put, get } from "@vercel/blob";

// Zoe's availability overrides — days she's "Fully booked" or has "Limited
// space", each with an optional custom label shown to customers on the order
// form's date picker. Days not listed are simply open.
//
// Stored as ONE small blob (date → entry). Unlike bookings, only Zoe writes
// this (admin-only), so there's no concurrent-writer race to worry about, and
// it holds no customer PII, so it's safe to serve publicly via the API route.
export type AvailabilityStatus = "full" | "limited";

export type AvailabilityEntry = {
  status: AvailabilityStatus;
  note?: string; // custom label, e.g. "Away this weekend"
};

export type Availability = Record<string, AvailabilityEntry>; // YYYY-MM-DD → entry

const PATH = "availability.json";
const MAX_NOTE = 80;
export const MAX_RANGE_DAYS = 120;

export async function getAvailability(): Promise<Availability> {
  try {
    const res = await get(PATH, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return {};
    const data = JSON.parse(await new Response(res.stream).text());
    return data && typeof data === "object" ? (data as Availability) : {};
  } catch {
    return {};
  }
}

const isYmd = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

// Every YYYY-MM-DD from `from` to `to` inclusive (UTC arithmetic, so no DST
// off-by-one). Returns null for a bad or oversized range.
export function dateRange(from: string, to: string): string[] | null {
  if (!isYmd(from) || !isYmd(to)) return null;
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
  const days = Math.round((end - start) / 86_400_000) + 1;
  if (days > MAX_RANGE_DAYS) return null;
  return Array.from({ length: days }, (_, i) =>
    new Date(start + i * 86_400_000).toISOString().slice(0, 10)
  );
}

// Set (or clear, when status is "open") every date in the range, and drop
// entries from before today so the file doesn't grow forever.
export async function setAvailability(
  dates: string[],
  status: AvailabilityStatus | "open",
  note: string
): Promise<Availability> {
  const current = await getAvailability();
  const trimmedNote = note.trim().slice(0, MAX_NOTE);
  for (const d of dates) {
    if (status === "open") delete current[d];
    else current[d] = trimmedNote ? { status, note: trimmedNote } : { status };
  }
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  for (const d of Object.keys(current)) if (d < yesterday) delete current[d];

  await put(PATH, JSON.stringify(current), {
    access: "private",
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
    cacheControlMaxAge: 0,
  });
  return current;
}
