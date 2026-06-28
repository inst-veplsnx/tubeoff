import { NextResponse } from "next/server";
import { authenticate, createSession } from "@/lib/db";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

export async function POST(req: Request) {
  const { username, password } = await req.json().catch(() => ({}));
  const user = authenticate((username || "").trim(), password || "");
  if (!user) return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
  const sid = createSession(user.id);
  const res = NextResponse.json({ username: user.username });
  res.cookies.set(SESSION_COOKIE, sid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE });
  return res;
}
