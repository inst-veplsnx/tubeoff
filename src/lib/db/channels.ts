import { randomUUID } from "node:crypto";
import { colorFor, getDb, many, one, slug } from "./core.ts";
import type { Channel, ChannelWithStats } from "../types.ts";

export function getChannel(id: string): Channel | null {
  return one<Channel>(getDb().prepare(`SELECT * FROM channels WHERE id = ?`).get(id));
}

export function getChannelWithStats(id: string): ChannelWithStats | null {
  const row = getDb()
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM subscriptions s WHERE s.channel_id = c.id) AS subscriber_count,
        (SELECT COUNT(*) FROM videos v WHERE v.channel_id = c.id AND v.visibility = 'public') AS video_count
       FROM channels c WHERE c.id = ?`,
    )
    .get(id);
  return one<ChannelWithStats>(row);
}

export function getChannelByUser(userId: string): Channel | null {
  return one<Channel>(getDb().prepare(`SELECT * FROM channels WHERE user_id = ?`).get(userId));
}

export function listChannels(): Channel[] {
  return many<Channel>(getDb().prepare(`SELECT * FROM channels ORDER BY name`).all());
}

/** Unique-ify a handle so two "John" channels don't collide. */
function uniqueHandle(base: string): string {
  const db = getDb();
  let handle = base;
  let i = 1;
  while (db.prepare(`SELECT 1 FROM channels WHERE handle = ?`).get(handle)) {
    handle = `${base}-${i++}`;
  }
  return handle;
}

export function createChannelForUser(userId: string, name: string): Channel {
  const id = randomUUID();
  getDb()
    .prepare(
      `INSERT INTO channels (id, user_id, name, handle, avatar_color, banner_color, description, created_at)
       VALUES (?, ?, ?, ?, ?, '#202020', '', ?)`,
    )
    .run(id, userId, name, uniqueHandle(slug(name)), colorFor(name), Date.now());
  return getChannel(id)!;
}

/** Legacy/anonymous path: find or create a system channel purely by name. */
export function getOrCreateChannel(name: string): Channel {
  const existing = one<Channel>(
    getDb().prepare(`SELECT * FROM channels WHERE handle = ? AND user_id IS NULL`).get(slug(name)),
  );
  if (existing) return existing;
  const id = randomUUID();
  getDb()
    .prepare(
      `INSERT INTO channels (id, user_id, name, handle, avatar_color, banner_color, description, created_at)
       VALUES (?, NULL, ?, ?, ?, '#202020', '', ?)`,
    )
    .run(id, name, uniqueHandle(slug(name)), colorFor(name), Date.now());
  return getChannel(id)!;
}

export function updateChannel(
  id: string,
  fields: { name?: string; description?: string; banner_color?: string },
): void {
  const sets: string[] = [];
  const args: unknown[] = [];
  if (fields.name !== undefined) {
    sets.push("name = ?");
    args.push(fields.name);
  }
  if (fields.description !== undefined) {
    sets.push("description = ?");
    args.push(fields.description);
  }
  if (fields.banner_color !== undefined) {
    sets.push("banner_color = ?");
    args.push(fields.banner_color);
  }
  if (!sets.length) return;
  args.push(id);
  getDb()
    .prepare(`UPDATE channels SET ${sets.join(", ")} WHERE id = ?`)
    .run(...(args as (string | number)[]));
}
