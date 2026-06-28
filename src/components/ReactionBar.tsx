"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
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
        aria-label="Like"
        aria-pressed={reaction === "like"}
        className={`flex items-center gap-2 px-4 h-10 hover:bg-white/10 transition-colors ${reaction === "like" ? "text-red-400" : ""}`}
      >
        <ThumbsUp className={`w-5 h-5 ${reaction === "like" ? "fill-current" : ""}`} />
        <span className="tabular-nums">{formatViews(likes)}</span>
      </button>
      <span className="w-px h-5 bg-white/20" />
      <button
        onClick={() => react("dislike")}
        aria-label="Dislike"
        aria-pressed={reaction === "dislike"}
        className={`flex items-center gap-2 px-4 h-10 hover:bg-white/10 transition-colors ${reaction === "dislike" ? "text-red-400" : ""}`}
      >
        <ThumbsDown className={`w-5 h-5 ${reaction === "dislike" ? "fill-current" : ""}`} />
        <span className="tabular-nums">{formatViews(dislikes)}</span>
      </button>
    </div>
  );
}
