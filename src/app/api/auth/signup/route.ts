import { NextResponse } from "next/server";
import { createSession, createUser } from "@/lib/db";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

export async function POST(req: Request) {
  const { username, password } = await req.json().catch(() => ({}));
  const name = (username || "").trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(name)) {
    return NextResponse.json({ error: "Username must be 3–20 letters, numbers, or underscores." }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  try {
    const user = createUser(name, password);
    const sid = createSession(user.id);
    const res = NextResponse.json({ username: user.username }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, sid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE });
    return res;
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 409 });
  }
}
