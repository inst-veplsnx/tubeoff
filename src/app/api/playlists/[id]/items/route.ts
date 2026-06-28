import { NextResponse } from "next/server";
import { getPlaylist, getVideo, togglePlaylistItem } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  const { id } = await params;
  const playlist = getPlaylist(id);
  if (!playlist) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (playlist.user_id !== user.id) return NextResponse.json({ error: "Not yours." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.videoId) return NextResponse.json({ error: "videoId required." }, { status: 400 });
  if (!getVideo(body.videoId)) return NextResponse.json({ error: "Video not found." }, { status: 404 });
  const inPlaylist = togglePlaylistItem(id, body.videoId);
  return NextResponse.json({ inPlaylist });
}
