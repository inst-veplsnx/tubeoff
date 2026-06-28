"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { CATEGORIES, type Visibility } from "@/lib/types";
import DeleteVideoButton from "@/components/DeleteVideoButton";

export default function VideoEditForm({
  video,
}: {
  video: { id: string; title: string; description: string; category: string; tags: string; visibility: Visibility };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description);
  const [category, setCategory] = useState(video.category);
  const [tags, setTags] = useState(video.tags);
  const [visibility, setVisibility] = useState<Visibility>(video.visibility);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    const r = await fetch(`/api/videos/${video.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title, description, category, tags, visibility }),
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
      <label className="text-sm text-white/70">
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} mt-1`} />
      </label>
      <label className="text-sm text-white/70">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-red-500 mt-1"
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm text-white/70 flex-1 min-w-40">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${field} mt-1`}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#212121]">
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-white/70 flex-1 min-w-40">
          Visibility
          <select value={visibility} onChange={(e) => setVisibility(e.target.value as Visibility)} className={`${field} mt-1`}>
            <option value="public" className="bg-[#212121]">Public</option>
            <option value="unlisted" className="bg-[#212121]">Unlisted</option>
            <option value="private" className="bg-[#212121]">Private</option>
          </select>
        </label>
      </div>
      <label className="text-sm text-white/70">
        Tags (comma separated)
        <input value={tags} onChange={(e) => setTags(e.target.value)} className={`${field} mt-1`} />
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
        <span className="flex-1" />
        <DeleteVideoButton videoId={video.id} redirectTo="/studio" />
      </div>
    </form>
  );
}
