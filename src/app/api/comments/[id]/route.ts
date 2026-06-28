import { NextResponse } from "next/server";
import { deleteComment, editComment, getComment } from "@/lib/db";
import { currentUser } from "@/lib/auth";

async function owned(id: string) {
  const user = await currentUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in." }, { status: 401 }) };
  const comment = getComment(id);
  if (!comment) return { error: NextResponse.json({ error: "Not found." }, { status: 404 }) };
  if (comment.user_id !== user.id) return { error: NextResponse.json({ error: "Not your comment." }, { status: 403 }) };
  return { user, comment };
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  const body = await req.json().catch(() => ({}));
  const text = (body.body || "").trim();
  if (!text) return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
  return NextResponse.json(editComment(id, text));
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  deleteComment(id);
  return NextResponse.json({ ok: true });
}
