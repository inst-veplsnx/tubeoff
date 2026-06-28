import { NextResponse } from "next/server";
import { deleteVideo, getVideo, updateVideo } from "@/lib/db";
import { currentViewer } from "@/lib/auth";
import type { Visibility } from "@/lib/types";

async function owned(id: string) {
  const viewer = await currentViewer();
  if (!viewer) return { error: NextResponse.json({ error: "Sign in." }, { status: 401 }) };
  const video = getVideo(id);
  if (!video) return { error: NextResponse.json({ error: "Not found." }, { status: 404 }) };
  if (video.channel_id !== viewer.channel.id) {
    return { error: NextResponse.json({ error: "Not your video." }, { status: 403 }) };
  }
  return { viewer, video };
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = getVideo(id);
  if (!video) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(video);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  const body = await req.json().catch(() => ({}));
  const visibility = ["public", "unlisted", "private"].includes(body.visibility)
    ? (body.visibility as Visibility)
    : undefined;
  updateVideo(id, {
    title: typeof body.title === "string" && body.title.trim() ? body.title.trim() : undefined,
    description: typeof body.description === "string" ? body.description : undefined,
    category: typeof body.category === "string" ? body.category : undefined,
    tags: typeof body.tags === "string" ? body.tags : undefined,
    visibility,
  });
  return NextResponse.json(getVideo(id));
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await owned(id);
  if (check.error) return check.error;
  deleteVideo(id);
  return NextResponse.json({ ok: true });
}
