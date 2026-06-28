import { NextResponse } from "next/server";
import { getComment, toggleCommentLike } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to like." }, { status: 401 });
  const { id } = await params;
  if (!getComment(id)) return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  return NextResponse.json(toggleCommentLike(user.id, id));
}
