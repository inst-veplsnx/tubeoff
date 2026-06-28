import { getDb, many } from "./core.ts";
import type { VideoWithChannel } from "../types.ts";

/** Upsert a watch record. Progress only moves forward (so resume works). */
export function recordWatch(userId: string, videoId: string, progress = 0): void {
  getDb()
    .prepare(
      `INSERT INTO watch_history (user_id, video_id, progress, watched_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, video_id) DO UPDATE SET
         progress = MAX(watch_history.progress, excluded.progress),
         watched_at = excluded.watched_at`,
    )
    .run(userId, videoId, progress, Date.now());
}

export function getProgress(userId: string, videoId: string): number {
  const row = getDb()
    .prepare(`SELECT progress FROM watch_history WHERE user_id = ? AND video_id = ?`)
    .get(userId, videoId) as { progress: number } | undefined;
  return row?.progress ?? 0;
}

export function getHistory(userId: string, limit = 60): VideoWithChannel[] {
  return many<VideoWithChannel>(
    getDb()
      .prepare(
        `SELECT v.*, c.name AS channel_name, c.handle AS channel_handle, c.avatar_color AS channel_avatar_color
         FROM watch_history h
         JOIN videos v ON v.id = h.video_id
         JOIN channels c ON c.id = v.channel_id
         WHERE h.user_id = ?
         ORDER BY h.watched_at DESC
         LIMIT ?`,
      )
      .all(userId, limit),
  );
}

export function clearHistory(userId: string): void {
  getDb().prepare(`DELETE FROM watch_history WHERE user_id = ?`).run(userId);
}
