"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatViews } from "@/lib/format";
import type { ReactionKind } from "@/lib/types";

export default function ReactionBar({
  videoId,
  initialLikes,
  initialDislikes,
  initialReaction,
  isAuthed,
}: {
  videoId: string;
  initialLikes: number;
  initialDislikes: number;
  initialReaction: ReactionKind | null;
  isAuthed: boolean;
}) {
  const router = useRouter();
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [reaction, setReaction] = useState<ReactionKind | null>(initialReaction);
  const [busy, setBusy] = useState(false);

  async function react(kind: ReactionKind) {
    if (!isAuthed) {
      router.push(`/login?next=/watch/${videoId}`);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/videos/${videoId}/react`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const j = await r.json();
      if (r.ok) {
        setLikes(j.likes);
        setDislikes(j.dislikes);
        setReaction(j.reaction);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center rounded-full bg-white/10 overflow-hidden">
      <button
        onClick={() => react("like")}
        className={`flex items-center gap-2 px-4 h-10 hover:bg-white/10 ${reaction === "like" ? "text-blue-400" : ""}`}
      >
        <span>👍</span>
        <span>{formatViews(likes)}</span>
      </button>
      <span className="w-px h-5 bg-white/20" />
      <button
        onClick={() => react("dislike")}
        className={`flex items-center gap-2 px-4 h-10 hover:bg-white/10 ${reaction === "dislike" ? "text-red-400" : ""}`}
      >
        <span>👎</span>
        <span>{formatViews(dislikes)}</span>
      </button>
    </div>
  );
}
