import { NextResponse } from "next/server";
import { getChannel, updateChannel } from "@/lib/db";
import { currentViewer } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentViewer();
  if (!viewer) return NextResponse.json({ error: "Sign in." }, { status: 401 });
  const { id } = await params;
  const channel = getChannel(id);
  if (!channel) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (channel.id !== viewer.channel.id) return NextResponse.json({ error: "Not your channel." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  updateChannel(id, {
    name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : undefined,
    description: typeof body.description === "string" ? body.description : undefined,
    banner_color: typeof body.banner_color === "string" ? body.banner_color : undefined,
  });
  return NextResponse.json(getChannel(id));
}
