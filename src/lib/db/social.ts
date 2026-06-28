import { getDb, many } from "./core.ts";
import type { Channel, ReactionKind, VideoWithChannel } from "../types.ts";

// ---- Subscriptions --------------------------------------------------------

export function isSubscribed(userId: string, channelId: string): boolean {
  return !!getDb()
    .prepare(`SELECT 1 FROM subscriptions WHERE subscriber_id = ? AND channel_id = ?`)
    .get(userId, channelId);
}

export function subscriberCount(channelId: string): number {
  const row = getDb().prepare(`SELECT COUNT(*) AS n FROM subscriptions WHERE channel_id = ?`).get(channelId) as {
    n: number;
  };
  return row.n;
}

/** Toggle subscription; returns the new subscribed state. */
export function toggleSubscription(userId: string, channelId: string): boolean {
  const db = getDb();
  if (isSubscribed(userId, channelId)) {
    db.prepare(`DELETE FROM subscriptions WHERE subscriber_id = ? AND channel_id = ?`).run(userId, channelId);
    return false;
  }
  db.prepare(`INSERT INTO subscriptions (subscriber_id, channel_id, created_at) VALUES (?, ?, ?)`).run(
    userId,
    channelId,
    Date.now(),
  );
  return true;
}

export function subscribedChannelIds(userId: string): string[] {
  return (
    getDb().prepare(`SELECT channel_id FROM subscriptions WHERE subscriber_id = ?`).all(userId) as {
      channel_id: string;
    }[]
  ).map((r) => r.channel_id);
}

export function subscribedChannels(userId: string): Channel[] {
  return many<Channel>(
    getDb()
      .prepare(
        `SELECT c.* FROM subscriptions s JOIN channels c ON c.id = s.channel_id
         WHERE s.subscriber_id = ? ORDER BY c.name`,
      )
      .all(userId),
  );
}

export function subscriptionsFeed(userId: string, limit = 60): VideoWithChannel[] {
  return many<VideoWithChannel>(
    getDb()
      .prepare(
        `SELECT v.*, c.name AS channel_name, c.handle AS channel_handle, c.avatar_color AS channel_avatar_color
         FROM videos v JOIN channels c ON c.id = v.channel_id
         WHERE v.visibility = 'public'
           AND v.channel_id IN (SELECT channel_id FROM subscriptions WHERE subscriber_id = ?)
         ORDER BY v.created_at DESC, v.rowid DESC
         LIMIT ?`,
      )
      .all(userId, limit),
  );
}

// ---- Video reactions (like / dislike) -------------------------------------

export function getReaction(userId: string, videoId: string): ReactionKind | null {
  const row = getDb().prepare(`SELECT kind FROM reactions WHERE user_id = ? AND video_id = ?`).get(userId, videoId) as
    | { kind: ReactionKind }
    | undefined;
  return row?.kind ?? null;
}

/**
 * Set a reaction. Passing the same kind again removes it (toggle off).
 * Keeps the denormalized videos.likes / videos.dislikes counters in sync.
 */
export function setReaction(userId: string, videoId: string, kind: ReactionKind): ReactionKind | null {
  const db = getDb();
  const current = getReaction(userId, videoId);
  const bump = (col: "likes" | "dislikes", delta: number) =>
    db.prepare(`UPDATE videos SET ${col} = MAX(0, ${col} + ?) WHERE id = ?`).run(delta, videoId);

  if (current === kind) {
    db.prepare(`DELETE FROM reactions WHERE user_id = ? AND video_id = ?`).run(userId, videoId);
    bump(kind === "like" ? "likes" : "dislikes", -1);
    return null;
  }
  if (current) bump(current === "like" ? "likes" : "dislikes", -1);
  db.prepare(
    `INSERT INTO reactions (user_id, video_id, kind, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, video_id) DO UPDATE SET kind = excluded.kind, created_at = excluded.created_at`,
  ).run(userId, videoId, kind, Date.now());
  bump(kind === "like" ? "likes" : "dislikes", 1);
  return kind;
}

export function likedVideos(userId: string): VideoWithChannel[] {
  return many<VideoWithChannel>(
    getDb()
      .prepare(
        `SELECT v.*, c.name AS channel_name, c.handle AS channel_handle, c.avatar_color AS channel_avatar_color
         FROM reactions r
         JOIN videos v ON v.id = r.video_id
         JOIN channels c ON c.id = v.channel_id
         WHERE r.user_id = ? AND r.kind = 'like'
         ORDER BY r.created_at DESC`,
      )
      .all(userId),
  );
}
