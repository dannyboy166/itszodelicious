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

  const str = (v: unknown) =>
    typeof v === "string" ? v.trim() : undefined;

  const patch = {
    date: str(body.date),
    name: str(body.name),
    productType: str(body.productType),
    quantity: str(body.quantity),
    flavours: str(body.flavours),
    contact: str(body.contact),
    notes: str(body.notes),
    fulfilment: str(body.fulfilment),
  };
  // Drop undefined keys so we only overwrite what was sent.
  const clean = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  );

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
