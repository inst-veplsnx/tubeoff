// Server-only auth helpers. Reads the session cookie and resolves the user.
import { cookies } from "next/headers";
import { getChannelByUser, getSessionUser } from "@/lib/db";
import type { Channel, User } from "@/lib/types";

export const SESSION_COOKIE = "yt_sid";
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // seconds

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  return getSessionUser(jar.get(SESSION_COOKIE)?.value);
}

export interface Viewer {
  user: User;
  channel: Channel;
}

export async function currentViewer(): Promise<Viewer | null> {
  const user = await currentUser();
  if (!user) return null;
  const channel = getChannelByUser(user.id);
  if (!channel) return null;
  return { user, channel };
}

/** Compact, client-safe shape passed into client components (no password hash). */
export interface SessionInfo {
  userId: string;
  username: string;
  channelId: string;
  channelName: string;
  channelHandle: string;
  avatarColor: string;
}

export async function sessionInfo(): Promise<SessionInfo | null> {
  const v = await currentViewer();
  if (!v) return null;
  return {
    userId: v.user.id,
    username: v.user.username,
    channelId: v.channel.id,
    channelName: v.channel.name,
    channelHandle: v.channel.handle,
    avatarColor: v.channel.avatar_color,
  };
}
