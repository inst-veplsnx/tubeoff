"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import type { Comment, CommentThread } from "@/lib/types";
import { avatarLetter, formatViews, timeAgo } from "@/lib/format";

interface Me {
  userId: string;
  channelName: string;
  avatarColor: string;
}

export default function Comments({
  videoId,
  initial,
  me,
}: {
  videoId: string;
  initial: CommentThread[];
  me: Me | null;
}) {
  const router = useRouter();
  const [threads, setThreads] = useState<CommentThread[]>(initial);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const total = threads.reduce((n, t) => n + 1 + t.replies.length, 0);

  async function reload(nextSort: "top" | "new") {
    setSort(nextSort);
    const r = await fetch(`/api/videos/${videoId}/comments?sort=${nextSort}`);
    if (r.ok) setThreads(await r.json());
  }

  async function addTop(e: React.FormEvent) {
    e.preventDefault();
    if (!me) {
      router.push(`/login?next=/watch/${videoId}`);
      return;
    }
    if (!body.trim() || busy) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: body.trim() }),
      });
      const c = (await r.json()) as Comment;
      if (r.ok) {
        setThreads([{ ...c, replies: [] }, ...threads]);
        setBody("");
      }
    } finally {
      setBusy(false);
    }
  }

  function onReplyAdded(parentId: string, reply: Comment) {
    setThreads((ts) => ts.map((t) => (t.id === parentId ? { ...t, replies: [...t.replies, reply] } : t)));
  }

  function onDeleted(id: string) {
    setThreads((ts) =>
      ts
        .filter((t) => t.id !== id)
        .map((t) => ({ ...t, replies: t.replies.filter((r) => r.id !== id) })),
    );
  }

  function onEdited(updated: Comment) {
    setThreads((ts) =>
      ts.map((t) =>
        t.id === updated.id
          ? { ...t, body: updated.body }
          : { ...t, replies: t.replies.map((r) => (r.id === updated.id ? { ...r, body: updated.body } : r)) },
      ),
    );
  }

  return (
    <section className="mt-8">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-lg font-semibold">{total} Comments</h2>
        <div className="flex gap-2 text-sm">
          {(["top", "new"] as const).map((s) => (
            <button
              key={s}
              onClick={() => reload(s)}
              className={`px-3 h-8 rounded-full ${sort === s ? "bg-white/20" : "hover:bg-white/10"}`}
            >
              {s === "top" ? "Top" : "Newest"}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={addTop} className="flex gap-3 mb-6">
        <span
          className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full text-sm font-bold text-black"
          style={{ background: me?.avatarColor ?? "#888" }}
        >
          {me ? avatarLetter(me.channelName) : "?"}
        </span>
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={me ? "Add a comment…" : "Sign in to comment"}
          className="flex-1 px-3 h-10 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={busy || (!!me && !body.trim())}
          className="px-4 h-10 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40"
        >
          Comment
        </button>
      </form>

      <div className="flex flex-col gap-5">
        {threads.map((t) => (
          <div key={t.id}>
            <CommentRow comment={t} videoId={videoId} me={me} onDeleted={onDeleted} onEdited={onEdited} onReplyAdded={onReplyAdded} />
            {t.replies.length > 0 && (
              <div className="ml-12 mt-3 flex flex-col gap-3">
                {t.replies.map((r) => (
                  <CommentRow key={r.id} comment={r} videoId={videoId} me={me} onDeleted={onDeleted} onEdited={onEdited} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function CommentRow({
  comment,
  videoId,
  me,
  onDeleted,
  onEdited,
  onReplyAdded,
}: {
  comment: Comment;
  videoId: string;
  me: Me | null;
  onDeleted: (id: string) => void;
  onEdited: (c: Comment) => void;
  onReplyAdded?: (parentId: string, reply: Comment) => void;
}) {
  const router = useRouter();
  const [likes, setLikes] = useState(comment.likes);
  const [liked, setLiked] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const isOwner = me?.userId && comment.user_id === me.userId;

  async function like() {
    if (!me) return router.push(`/login?next=/watch/${videoId}`);
    const r = await fetch(`/api/comments/${comment.id}/like`, { method: "POST" });
    const j = await r.json();
    if (r.ok) {
      setLikes(j.likes);
      setLiked(j.liked);
    }
  }

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!me) return router.push(`/login?next=/watch/${videoId}`);
    if (!replyBody.trim()) return;
    const r = await fetch(`/api/videos/${videoId}/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: replyBody.trim(), parentId: comment.parent_id ?? comment.id }),
    });
    const c = (await r.json()) as Comment;
    if (r.ok) {
      onReplyAdded?.(comment.parent_id ?? comment.id, c);
      setReplyBody("");
      setReplying(false);
    }
  }

  async function saveEdit() {
    const r = await fetch(`/api/comments/${comment.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: editBody.trim() }),
    });
    if (r.ok) {
      onEdited({ ...comment, body: editBody.trim() });
      setEditing(false);
    }
  }

  async function remove() {
    const r = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
    if (r.ok) onDeleted(comment.id);
  }

  return (
    <div className="flex gap-3">
      <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-white/20 text-sm font-bold">
        {avatarLetter(comment.author)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">{comment.author}</span>{" "}
          <span className="text-white/50 text-xs">{timeAgo(comment.created_at)}</span>
          {comment.updated_at > comment.created_at && <span className="text-white/40 text-xs"> (edited)</span>}
        </p>

        {editing ? (
          <div className="mt-1 flex gap-2">
            <input
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              className="flex-1 px-2 h-9 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500"
            />
            <button onClick={saveEdit} className="px-3 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-sm">
              Save
            </button>
            <button onClick={() => setEditing(false)} className="px-3 h-9 rounded-full hover:bg-white/10 text-sm">
              Cancel
            </button>
          </div>
        ) : (
          <p className="text-sm whitespace-pre-wrap break-words">{comment.body}</p>
        )}

        <div className="flex items-center gap-4 mt-1 text-xs text-white/60">
          <button
            onClick={like}
            aria-label="Like comment"
            aria-pressed={liked}
            className={`flex items-center gap-1 hover:text-white ${liked ? "text-blue-400" : ""}`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
            {likes > 0 ? formatViews(likes) : ""}
          </button>
          {onReplyAdded && (
            <button onClick={() => setReplying((r) => !r)} className="hover:text-white">
              Reply
            </button>
          )}
          {isOwner && !editing && (
            <>
              <button onClick={() => setEditing(true)} className="hover:text-white">
                Edit
              </button>
              <button onClick={remove} className="hover:text-red-400">
                Delete
              </button>
            </>
          )}
        </div>

        {replying && (
          <form onSubmit={submitReply} className="flex gap-2 mt-2">
            <input
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Add a reply…"
              className="flex-1 px-2 h-9 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500"
            />
            <button type="submit" className="px-3 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-sm">
              Reply
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
