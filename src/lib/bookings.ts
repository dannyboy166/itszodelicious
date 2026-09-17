import { list, put, del } from "@vercel/blob";

// A single booking record. `date` is the pickup/delivery date in YYYY-MM-DD form
// so it groups cleanly onto a calendar day.
export type Booking = {
  id: string;
  date: string; // YYYY-MM-DD (pickup/delivery date — what the calendar groups by)
  name: string;
  productType: string;
  quantity?: string;
  flavours?: string;
  contact?: string; // email/phone combined for quick reference
  notes?: string;
  fulfilment?: string; // "Pickup" | "Delivery" | ""
  eventDate?: string; // the celebration date, if different from pickup
  // Product-specific details the customer entered on the order form:
  details?: { label: string; value: string }[];
  hasAttachment?: boolean; // customer uploaded an inspiration photo (in email)
  source: "order-form" | "manual";
  createdAt: string; // ISO timestamp
};

// Each booking is stored as its OWN blob at bookings/<id>.json. This is
// deliberately not a single shared JSON file: two orders arriving at nearly the
// same time would each read-modify-write that shared file and silently clobber
// one another. Separate files per booking means concurrent writes touch
// different objects and can't collide.
const PREFIX = "bookings/";
const pathFor = (id: string) => `${PREFIX}${id}.json`;

function newId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

async function readBlob(url: string): Promise<Booking | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as Booking;
    return data && typeof data.id === "string" ? data : null;
  } catch {
    return null;
  }
}

export async function getBookings(): Promise<Booking[]> {
  const { blobs } = await list({ prefix: PREFIX });
  const records = await Promise.all(blobs.map((b) => readBlob(b.url)));
  return records
    .filter((b): b is Booking => b !== null)
    // Sort by pickup date ascending so the list reads chronologically.
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function writeBooking(booking: Booking): Promise<void> {
  await put(pathFor(booking.id), JSON.stringify(booking), {
    access: "public",
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
    cacheControlMaxAge: 0,
  });
}

async function findById(id: string): Promise<{ url: string; booking: Booking } | null> {
  const { blobs } = await list({ prefix: pathFor(id), limit: 1 });
  if (blobs.length === 0) return null;
  const booking = await readBlob(blobs[0].url);
  return booking ? { url: blobs[0].url, booking } : null;
}

export async function addBooking(
  input: Omit<Booking, "id" | "createdAt">
): Promise<Booking> {
  const booking: Booking = {
    ...input,
    id: newId(),
    createdAt: new Date().toISOString(),
  };
  await writeBooking(booking); // its own new file — no read, no race
  return booking;
}

export async function updateBooking(
  id: string,
  patch: Partial<Omit<Booking, "id" | "createdAt">>
): Promise<Booking | null> {
  const found = await findById(id);
  if (!found) return null;
  const updated: Booking = { ...found.booking, ...patch, id, createdAt: found.booking.createdAt };
  await writeBooking(updated); // overwrites only this booking's file
  return updated;
}

export async function deleteBooking(id: string): Promise<boolean> {
  const found = await findById(id);
  if (!found) return false;
  await del(found.url);
  return true;
}
