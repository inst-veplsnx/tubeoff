"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatViews } from "@/lib/format";

export default function SubscribeButton({
  channelId,
  initialSubscribed,
  initialCount,
  isAuthed,
  isOwn,
}: {
  channelId: string;
  initialSubscribed: boolean;
  initialCount: number;
  isAuthed: boolean;
  isOwn: boolean;
}) {
  const router = useRouter();
  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!isAuthed) {
      router.push("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/channels/${channelId}/subscribe`, { method: "POST" });
      const j = await r.json();
      if (r.ok) {
        setSubscribed(j.subscribed);
        setCount(j.count);
      }
    } finally {
      setBusy(false);
    }
  }

  if (isOwn) {
    return <span className="text-sm text-white/50">{formatViews(count)} subscribers</span>;
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white/50 hidden sm:inline">{formatViews(count)} subscribers</span>
      <button
        onClick={toggle}
        disabled={busy}
        className={`px-4 h-10 rounded-full font-medium disabled:opacity-50 transition active:scale-[0.97] ${
          subscribed ? "bg-white/15 text-white hover:bg-white/25" : "bg-white text-black hover:bg-white/90"
        }`}
      >
        {subscribed ? "Subscribed" : "Subscribe"}
      </button>
    </div>
  );
}
