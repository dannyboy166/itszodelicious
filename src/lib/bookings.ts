import { list, put, del, get } from "@vercel/blob";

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
//
// Blobs are PRIVATE — they hold customer PII (name/email/phone). Reads go
// through the authenticated `get()` API using the store's RW token, so the raw
// blob URLs are NOT publicly fetchable. All access is gated by the admin auth
// on the API routes.
const PREFIX = "bookings/";
const pathFor = (id: string) => `${PREFIX}${id}.json`;

// Guard field sizes so a malicious/oversized public POST can't bloat storage.
const MAX_FIELD = 1000;
const MAX_DETAILS = 20;
const cap = (s: string) => (s.length > MAX_FIELD ? s.slice(0, MAX_FIELD) : s);

function sanitize(
  input: Omit<Booking, "id" | "createdAt">
): Omit<Booking, "id" | "createdAt"> {
  const details = (input.details ?? [])
    .slice(0, MAX_DETAILS)
    .map((d) => ({ label: cap(String(d.label ?? "")), value: cap(String(d.value ?? "")) }))
    .filter((d) => d.value);
  return {
    date: cap(input.date),
    name: cap(input.name),
    productType: cap(input.productType ?? ""),
    quantity: cap(input.quantity ?? ""),
    flavours: cap(input.flavours ?? ""),
    contact: cap(input.contact ?? ""),
    notes: cap(input.notes ?? ""),
    fulfilment: cap(input.fulfilment ?? ""),
    eventDate: input.eventDate ? cap(input.eventDate) : undefined,
    details: details.length ? details : undefined,
    hasAttachment: input.hasAttachment === true,
    source: input.source,
  };
}

function newId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

// Read one private blob's JSON content via the authenticated get() API.
async function readBooking(pathname: string): Promise<Booking | null> {
  try {
    const res = await get(pathname, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    const data = JSON.parse(text) as Booking;
    return data && typeof data.id === "string" ? data : null;
  } catch {
    return null;
  }
}

export async function getBookings(): Promise<Booking[]> {
  const { blobs } = await list({ prefix: PREFIX });
  const records = await Promise.all(blobs.map((b) => readBooking(b.pathname)));
  return records
    .filter((b): b is Booking => b !== null)
    // Sort by pickup date ascending so the list reads chronologically.
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function writeBooking(booking: Booking): Promise<void> {
  await put(pathFor(booking.id), JSON.stringify(booking), {
    access: "private",
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
    cacheControlMaxAge: 0,
  });
}

export async function addBooking(
  input: Omit<Booking, "id" | "createdAt">
): Promise<Booking> {
  const booking: Booking = {
    ...sanitize(input),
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
  const existing = await readBooking(pathFor(id));
  if (!existing) return null;
  const merged: Booking = { ...existing, ...patch, id, createdAt: existing.createdAt };
  await writeBooking(merged); // overwrites only this booking's file
  return merged;
}

export async function deleteBooking(id: string): Promise<boolean> {
  const existing = await readBooking(pathFor(id));
  if (!existing) return false;
  await del(pathFor(id));
  return true;
}
