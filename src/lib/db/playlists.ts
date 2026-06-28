import { randomUUID } from "node:crypto";
import { getDb, many, one } from "./core.ts";
import type { Playlist, PlaylistWithMeta, VideoWithChannel, Visibility } from "../types.ts";

export function getPlaylist(id: string): Playlist | null {
  return one<Playlist>(getDb().prepare(`SELECT * FROM playlists WHERE id = ?`).get(id));
}

function withMeta(p: Playlist): PlaylistWithMeta {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS item_count,
        (SELECT COALESCE(v.thumbnail,
            'https://image.mux.com/' || v.mux_playback_id || '/thumbnail.jpg')
         FROM playlist_items pi2 JOIN videos v ON v.id = pi2.video_id
         WHERE pi2.playlist_id = ? ORDER BY pi2.position LIMIT 1) AS cover_thumbnail
       FROM playlist_items WHERE playlist_id = ?`,
    )
    .get(p.id, p.id) as { item_count: number; cover_thumbnail: string | null };
  return { ...p, item_count: row.item_count, cover_thumbnail: row.cover_thumbnail };
}

export function listPlaylists(userId: string): PlaylistWithMeta[] {
  const rows = many<Playlist>(
    getDb().prepare(`SELECT * FROM playlists WHERE user_id = ? ORDER BY created_at DESC`).all(userId),
  );
  return rows.map(withMeta);
}

export function createPlaylist(
  userId: string,
  title: string,
  visibility: Visibility = "public",
  system: string | null = null,
): Playlist {
  const id = randomUUID();
  getDb()
    .prepare(`INSERT INTO playlists (id, user_id, title, visibility, system, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(id, userId, title, visibility, system, Date.now());
  return getPlaylist(id)!;
}

/** The user's "Watch Later" playlist, created on first use. */
export function ensureWatchLater(userId: string): Playlist {
  const existing = one<Playlist>(
    getDb().prepare(`SELECT * FROM playlists WHERE user_id = ? AND system = 'watch_later'`).get(userId),
  );
  return existing ?? createPlaylist(userId, "Watch Later", "private", "watch_later");
}

export function renamePlaylist(id: string, title: string): void {
  getDb().prepare(`UPDATE playlists SET title = ? WHERE id = ? AND system IS NULL`).run(title, id);
}

export function deletePlaylist(id: string): void {
  const db = getDb();
  db.prepare(`DELETE FROM playlist_items WHERE playlist_id = ?`).run(id);
  db.prepare(`DELETE FROM playlists WHERE id = ? AND system IS NULL`).run(id);
}

export function isInPlaylist(playlistId: string, videoId: string): boolean {
  return !!getDb()
    .prepare(`SELECT 1 FROM playlist_items WHERE playlist_id = ? AND video_id = ?`)
    .get(playlistId, videoId);
}

/** Toggle a video in a playlist; returns the new membership state. */
export function togglePlaylistItem(playlistId: string, videoId: string): boolean {
  const db = getDb();
  if (isInPlaylist(playlistId, videoId)) {
    db.prepare(`DELETE FROM playlist_items WHERE playlist_id = ? AND video_id = ?`).run(playlistId, videoId);
    return false;
  }
  const next = db.prepare(`SELECT COALESCE(MAX(position), -1) + 1 AS p FROM playlist_items WHERE playlist_id = ?`).get(
    playlistId,
  ) as { p: number };
  db.prepare(`INSERT INTO playlist_items (playlist_id, video_id, position, added_at) VALUES (?, ?, ?, ?)`).run(
    playlistId,
    videoId,
    next.p,
    Date.now(),
  );
  return true;
}

export function playlistVideos(playlistId: string): VideoWithChannel[] {
  return many<VideoWithChannel>(
    getDb()
      .prepare(
        `SELECT v.*, c.name AS channel_name, c.handle AS channel_handle, c.avatar_color AS channel_avatar_color
         FROM playlist_items pi
         JOIN videos v ON v.id = pi.video_id
         JOIN channels c ON c.id = v.channel_id
         WHERE pi.playlist_id = ?
         ORDER BY pi.position ASC`,
      )
      .all(playlistId),
  );
}

/** Which of the user's playlists already contain a given video (for the save menu). */
export function playlistsContaining(userId: string, videoId: string): Set<string> {
  const rows = getDb()
    .prepare(
      `SELECT pi.playlist_id AS id FROM playlist_items pi
       JOIN playlists p ON p.id = pi.playlist_id
       WHERE p.user_id = ? AND pi.video_id = ?`,
    )
    .all(userId, videoId) as { id: string }[];
  return new Set(rows.map((r) => r.id));
}
