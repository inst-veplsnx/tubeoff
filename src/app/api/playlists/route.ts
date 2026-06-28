import { NextResponse } from "next/server";
import { createPlaylist, listPlaylists } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import type { Visibility } from "@/lib/types";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  return NextResponse.json(listPlaylists(user.id));
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const title = (body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
  const visibility: Visibility = ["public", "unlisted", "private"].includes(body.visibility) ? body.visibility : "public";
  return NextResponse.json(createPlaylist(user.id, title, visibility), { status: 201 });
}
