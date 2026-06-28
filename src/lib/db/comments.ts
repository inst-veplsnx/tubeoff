import { randomUUID } from "node:crypto";
import { getDb, many, one } from "./core.ts";
import type { Comment, CommentThread } from "../types.ts";

export function commentCount(videoId: string): number {
  const row = getDb().prepare(`SELECT COUNT(*) AS n FROM comments WHERE video_id = ?`).get(videoId) as { n: number };
  return row.n;
}

/** Top-level comments (newest or top), each with its replies. */
export function listThreads(videoId: string, sort: "top" | "new" = "top"): CommentThread[] {
  const order = sort === "top" ? `likes DESC, created_at DESC` : `created_at DESC, rowid DESC`;
  const tops = many<Comment>(
    getDb()
      .prepare(`SELECT * FROM comments WHERE video_id = ? AND parent_id IS NULL ORDER BY ${order}`)
      .all(videoId),
  );
  return tops.map((c) => ({
    ...c,
    replies: many<Comment>(
      getDb()
        .prepare(`SELECT * FROM comments WHERE parent_id = ? ORDER BY created_at ASC, rowid ASC`)
        .all(c.id),
    ),
  }));
}

export function getComment(id: string): Comment | null {
  return one<Comment>(getDb().prepare(`SELECT * FROM comments WHERE id = ?`).get(id));
}

export function addComment(input: {
  videoId: string;
  author: string;
  body: string;
  userId?: string | null;
  parentId?: string | null;
}): Comment {
  const id = randomUUID();
  const now = Date.now();
  getDb()
    .prepare(
      `INSERT INTO comments (id, video_id, parent_id, user_id, author, body, likes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .run(id, input.videoId, input.parentId ?? null, input.userId ?? null, input.author, input.body, now, now);
  return getComment(id)!;
}

export function editComment(id: string, body: string): Comment | null {
  getDb().prepare(`UPDATE comments SET body = ?, updated_at = ? WHERE id = ?`).run(body, Date.now(), id);
  return getComment(id);
}

export function deleteComment(id: string): void {
  const db = getDb();
  // Remove replies + their likes too.
  db.prepare(`DELETE FROM comment_reactions WHERE comment_id = ? OR comment_id IN (SELECT id FROM comments WHERE parent_id = ?)`).run(id, id);
  db.prepare(`DELETE FROM comments WHERE parent_id = ?`).run(id);
  db.prepare(`DELETE FROM comments WHERE id = ?`).run(id);
}

export function hasLikedComment(userId: string, commentId: string): boolean {
  return !!getDb()
    .prepare(`SELECT 1 FROM comment_reactions WHERE user_id = ? AND comment_id = ?`)
    .get(userId, commentId);
}

/** Toggle a comment like; returns the new like count. */
export function toggleCommentLike(userId: string, commentId: string): { liked: boolean; likes: number } {
  const db = getDb();
  let liked: boolean;
  if (hasLikedComment(userId, commentId)) {
    db.prepare(`DELETE FROM comment_reactions WHERE user_id = ? AND comment_id = ?`).run(userId, commentId);
    db.prepare(`UPDATE comments SET likes = MAX(0, likes - 1) WHERE id = ?`).run(commentId);
    liked = false;
  } else {
    db.prepare(`INSERT INTO comment_reactions (user_id, comment_id, created_at) VALUES (?, ?, ?)`).run(
      userId,
      commentId,
      Date.now(),
    );
    db.prepare(`UPDATE comments SET likes = likes + 1 WHERE id = ?`).run(commentId);
    liked = true;
  }
  const row = db.prepare(`SELECT likes FROM comments WHERE id = ?`).get(commentId) as { likes: number } | undefined;
  return { liked, likes: row?.likes ?? 0 };
}
