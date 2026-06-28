import { NextRequest, NextResponse } from "next/server";
import { createVideo, listVideos, notifyNewVideo } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentViewer } from "@/lib/auth";
import type { Visibility } from "@/lib/types";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || undefined;
  const category = req.nextUrl.searchParams.get("category") || undefined;
  return NextResponse.json(await refreshList(listVideos({ q, category })));
}

export async function POST(req: NextRequest) {
  const viewer = await currentViewer();
  if (!viewer) return NextResponse.json({ error: "Sign in to upload." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const title = (body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

  const common = {
    channelId: viewer.channel.id,
    title,
    description: body.description || "",
    category: body.category || "Other",
    tags: body.tags || "",
    visibility: (["public", "unlisted", "private"].includes(body.visibility) ? body.visibility : "public") as Visibility,
  };

  let video;
  if (body.uploadId) {
    video = createVideo({ ...common, muxUploadId: body.uploadId, status: "preparing" });
  } else if (body.src) {
    video = createVideo({ ...common, src: body.src, thumbnail: body.thumbnail || null, status: "ready" });
  } else {
    return NextResponse.json({ error: "Provide an uploaded file (uploadId) or a video URL (src)." }, { status: 400 });
  }

  if (video.visibility === "public") notifyNewVideo(viewer.channel.id, video.id);
  return NextResponse.json(video, { status: 201 });
}
