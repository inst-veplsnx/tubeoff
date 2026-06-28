import { NextResponse } from "next/server";
import { getVideo, recordWatch } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await params;
  if (!getVideo(id)) return NextResponse.json({ ok: false }, { status: 404 });
  const { progress } = await req.json().catch(() => ({}));
  recordWatch(user.id, id, typeof progress === "number" ? progress : 0);
  return NextResponse.json({ ok: true });
}
