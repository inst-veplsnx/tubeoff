"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClearHistoryButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function clear() {
    if (busy) return;
    setBusy(true);
    await fetch("/api/history", { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <button onClick={clear} disabled={busy} className="px-4 h-9 rounded-full bg-white/10 hover:bg-white/20 text-sm disabled:opacity-50">
      {busy ? "Clearing…" : "Clear all history"}
    </button>
  );
}
