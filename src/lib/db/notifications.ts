import { randomUUID } from "node:crypto";
import { getDb, many } from "./core.ts";
import type { NotificationWithMeta } from "../types.ts";

/** Fan out a "new video" notification to every subscriber of the channel. */
export function notifyNewVideo(channelId: string, videoId: string): void {
  const db = getDb();
  const subs = db.prepare(`SELECT subscriber_id FROM subscriptions WHERE channel_id = ?`).all(channelId) as {
    subscriber_id: string;
  }[];
  const insert = db.prepare(
    `INSERT INTO notifications (id, user_id, type, video_id, channel_id, read, created_at)
     VALUES (?, ?, 'new_video', ?, ?, 0, ?)`,
  );
  const now = Date.now();
  for (const s of subs) insert.run(randomUUID(), s.subscriber_id, videoId, channelId, now);
}

export function unreadCount(userId: string): number {
  const row = getDb()
    .prepare(`SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read = 0`)
    .get(userId) as { n: number };
  return row.n;
}

export function listNotifications(userId: string, limit = 50): NotificationWithMeta[] {
  return many<NotificationWithMeta>(
    getDb()
      .prepare(
        `SELECT n.*,
            v.title AS video_title,
            v.thumbnail AS video_thumbnail,
            v.mux_playback_id AS video_playback_id,
            c.name AS channel_name,
            c.avatar_color AS channel_avatar_color
         FROM notifications n
         LEFT JOIN videos v ON v.id = n.video_id
         LEFT JOIN channels c ON c.id = n.channel_id
         WHERE n.user_id = ?
         ORDER BY n.created_at DESC
         LIMIT ?`,
      )
      .all(userId, limit),
  );
}

export function markAllRead(userId: string): void {
  getDb().prepare(`UPDATE notifications SET read = 1 WHERE user_id = ?`).run(userId);
}

export function markRead(id: string): void {
  getDb().prepare(`UPDATE notifications SET read = 1 WHERE id = ?`).run(id);
}
