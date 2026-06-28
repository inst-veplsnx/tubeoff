"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";

export default function ChannelEditForm({
  channel,
}: {
  channel: { id: string; name: string; description: string; banner_color: string };
}) {
  const router = useRouter();
  const [name, setName] = useState(channel.name);
  const [description, setDescription] = useState(channel.description);
  const [bannerColor, setBannerColor] = useState(channel.banner_color);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    const r = await fetch(`/api/channels/${channel.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, description, banner_color: bannerColor }),
    });
    setBusy(false);
    if (r.ok) {
      setSaved(true);
      router.refresh();
    }
  }

  const field = "w-full px-3 h-10 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-red-500";

  return (
    <form onSubmit={save} className="flex flex-col gap-4 max-w-2xl">
      <div className="h-24 rounded-xl" style={{ background: bannerColor }} />
      <label className="text-sm text-white/70">
        Channel name
        <input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} />
      </label>
      <label className="text-sm text-white/70">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Tell viewers about your channel"
          className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-red-500 mt-1"
        />
      </label>
      <label className="text-sm text-white/70 flex items-center gap-3">
        Banner color
        <input type="color" value={bannerColor} onChange={(e) => setBannerColor(e.target.value)} className="w-12 h-8 rounded bg-transparent" />
        <span className="text-white/50">{bannerColor}</span>
      </label>
      <div className="flex items-center gap-3 mt-2">
        <button type="submit" disabled={busy} className="px-5 h-10 rounded-full bg-red-600 hover:bg-red-500 disabled:opacity-50">
          {busy ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span className="flex items-center gap-1 text-green-400 text-sm">
            <Check className="w-4 h-4" /> Saved
          </span>
        )}
      </div>
    </form>
  );
}
