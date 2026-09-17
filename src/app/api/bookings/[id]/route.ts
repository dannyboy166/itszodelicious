import { updateBooking, deleteBooking } from "@/lib/bookings";
import { isAuthed } from "@/lib/auth";

// PATCH /api/bookings/[id] — edit a booking. Admin only.
export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/bookings/[id]">
) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  // Only apply keys the client actually sent (typeof string). An empty string
  // is a deliberate "clear this field", so we keep it — we must NOT treat
  // "" the same as "absent", or Zoe could never clear a wrong phone/flavour.
  const editable = [
    "date",
    "name",
    "productType",
    "quantity",
    "flavours",
    "contact",
    "notes",
    "fulfilment",
    "eventDate",
  ] as const;

  const clean: Record<string, string> = {};
  for (const key of editable) {
    const v = body[key];
    if (typeof v === "string") clean[key] = v.trim();
  }

  // Date and name are required — reject an edit that would blank them out.
  if ("date" in clean && !clean.date) {
    return Response.json({ ok: false, error: "Date is required" }, { status: 400 });
  }
  if ("name" in clean && !clean.name) {
    return Response.json({ ok: false, error: "Name is required" }, { status: 400 });
  }

  const updated = await updateBooking(id, clean);
  if (!updated) {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  return Response.json({ ok: true, booking: updated });
}

// DELETE /api/bookings/[id] — remove a booking. Admin only.
export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/bookings/[id]">
) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const ok = await deleteBooking(id);
  if (!ok) {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
