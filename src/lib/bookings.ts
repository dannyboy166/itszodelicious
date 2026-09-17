import { list, put } from "@vercel/blob";

// A single booking record. `date` is the event/pickup date in YYYY-MM-DD form
// so it groups cleanly onto a calendar day.
export type Booking = {
  id: string;
  date: string; // YYYY-MM-DD (event or pickup date)
  name: string;
  productType: string;
  quantity?: string;
  flavours?: string;
  contact?: string; // email/phone combined for quick reference
  notes?: string;
  fulfilment?: string; // "Pickup" | "Delivery" | ""
  source: "order-form" | "manual";
  createdAt: string; // ISO timestamp
};

// All bookings live in one JSON blob. For a home baker's volume this is simple,
// cheap and easy to reason about. `allowOverwrite` lets us replace it in place.
const BLOB_PATH = "bookings/bookings.json";

async function readAll(): Promise<Booking[]> {
  // Find the current blob (its public URL varies, so we look it up by prefix).
  const { blobs } = await list({ prefix: BLOB_PATH, limit: 1 });
  if (blobs.length === 0) return [];
  const res = await fetch(blobs[0].url, { cache: "no-store" });
  if (!res.ok) return [];
  try {
    const data = (await res.json()) as Booking[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeAll(bookings: Booking[]): Promise<void> {
  await put(BLOB_PATH, JSON.stringify(bookings), {
    access: "public",
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
    cacheControlMaxAge: 0,
  });
}

export async function getBookings(): Promise<Booking[]> {
  const bookings = await readAll();
  // Sort by event date ascending so the calendar/list reads chronologically.
  return bookings.sort((a, b) => a.date.localeCompare(b.date));
}

export async function addBooking(
  input: Omit<Booking, "id" | "createdAt">
): Promise<Booking> {
  const bookings = await readAll();
  const booking: Booking = {
    ...input,
    id:
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now()}-${bookings.length}`,
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  await writeAll(bookings);
  return booking;
}

export async function updateBooking(
  id: string,
  patch: Partial<Omit<Booking, "id" | "createdAt">>
): Promise<Booking | null> {
  const bookings = await readAll();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  bookings[idx] = { ...bookings[idx], ...patch };
  await writeAll(bookings);
  return bookings[idx];
}

export async function deleteBooking(id: string): Promise<boolean> {
  const bookings = await readAll();
  const next = bookings.filter((b) => b.id !== id);
  if (next.length === bookings.length) return false;
  await writeAll(next);
  return true;
}
