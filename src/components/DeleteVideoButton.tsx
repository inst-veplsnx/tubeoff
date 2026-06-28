"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteVideoButton({ videoId, redirectTo }: { videoId: string; redirectTo?: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function del() {
    setBusy(true);
    const r = await fetch(`/api/videos/${videoId}`, { method: "DELETE" });
    setBusy(false);
    if (r.ok) {
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    }
  }

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className="px-3 h-9 rounded-full bg-white/10 hover:bg-red-600/30 text-sm">
        Delete
      </button>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <button onClick={del} disabled={busy} className="px-3 h-9 rounded-full bg-red-600 hover:bg-red-500 text-sm disabled:opacity-50">
        {busy ? "Deleting…" : "Confirm"}
      </button>
      <button onClick={() => setConfirming(false)} className="px-3 h-9 rounded-full hover:bg-white/10 text-sm">
        Cancel
      </button>
    </span>
  );
}
