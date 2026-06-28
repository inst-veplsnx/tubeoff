import { randomUUID } from "node:crypto";
import { getDb, many, one } from "./core.ts";
import type { VideoStatus, VideoWithChannel, Visibility } from "../types.ts";

const COLS = `v.*,
  c.name AS channel_name,
  c.handle AS channel_handle,
  c.avatar_color AS channel_avatar_color`;
const FROM = `FROM videos v JOIN channels c ON c.id = v.channel_id`;
const ORDER = `ORDER BY v.created_at DESC, v.rowid DESC`;

export interface ListOpts {
  q?: string;
  channelId?: string;
  category?: string;
  includeHidden?: boolean; // include unlisted+private (owner views)
  limit?: number;
}

export function listVideos(opts: ListOpts = {}): VideoWithChannel[] {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (!opts.includeHidden) where.push(`v.visibility = 'public'`);
  if (opts.channelId) {
    where.push(`v.channel_id = ?`);
    args.push(opts.channelId);
  }
  if (opts.category && opts.category !== "All") {
    where.push(`v.category = ?`);
    args.push(opts.category);
  }
  if (opts.q) {
    where.push(`(LOWER(v.title) LIKE ? OR LOWER(v.description) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(v.tags) LIKE ?)`);
    const like = `%${opts.q.toLowerCase()}%`;
    args.push(like, like, like, like);
  }
  let sql = `SELECT ${COLS} ${FROM}`;
  if (where.length) sql += ` WHERE ${where.join(" AND ")}`;
  sql += ` ${ORDER}`;
  if (opts.limit) {
    sql += ` LIMIT ?`;
    args.push(opts.limit);
  }
  return many<VideoWithChannel>(getDb().prepare(sql).all(...args));
}

export function getVideo(id: string): VideoWithChannel | null {
  return one<VideoWithChannel>(getDb().prepare(`SELECT ${COLS} ${FROM} WHERE v.id = ?`).get(id));
}

/** Related videos: prefer same category / shared tags, then fall back to recent. */
export function relatedVideos(id: string, limit = 12): VideoWithChannel[] {
  const v = getVideo(id);
  if (!v) return [];
  const tags = v.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  const all = listVideos({ limit: 200 }).filter((x) => x.id !== id);
  const scored = all.map((x) => {
    let score = 0;
    if (x.category === v.category) score += 3;
    const xt = x.tags.toLowerCase();
    for (const t of tags) if (xt.includes(t)) score += 2;
    if (x.channel_id === v.channel_id) score += 1;
    return { x, score };
  });
  scored.sort((a, b) => b.score - a.score || b.x.created_at - a.x.created_at);
  return scored.slice(0, limit).map((s) => s.x);
}

/** Trending: views weighted down by age (a simple gravity score). */
export function trendingVideos(limit = 24): VideoWithChannel[] {
  const now = Date.now();
  const all = listVideos({ limit: 500 });
  const scored = all.map((v) => {
    const ageHours = Math.max(1, (now - v.created_at) / 3_600_000);
    const score = (v.views + v.likes * 5) / Math.pow(ageHours + 2, 1.3);
    return { v, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.v);
}

export function createVideo(input: {
  channelId: string;
  title: string;
  description?: string;
  status?: VideoStatus;
  muxUploadId?: string | null;
  src?: string | null;
  thumbnail?: string | null;
  duration?: number | null;
  category?: string;
  tags?: string;
  visibility?: Visibility;
}): VideoWithChannel {
  const id = randomUUID();
  getDb()
    .prepare(
      `INSERT INTO videos
        (id, channel_id, title, description, status, mux_upload_id, mux_asset_id, mux_playback_id,
         src, thumbnail, duration, views, likes, dislikes, category, tags, visibility, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.channelId,
      input.title,
      input.description ?? "",
      input.status ?? "preparing",
      input.muxUploadId ?? null,
      input.src ?? null,
      input.thumbnail ?? null,
      input.duration ?? null,
      input.category ?? "Other",
      input.tags ?? "",
      input.visibility ?? "public",
      Date.now(),
    );
  return getVideo(id)!;
}

export function updateVideo(
  id: string,
  fields: { title?: string; description?: string; category?: string; tags?: string; visibility?: Visibility },
): void {
  const sets: string[] = [];
  const args: (string | number)[] = [];
  for (const key of ["title", "description", "category", "tags", "visibility"] as const) {
    if (fields[key] !== undefined) {
      sets.push(`${key} = ?`);
      args.push(fields[key] as string);
    }
  }
  if (!sets.length) return;
  args.push(id);
  getDb()
    .prepare(`UPDATE videos SET ${sets.join(", ")} WHERE id = ?`)
    .run(...args);
}

export function deleteVideo(id: string): void {
  const db = getDb();
  // Clean up dependent rows first (FKs are ON).
  db.prepare(`DELETE FROM comment_reactions WHERE comment_id IN (SELECT id FROM comments WHERE video_id = ?)`).run(id);
  db.prepare(`DELETE FROM comments WHERE video_id = ?`).run(id);
  db.prepare(`DELETE FROM reactions WHERE video_id = ?`).run(id);
  db.prepare(`DELETE FROM watch_history WHERE video_id = ?`).run(id);
  db.prepare(`DELETE FROM playlist_items WHERE video_id = ?`).run(id);
  db.prepare(`DELETE FROM notifications WHERE video_id = ?`).run(id);
  db.prepare(`DELETE FROM videos WHERE id = ?`).run(id);
}

export function incrementViews(id: string): void {
  getDb().prepare(`UPDATE videos SET views = views + 1 WHERE id = ?`).run(id);
}

export function setVideoAsset(id: string, assetId: string): void {
  getDb().prepare(`UPDATE videos SET mux_asset_id = ? WHERE id = ?`).run(assetId, id);
}

export function setVideoMux(
  id: string,
  fields: { status: VideoStatus; playbackId: string | null; duration: number | null },
): void {
  getDb()
    .prepare(`UPDATE videos SET status = ?, mux_playback_id = ?, duration = ? WHERE id = ?`)
    .run(fields.status, fields.playbackId, fields.duration, id);
}
