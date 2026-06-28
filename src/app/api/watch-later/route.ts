import { NextResponse } from "next/server";
import { ensureWatchLater, getVideo, togglePlaylistItem } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (!body.videoId) return NextResponse.json({ error: "videoId required." }, { status: 400 });
  if (!getVideo(body.videoId)) return NextResponse.json({ error: "Video not found." }, { status: 404 });
  const wl = ensureWatchLater(user.id);
  const inPlaylist = togglePlaylistItem(wl.id, body.videoId);
  return NextResponse.json({ inPlaylist, playlistId: wl.id });
}
