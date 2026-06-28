import { NextResponse } from "next/server";
import { deletePlaylist, getPlaylist, renamePlaylist } from "@/lib/db";
import { currentUser } from "@/lib/auth";

async function owned(id: string) {
  const user = await currentUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in." }, { status: 401 }) };
  const playlist = getPlaylist(id);
  if (!playlist) return { error: NextResponse.json({ error: "Not found." }, { status: 404 }) };
  if (playlist.user_id !== user.id) return { error: NextResponse.json({ error: "Not yours." }, { status: 403 }) };
  return { playlist };
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  const body = await req.json().catch(() => ({}));
  const title = (body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
  renamePlaylist(id, title);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  deletePlaylist(id);
  return NextResponse.json({ ok: true });
}
