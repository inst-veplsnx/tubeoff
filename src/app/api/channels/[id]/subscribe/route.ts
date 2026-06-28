import { NextResponse } from "next/server";
import { getChannel, subscriberCount, toggleSubscription } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  const { id } = await params;
  if (!getChannel(id)) return NextResponse.json({ error: "Channel not found." }, { status: 404 });
  const subscribed = toggleSubscription(user.id, id);
  return NextResponse.json({ subscribed, count: subscriberCount(id) });
}
