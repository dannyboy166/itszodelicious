"use client";

import { useState } from "react";

export default function LoginClient({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Incorrect password");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-cream px-4 py-20">
      <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-sm">
        <h1 className="font-serif text-2xl tracking-wider text-dark text-center mb-2">
          ZOE&apos;S CALENDAR
        </h1>
        <div className="w-12 h-0.5 bg-gold mx-auto mb-6" />

        {!configured ? (
          <p className="text-sm text-dark/60 text-center">
            The admin password hasn&apos;t been set up yet. Ask Daniel to set the{" "}
            <code className="text-primary">ADMIN_PASSWORD</code> before logging in.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-dark mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors text-dark"
                placeholder="Enter your password"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full bg-primary text-white py-3 rounded-full font-semibold hover:bg-primary-dark transition-colors disabled:opacity-60"
            >
              {sending ? "Checking..." : "Log in"}
            </button>
            {error && (
              <p className="text-center text-sm text-red-500">{error}</p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
