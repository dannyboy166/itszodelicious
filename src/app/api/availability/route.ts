import {
  getAvailability,
  setAvailability,
  dateRange,
  MAX_RANGE_DAYS,
} from "@/lib/availability";
import { isAuthed } from "@/lib/auth";

// GET /api/availability — Zoe's fully-booked / limited days.
// Public: the order form's date picker reads it. Contains no customer data.
export async function GET() {
  const availability = await getAvailability();
  return Response.json(
    { ok: true, availability },
    { headers: { "Cache-Control": "no-store" } }
  );
}

// PUT /api/availability — mark a date range. Admin only.
// Body: { from, to?, status: "full" | "limited" | "open", note? }
export async function PUT(request: Request) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const from = str(body.from);
  const to = str(body.to) || from;
  const status = body.status;
  if (status !== "full" && status !== "limited" && status !== "open") {
    return Response.json({ ok: false, error: "Invalid status" }, { status: 400 });
  }

  const dates = dateRange(from, to);
  if (!dates) {
    return Response.json(
      {
        ok: false,
        error: `Pick a valid start and end date (up to ${MAX_RANGE_DAYS} days).`,
      },
      { status: 400 }
    );
  }

  try {
    const availability = await setAvailability(dates, status, str(body.note));
    return Response.json({ ok: true, availability });
  } catch {
    return Response.json(
      { ok: false, error: "Could not save availability" },
      { status: 500 }
    );
  }
}
