"use client";

import { useEffect, useMemo, useState } from "react";

type Booking = {
  id: string;
  date: string;
  name: string;
  productType: string;
  quantity?: string;
  flavours?: string;
  contact?: string;
  notes?: string;
  fulfilment?: string;
  eventDate?: string;
  details?: { label: string; value: string }[];
  hasAttachment?: boolean;
  source: "order-form" | "manual";
  createdAt: string;
};

type AvailStatus = "full" | "limited";
type Availability = Record<string, { status: AvailStatus; note?: string }>;
type AvailDraft = { from: string; to: string; status: AvailStatus | "open"; note: string };

const AVAIL_LABEL = { full: "Fully booked", limited: "Limited space" } as const;

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Local YYYY-MM-DD for a given date (avoids UTC off-by-one from toISOString).
function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function prettyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type Draft = {
  date: string;
  name: string;
  productType: string;
  quantity: string;
  flavours: string;
  contact: string;
  fulfilment: string;
  notes: string;
};

const emptyDraft = (date: string): Draft => ({
  date,
  name: "",
  productType: "",
  quantity: "",
  flavours: "",
  contact: "",
  fulfilment: "",
  notes: "",
});

export default function AdminClient() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [availability, setAvailability] = useState<Availability>({});
  const [availDraft, setAvailDraft] = useState<AvailDraft | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [res, availRes] = await Promise.all([
        fetch("/api/bookings", { cache: "no-store" }),
        fetch("/api/availability", { cache: "no-store" }),
      ]);
      const data = await res.json();
      if (data.ok) setBookings(data.bookings);
      const avail = await availRes.json().catch(() => ({}));
      if (avail.ok) setAvailability(avail.availability);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const byDate = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const b of bookings) {
      const arr = map.get(b.date) ?? [];
      arr.push(b);
      map.set(b.date, arr);
    }
    return map;
  }, [bookings]);

  // Build the calendar grid (Mon-first).
  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Mon=0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(ymd(new Date(year, month, d)));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [year, month]);

  const changeMonth = (delta: number) => {
    const m = month + delta;
    if (m < 0) { setMonth(11); setYear((y) => y - 1); }
    else if (m > 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth(m);
    setSelected(null);
  };

  const selectedBookings = selected ? byDate.get(selected) ?? [] : [];
  const todayIso = ymd(today);

  const startAdd = (date: string) => {
    setEditing(null);
    setDraft(emptyDraft(date));
  };

  const startEdit = (b: Booking) => {
    setEditing(b);
    setDraft({
      date: b.date,
      name: b.name,
      productType: b.productType ?? "",
      quantity: b.quantity ?? "",
      flavours: b.flavours ?? "",
      contact: b.contact ?? "",
      fulfilment: b.fulfilment ?? "",
      notes: b.notes ?? "",
    });
  };

  // Merge a booking into local state by id (replace if present, else add). Used
  // for optimistic updates: Vercel Blob's list() is briefly stale after a write,
  // so we trust the API's returned record immediately rather than a re-list that
  // might momentarily "lose" a just-saved booking (which would tempt a re-save).
  const upsertLocal = (b: Booking) =>
    setBookings((prev) => {
      const next = prev.filter((x) => x.id !== b.id);
      next.push(b);
      return next.sort((a, c) => a.date.localeCompare(c.date));
    });

  const saveDraft = async () => {
    if (!draft || !draft.name.trim() || !draft.date) return;
    setSaving(true);
    try {
      let res: Response;
      if (editing) {
        res = await fetch(`/api/bookings/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
      } else {
        res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...draft, source: "manual" }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        alert(data.error || "Could not save. Please try again.");
        return;
      }
      if (data.booking) upsertLocal(data.booking); // optimistic, no stale re-list
      setSelected(draft.date);
      setDraft(null);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b: Booking) => {
    if (!confirm(`Delete ${b.name}'s booking?`)) return;
    const res = await fetch(`/api/bookings/${b.id}`, { method: "DELETE" });
    if (!res.ok) {
      alert("Could not delete. Please try again.");
      return;
    }
    // Remove locally right away so a stale list() can't resurrect it.
    setBookings((prev) => prev.filter((x) => x.id !== b.id));
  };

  const startAvail = (date: string) => {
    const current = availability[date];
    setAvailDraft({
      from: date,
      to: date,
      status: current?.status ?? "full",
      note: current?.note ?? "",
    });
  };

  const saveAvail = async () => {
    if (!availDraft || !availDraft.from) return;
    setSaving(true);
    try {
      const res = await fetch("/api/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(availDraft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        alert(data.error || "Could not save. Please try again.");
        return;
      }
      setAvailability(data.availability);
      setAvailDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.reload();
  };

  const field =
    "w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors text-dark text-sm";

  return (
    <div className="min-h-[80vh] bg-cream py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl tracking-wider text-dark">
              BOOKINGS
            </h1>
            <p className="text-dark/50 text-sm">
              {bookings.length} total · orders land here automatically
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => startAvail(selected ?? todayIso)}
              className="text-sm bg-white border border-gray-200 text-dark px-4 py-2 rounded-full font-medium hover:border-primary hover:text-primary transition-colors"
            >
              Block out dates
            </button>
            <button
              onClick={logout}
              className="text-sm text-dark/50 hover:text-primary transition-colors"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Calendar card */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="w-9 h-9 rounded-full hover:bg-light-pink text-dark grid place-items-center transition-colors"
            >
              ‹
            </button>
            <h2 className="font-serif text-lg tracking-wide text-dark">
              {MONTHS[month]} {year}
            </h2>
            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="w-9 h-9 rounded-full hover:bg-light-pink text-dark grid place-items-center transition-colors"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-1">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-medium text-dark/40 py-1"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {cells.map((iso, i) => {
              if (!iso) return <div key={i} />;
              const day = Number(iso.split("-")[2]);
              const count = byDate.get(iso)?.length ?? 0;
              const isToday = iso === todayIso;
              const isSelected = iso === selected;
              const avail = availability[iso]?.status;
              return (
                <button
                  key={iso}
                  onClick={() => setSelected(isSelected ? null : iso)}
                  className={[
                    "aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-colors relative",
                    isSelected
                      ? "bg-primary text-white"
                      : avail === "full"
                        ? "bg-gray-200 text-dark/50 hover:bg-gray-300"
                        : avail === "limited"
                          ? "bg-gold/20 text-dark hover:bg-gold/30"
                          : count > 0
                            ? "bg-light-pink text-dark hover:bg-primary/20"
                            : "hover:bg-gray-100 text-dark/70",
                    isToday && !isSelected ? "ring-2 ring-gold" : "",
                  ].join(" ")}
                >
                  <span className={isToday ? "font-bold" : ""}>{day}</span>
                  {count > 0 && (
                    <span
                      className={[
                        "mt-0.5 text-[10px] leading-none px-1.5 py-0.5 rounded-full",
                        isSelected
                          ? "bg-white/25 text-white"
                          : "bg-primary text-white",
                      ].join(" ")}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-4 text-xs text-dark/50">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-light-pink" /> Has bookings
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gold/20" /> {AVAIL_LABEL.limited}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gray-200" /> {AVAIL_LABEL.full}
            </span>
          </div>

          {loading && (
            <p className="text-center text-dark/40 text-sm mt-4">Loading…</p>
          )}
        </div>

        {/* Selected day panel */}
        {selected && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm mt-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg tracking-wide text-dark">
                {prettyDate(selected)}
              </h3>
              <button
                onClick={() => startAdd(selected)}
                className="text-sm bg-primary text-white px-4 py-2 rounded-full font-medium hover:bg-primary-dark transition-colors"
              >
                + Add booking
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 bg-cream rounded-2xl px-4 py-3 mb-4">
              <p className="text-sm text-dark/70">
                Customers see:{" "}
                <span className="font-medium text-dark">
                  {availability[selected]
                    ? availability[selected].note ||
                      AVAIL_LABEL[availability[selected].status]
                    : "Available"}
                </span>
              </p>
              <button
                onClick={() => startAvail(selected)}
                className="text-xs text-dark/50 hover:text-primary shrink-0"
              >
                Change
              </button>
            </div>

            {selectedBookings.length === 0 ? (
              <p className="text-dark/40 text-sm">No bookings on this day.</p>
            ) : (
              <ul className="space-y-3">
                {selectedBookings.map((b) => (
                  <li
                    key={b.id}
                    className="border border-gray-100 rounded-2xl p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-dark">
                          {b.name}
                          {b.source === "order-form" && (
                            <span className="ml-2 text-[10px] uppercase tracking-wide bg-gold/20 text-gold-dark px-1.5 py-0.5 rounded-full align-middle">
                              from website
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-dark/60">
                          {[b.productType, b.quantity && `×${b.quantity}`, b.fulfilment]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        {b.flavours && (
                          <p className="text-sm text-dark/50">🧁 {b.flavours}</p>
                        )}
                        {b.contact && (
                          <p className="text-sm text-dark/50">✉️ {b.contact}</p>
                        )}
                        {b.eventDate && (
                          <p className="text-sm text-dark/50">
                            🎉 Event: {prettyDate(b.eventDate)}
                          </p>
                        )}
                        {b.details && b.details.length > 0 && (
                          <ul className="text-sm text-dark/50 mt-1 space-y-0.5">
                            {b.details.map((d, i) => (
                              <li key={i}>
                                <span className="text-dark/40">{d.label}:</span>{" "}
                                {d.value}
                              </li>
                            ))}
                          </ul>
                        )}
                        {b.hasAttachment && (
                          <p className="text-sm text-gold-dark mt-1">
                            📎 Inspiration photo attached — see email
                          </p>
                        )}
                        {b.notes && (
                          <p className="text-sm text-dark/50 mt-1">📝 {b.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => startEdit(b)}
                          className="text-xs text-dark/50 hover:text-primary px-2 py-1"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => remove(b)}
                          className="text-xs text-dark/50 hover:text-red-500 px-2 py-1"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Availability modal */}
      {availDraft && (
        <div
          className="fixed inset-0 bg-dark/40 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => setAvailDraft(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-lg tracking-wide text-dark mb-1">
              Availability
            </h3>
            <p className="text-sm text-dark/50 mb-4">
              Customers see this on the order form when picking a date.
            </p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    From
                  </label>
                  <input
                    type="date"
                    value={availDraft.from}
                    onChange={(e) => {
                      const from = e.target.value;
                      setAvailDraft({
                        ...availDraft,
                        from,
                        to: availDraft.to < from ? from : availDraft.to,
                      });
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    To
                  </label>
                  <input
                    type="date"
                    value={availDraft.to}
                    min={availDraft.from}
                    onChange={(e) =>
                      setAvailDraft({ ...availDraft, to: e.target.value })
                    }
                    className={field}
                  />
                </div>
              </div>
              <div>
                <span className="block text-xs font-medium text-dark/60 mb-1">
                  Show as
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["full", AVAIL_LABEL.full],
                      ["limited", AVAIL_LABEL.limited],
                      ["open", "Available"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAvailDraft({ ...availDraft, status: value })}
                      className={[
                        "py-2 rounded-xl text-sm border transition-colors",
                        availDraft.status === value
                          ? "bg-primary border-primary text-white"
                          : "border-gray-200 text-dark/70 hover:border-primary",
                      ].join(" ")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {availDraft.status !== "open" && (
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    Custom message (optional)
                  </label>
                  <input
                    value={availDraft.note}
                    maxLength={80}
                    onChange={(e) =>
                      setAvailDraft({ ...availDraft, note: e.target.value })
                    }
                    className={field}
                    placeholder={AVAIL_LABEL[availDraft.status]}
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setAvailDraft(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-dark/60 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveAvail}
                disabled={saving || !availDraft.from}
                className="flex-1 py-2.5 rounded-full bg-primary text-white font-medium hover:bg-primary-dark transition-colors disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / edit modal */}
      {draft && (
        <div
          className="fixed inset-0 bg-dark/40 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => setDraft(null)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-lg tracking-wide text-dark mb-4">
              {editing ? "Edit booking" : "New booking"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-dark/60 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-dark/60 mb-1">
                  Customer name *
                </label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className={field}
                  placeholder="Name"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    Product
                  </label>
                  <input
                    value={draft.productType}
                    onChange={(e) =>
                      setDraft({ ...draft, productType: e.target.value })
                    }
                    className={field}
                    placeholder="Cupcakes"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    Quantity
                  </label>
                  <input
                    value={draft.quantity}
                    onChange={(e) =>
                      setDraft({ ...draft, quantity: e.target.value })
                    }
                    className={field}
                    placeholder="12"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-dark/60 mb-1">
                  Flavours
                </label>
                <input
                  value={draft.flavours}
                  onChange={(e) =>
                    setDraft({ ...draft, flavours: e.target.value })
                  }
                  className={field}
                  placeholder="Vanilla, Chocolate"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    Contact
                  </label>
                  <input
                    value={draft.contact}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: e.target.value })
                    }
                    className={field}
                    placeholder="email / phone"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark/60 mb-1">
                    Pickup / Delivery
                  </label>
                  <input
                    value={draft.fulfilment}
                    onChange={(e) =>
                      setDraft({ ...draft, fulfilment: e.target.value })
                    }
                    className={field}
                    placeholder="Pickup"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-dark/60 mb-1">
                  Notes
                </label>
                <textarea
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  rows={2}
                  className={field + " resize-none"}
                  placeholder="Anything else…"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setDraft(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-dark/60 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveDraft}
                disabled={saving || !draft.name.trim()}
                className="flex-1 py-2.5 rounded-full bg-primary text-white font-medium hover:bg-primary-dark transition-colors disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
