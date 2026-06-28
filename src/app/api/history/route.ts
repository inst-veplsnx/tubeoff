import { NextResponse } from "next/server";
import { clearHistory } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function DELETE() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  clearHistory(user.id);
  return NextResponse.json({ ok: true });
}
