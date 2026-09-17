import { cookies } from "next/headers";
import { checkPassword, makeToken, AUTH_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  let password = "";
  try {
    const body = await request.json();
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  if (!checkPassword(password)) {
    return Response.json(
      { ok: false, error: "Incorrect password" },
      { status: 401 }
    );
  }

  const store = await cookies();
  store.set(AUTH_COOKIE, makeToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return Response.json({ ok: true });
}

export async function DELETE() {
  const store = await cookies();
  store.set(AUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return Response.json({ ok: true });
}
