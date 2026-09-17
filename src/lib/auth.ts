import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

// Single-owner admin auth. The site has one user (Zoe), so a shared password
// held in the ADMIN_PASSWORD env var is the right level of complexity.
//
// On login we set an httpOnly cookie whose value is an HMAC derived from the
// password. Because the token is keyed by the secret password, it can't be
// forged by anyone who doesn't know it — and we never store the password
// itself in the cookie.

const COOKIE_NAME = "zo_admin";
const TOKEN_SUBJECT = "zo-admin-v1";

function secret(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function makeToken(): string {
  return createHmac("sha256", secret()).update(TOKEN_SUBJECT).digest("hex");
}

export const AUTH_COOKIE = COOKIE_NAME;

export function checkPassword(candidate: string): boolean {
  const expected = secret();
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAuthed(): Promise<boolean> {
  if (!secret()) return false;
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = makeToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
