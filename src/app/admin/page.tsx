import type { Metadata } from "next";
import { isAuthed } from "@/lib/auth";
import AdminClient from "./AdminClient";
import LoginClient from "./LoginClient";

// Keep the admin panel out of Google entirely.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Auth depends on the request cookie, so this route is always dynamic.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAuthed();
  const configured = Boolean(process.env.ADMIN_PASSWORD);

  if (!authed) {
    return <LoginClient configured={configured} />;
  }
  return <AdminClient />;
}
