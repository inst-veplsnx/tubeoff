import { NextResponse } from "next/server";
import { getVideo, setReaction } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to react." }, { status: 401 });
  const { id } = await params;
  const { kind } = await req.json().catch(() => ({}));
  if (kind !== "like" && kind !== "dislike") {
    return NextResponse.json({ error: "kind must be 'like' or 'dislike'." }, { status: 400 });
  }
  if (!getVideo(id)) return NextResponse.json({ error: "Video not found." }, { status: 404 });
  const reaction = setReaction(user.id, id, kind);
  const v = getVideo(id);
  return NextResponse.json({ reaction, likes: v?.likes ?? 0, dislikes: v?.dislikes ?? 0 });
}
