// Connection, schema, and shared helpers for the local SQLite database.
// ponytail: Node 24 ships node:sqlite in the stdlib — no ORM, no native addon,
// no migration tool. One file, plain SQL. Ceiling: experimental API + single-file
// SQLite; swap for Prisma/Postgres only if/when this needs to scale past one box.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const g = globalThis as unknown as { __ytdb?: DatabaseSync };

export function getDb(): DatabaseSync {
  if (g.__ytdb) return g.__ytdb;
  // Read the path lazily, not at module load — tests set YT_DB_PATH after import.
  const dbPath = process.env.YT_DB_PATH || "data/app.db";
  if (dbPath !== ":memory:") mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(SCHEMA);
  g.__ytdb = db;
  // Seed lazily after the connection is registered so seed helpers can reuse it.
  if (!process.env.YT_NO_SEED) maybeSeed();
  return db;
}

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS channels (
  id           TEXT PRIMARY KEY,
  user_id      TEXT UNIQUE REFERENCES users(id),
  name         TEXT NOT NULL,
  handle       TEXT NOT NULL UNIQUE,
  avatar_color TEXT NOT NULL,
  banner_color TEXT NOT NULL DEFAULT '#202020',
  description  TEXT NOT NULL DEFAULT '',
  created_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS videos (
  id              TEXT PRIMARY KEY,
  channel_id      TEXT NOT NULL REFERENCES channels(id),
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL DEFAULT 'preparing',
  mux_upload_id   TEXT,
  mux_asset_id    TEXT,
  mux_playback_id TEXT,
  src             TEXT,
  thumbnail       TEXT,
  duration        REAL,
  views           INTEGER NOT NULL DEFAULT 0,
  likes           INTEGER NOT NULL DEFAULT 0,
  dislikes        INTEGER NOT NULL DEFAULT 0,
  category        TEXT NOT NULL DEFAULT 'Other',
  tags            TEXT NOT NULL DEFAULT '',
  visibility      TEXT NOT NULL DEFAULT 'public',
  created_at      INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id         TEXT PRIMARY KEY,
  video_id   TEXT NOT NULL REFERENCES videos(id),
  parent_id  TEXT REFERENCES comments(id),
  user_id    TEXT REFERENCES users(id),
  author     TEXT NOT NULL,
  body       TEXT NOT NULL,
  likes      INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS subscriptions (
  subscriber_id TEXT NOT NULL REFERENCES users(id),
  channel_id    TEXT NOT NULL REFERENCES channels(id),
  created_at    INTEGER NOT NULL,
  PRIMARY KEY (subscriber_id, channel_id)
);

CREATE TABLE IF NOT EXISTS reactions (
  user_id    TEXT NOT NULL REFERENCES users(id),
  video_id   TEXT NOT NULL REFERENCES videos(id),
  kind       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, video_id)
);

CREATE TABLE IF NOT EXISTS comment_reactions (
  user_id    TEXT NOT NULL REFERENCES users(id),
  comment_id TEXT NOT NULL REFERENCES comments(id),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, comment_id)
);

CREATE TABLE IF NOT EXISTS watch_history (
  user_id    TEXT NOT NULL REFERENCES users(id),
  video_id   TEXT NOT NULL REFERENCES videos(id),
  progress   REAL NOT NULL DEFAULT 0,
  watched_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, video_id)
);

CREATE TABLE IF NOT EXISTS playlists (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  title      TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'public',
  system     TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS playlist_items (
  playlist_id TEXT NOT NULL REFERENCES playlists(id),
  video_id    TEXT NOT NULL REFERENCES videos(id),
  position    INTEGER NOT NULL,
  added_at    INTEGER NOT NULL,
  PRIMARY KEY (playlist_id, video_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  type       TEXT NOT NULL,
  video_id   TEXT REFERENCES videos(id),
  channel_id TEXT REFERENCES channels(id),
  read       INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_videos_channel ON videos(channel_id);
CREATE INDEX IF NOT EXISTS idx_videos_created ON videos(created_at);
CREATE INDEX IF NOT EXISTS idx_comments_video ON comments(video_id);
CREATE INDEX IF NOT EXISTS idx_subs_channel ON subscriptions(channel_id);
CREATE INDEX IF NOT EXISTS idx_notifs_user ON notifications(user_id, read);
`;

// ---- Row normalization ----------------------------------------------------
// node:sqlite returns null-prototype row objects; React won't pass those to
// client components. Spread into a plain object before anything leaves the db.

export function one<T>(row: unknown): T | null {
  return row ? ({ ...(row as object) } as T) : null;
}

export function many<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as object) }) as T);
}

// ---- Shared utilities -----------------------------------------------------

const PALETTE = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];

export function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "channel";
}

export function colorFor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

// ---- Seed -----------------------------------------------------------------

let seedRan = false;

function maybeSeed(): void {
  if (seedRan) return;
  seedRan = true;
  const db = g.__ytdb!;
  const existing = db.prepare(`SELECT COUNT(*) AS n FROM videos`).get() as { n: number };
  if (existing.n > 0) return;

  // Real, reliably-hosted demo content via Mux public test assets (thumbnails + playback).
  const PB = [
    "VZtzUzGRv02OhRnZCxcNg49OilvolTqdnFLEqBsTwaxU",
    "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
    "qxb01i6T202018GFS02vp9RIe01icTcDCjVzQpmaB00CUisJ4",
  ];
  const muxThumb = (pb: number, t: number) =>
    `https://image.mux.com/${PB[pb]}/thumbnail.jpg?width=640&height=360&fit_mode=smartcrop&time=${t}`;
  const channels = [
    { name: "Blender Open Movies", color: "#f59e0b", desc: "Award-winning open movies made with Blender." },
    { name: "Sample Studio", color: "#3b82f6", desc: "Short demo clips for testing playback." },
  ];
  const day = 86_400_000;
  const now = Date.now();
  const videos = [
    { ch: 0, title: "Big Buck Bunny", pb: 0, t: 5, dur: 596, days: 12, views: 1_204_553, likes: 48_201, dislikes: 612, cat: "Animation", tags: "blender,animation,short", desc: "A big rabbit takes revenge on three rodents who bully him. The classic Blender open movie." },
    { ch: 0, title: "Elephant Dream", pb: 1, t: 10, dur: 653, days: 34, views: 842_119, likes: 22_004, dislikes: 410, cat: "Animation", tags: "blender,animation,surreal", desc: "The world's first open movie, made entirely with Blender." },
    { ch: 0, title: "Sintel", pb: 2, t: 6, dur: 888, days: 6, views: 3_410_882, likes: 121_540, dislikes: 1_820, cat: "Film", tags: "blender,dragon,fantasy", desc: "A lonely girl befriends a baby dragon and sets out to find it again." },
    { ch: 0, title: "Tears of Steel", pb: 0, t: 60, dur: 734, days: 3, views: 207_338, likes: 9_812, dislikes: 230, cat: "Film", tags: "blender,scifi,vfx", desc: "A sci-fi short set in a future Amsterdam, a VFX test for Blender." },
    { ch: 1, title: "City Timelapse", pb: 1, t: 30, dur: 142, days: 1, views: 58_220, likes: 1_204, dislikes: 40, cat: "Tech", tags: "demo,timelapse", desc: "A short demo clip for testing playback." },
    { ch: 1, title: "Ocean Waves", pb: 2, t: 12, dur: 98, days: 2, views: 91_004, likes: 2_551, dislikes: 60, cat: "Tech", tags: "demo,nature", desc: "A short demo clip for testing playback." },
    { ch: 1, title: "Mountain Drone Pass", pb: 0, t: 120, dur: 167, days: 9, views: 30_115, likes: 770, dislikes: 22, cat: "Tech", tags: "demo,drone", desc: "A short demo clip for testing playback." },
    { ch: 1, title: "Studio Session", pb: 1, t: 75, dur: 211, days: 22, views: 412_990, likes: 14_330, dislikes: 300, cat: "Music", tags: "demo,music", desc: "A short demo clip for testing playback." },
  ];

  const insChannel = db.prepare(
    `INSERT INTO channels (id, user_id, name, handle, avatar_color, banner_color, description, created_at)
     VALUES (?, NULL, ?, ?, ?, '#202020', ?, ?)`,
  );
  const chIds = channels.map((c, i) => {
    const id = `seed-channel-${i}`;
    insChannel.run(id, c.name, slug(c.name), c.color, c.desc, now);
    return id;
  });

  const insVideo = db.prepare(
    `INSERT INTO videos
      (id, channel_id, title, description, status, mux_upload_id, mux_asset_id, mux_playback_id,
       src, thumbnail, duration, views, likes, dislikes, category, tags, visibility, created_at)
     VALUES (?, ?, ?, ?, 'ready', NULL, NULL, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'public', ?)`,
  );
  videos.forEach((v, i) => {
    insVideo.run(
      `seed-video-${i}`,
      chIds[v.ch],
      v.title,
      v.desc,
      PB[v.pb],
      muxThumb(v.pb, v.t),
      v.dur,
      v.views,
      v.likes,
      v.dislikes,
      v.cat,
      v.tags,
      now - v.days * day,
    );
  });
}
