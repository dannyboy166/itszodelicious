"use client";

import { useEffect, useMemo, useState } from "react";

type Entry = { status: "full" | "limited"; note?: string };

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DEFAULT_LABEL = { full: "Fully booked", limited: "Limited space" } as const;

// Local YYYY-MM-DD (avoids UTC off-by-one from toISOString).
function ymd(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function prettyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    // Only spell out the year when it isn't this year.
    year: y === new Date().getFullYear() ? undefined : "numeric",
  });
}

// Date picker for the order form that shows Zoe's availability: fully-booked
// days can't be picked, limited days are flagged. Submits as a normal form
// field via a hidden input, so FormSubmit + the calendar auto-save are unchanged.
export default function AvailabilityDatePicker({
  name,
  id,
}: {
  name: string;
  id: string;
}) {
  const today = new Date();
  const todayIso = ymd(today);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [value, setValue] = useState("");
  const [availability, setAvailability] = useState<Record<string, Entry>>({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/availability", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => d.ok && setAvailability(d.availability))
      .catch(() => {}); // no availability data = every day shows as open
  }, []);

  const cells = useMemo(() => {
    const startOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: (string | null)[] = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(ymd(new Date(year, month, d)));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [year, month]);

  const atCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  const changeMonth = (delta: number) => {
    const m = month + delta;
    if (m < 0) { setMonth(11); setYear((y) => y - 1); }
    else if (m > 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth(m);
  };

  const pick = (iso: string) => {
    const entry = availability[iso];
    if (entry?.status === "full") {
      setMessage(
        `Sorry, ${prettyDate(iso)} is unavailable${entry.note ? ` (${entry.note})` : ""}. Please choose another day.`
      );
      return;
    }
    setValue(iso);
    setMessage("");
    setOpen(false);
  };

  const selectedEntry = value ? availability[value] : undefined;

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors text-left flex items-center justify-between"
      >
        <span className={value ? "text-dark" : "text-dark/40"}>
          {value ? prettyDate(value) : "Choose a date"}
        </span>
        <svg aria-hidden="true" className="w-5 h-5 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {selectedEntry?.status === "limited" && !open && (
        <p className="mt-2 text-sm text-gold-dark">
          {selectedEntry.note || DEFAULT_LABEL.limited} on this day — Zoe will
          confirm if she can fit your order in.
        </p>
      )}

      {open && (
        <div className="mt-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              disabled={atCurrentMonth}
              aria-label="Previous month"
              className="w-8 h-8 rounded-full hover:bg-light-pink text-dark grid place-items-center transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
            >
              ‹
            </button>
            <span className="font-medium text-dark text-sm">
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="w-8 h-8 rounded-full hover:bg-light-pink text-dark grid place-items-center transition-colors"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((d, i) => (
              <div key={i} className="text-center text-xs text-dark/40 py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((iso, i) => {
              if (!iso) return <div key={i} />;
              const day = Number(iso.split("-")[2]);
              const past = iso < todayIso;
              const entry = availability[iso];
              const isSelected = iso === value;
              const label = entry ? entry.note || DEFAULT_LABEL[entry.status] : "";
              return (
                <button
                  type="button"
                  key={iso}
                  disabled={past}
                  onClick={() => pick(iso)}
                  title={label || undefined}
                  aria-label={`${prettyDate(iso)}${label ? ` — ${label}` : ""}`}
                  className={[
                    "aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-colors",
                    past
                      ? "text-dark/20 cursor-not-allowed"
                      : isSelected
                        ? "bg-primary-deep text-white"
                        : entry?.status === "full"
                          ? "bg-gray-100 text-dark/30 line-through cursor-not-allowed"
                          : entry?.status === "limited"
                            ? "bg-gold/15 text-dark hover:bg-gold/30"
                            : "text-dark hover:bg-light-pink",
                  ].join(" ")}
                >
                  {day}
                  {!past && entry?.status === "limited" && !isSelected && (
                    <span className="w-1 h-1 rounded-full bg-gold-dark mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {message && (
            <p className="mt-3 text-sm text-primary-dark">{message}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dark/50">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gray-100" /> {DEFAULT_LABEL.full}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gold/15" /> {DEFAULT_LABEL.limited}
            </span>
            {value && (
              <button
                type="button"
                onClick={() => { setValue(""); setOpen(false); }}
                className="ml-auto text-dark/50 hover:text-primary"
              >
                Clear date
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
