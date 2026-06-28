import { NextResponse } from "next/server";
import { addComment, getVideo, listThreads } from "@/lib/db";
import { currentViewer } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sort = new URL(req.url).searchParams.get("sort") === "new" ? "new" : "top";
  return NextResponse.json(listThreads(id, sort));
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer) return NextResponse.json({ error: "Sign in to comment." }, { status: 401 });
  const { id } = await params;
  if (!getVideo(id)) return NextResponse.json({ error: "Video not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const text = (body.body || "").trim();
  if (!text) return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
  const comment = addComment({
    videoId: id,
    author: viewer.channel.name,
    body: text,
    userId: viewer.user.id,
    parentId: body.parentId || null,
  });
  return NextResponse.json(comment, { status: 201 });
}
