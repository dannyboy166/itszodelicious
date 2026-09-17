import { addBooking, getBookings } from "@/lib/bookings";
import { isAuthed } from "@/lib/auth";

// GET /api/bookings — list all bookings. Admin only.
export async function GET() {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const bookings = await getBookings();
  return Response.json({ ok: true, bookings });
}

// POST /api/bookings — create a booking.
// Public: called by the order form (auto-save) and by the admin panel (manual add).
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  const date = typeof body.date === "string" ? body.date.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!date || !name) {
    return Response.json(
      { ok: false, error: "Date and name are required" },
      { status: 400 }
    );
  }

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const source = body.source === "manual" ? "manual" : "order-form";

  // Product-specific detail rows: [{label, value}], keeping only filled ones.
  let details: { label: string; value: string }[] | undefined;
  if (Array.isArray(body.details)) {
    details = body.details
      .filter(
        (d): d is { label: string; value: string } =>
          !!d &&
          typeof d === "object" &&
          typeof (d as { label?: unknown }).label === "string" &&
          typeof (d as { value?: unknown }).value === "string"
      )
      .map((d) => ({ label: d.label.trim(), value: d.value.trim() }))
      .filter((d) => d.value);
    if (details.length === 0) details = undefined;
  }

  try {
    const booking = await addBooking({
      date,
      name,
      productType: str(body.productType),
      quantity: str(body.quantity),
      flavours: str(body.flavours),
      contact: str(body.contact),
      notes: str(body.notes),
      fulfilment: str(body.fulfilment),
      eventDate: str(body.eventDate) || undefined,
      details,
      hasAttachment: body.hasAttachment === true,
      source,
    });
    return Response.json({ ok: true, booking }, { status: 201 });
  } catch {
    return Response.json(
      { ok: false, error: "Could not save booking" },
      { status: 500 }
    );
  }
}
