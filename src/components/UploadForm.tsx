"use client";

import MuxUploader from "@mux/mux-uploader-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CATEGORIES, type Visibility } from "@/lib/types";

type Tab = "mux" | "url";

export default function UploadForm({ channelName }: { channelName: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("mux");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [tags, setTags] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [src, setSrc] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const uploadId = useRef<string | null>(null);

  function payload(extra: Record<string, unknown>) {
    return JSON.stringify({ title, description, category, tags, visibility, ...extra });
  }

  async function createUpload(): Promise<string> {
    setError("");
    const r = await fetch("/api/uploads", { method: "POST" });
    const j = await r.json();
    if (!r.ok) {
      setError(j.error || "Could not start the upload.");
      throw new Error(j.error || "upload init failed");
    }
    uploadId.current = j.id;
    return j.url as string;
  }

  async function save(extra: Record<string, unknown>) {
    const r = await fetch("/api/videos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload(extra),
    });
    const j = await r.json();
    if (!r.ok) {
      setError(j.error || "Could not save the video.");
      return;
    }
    router.push(`/watch/${j.id}`);
    router.refresh();
  }

  async function addByUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!src.trim() || busy) return;
    setBusy(true);
    setError("");
    await save({ src: src.trim(), thumbnail: thumbnail.trim() || null });
    setBusy(false);
  }

  const field = "w-full px-3 h-10 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500";

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-1">Upload a video</h1>
      <p className="text-sm text-white/50 mb-6">Publishing to {channelName}</p>

      <div className="flex flex-col gap-3 mb-6">
        <label className="text-sm text-white/70">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${field} mt-1`} placeholder="My awesome video" />
        </label>
        <label className="text-sm text-white/70">
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500 mt-1"
            rows={3}
            placeholder="Optional"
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
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as Visibility)}
              className={`${field} mt-1`}
            >
              <option value="public" className="bg-[#212121]">Public</option>
              <option value="unlisted" className="bg-[#212121]">Unlisted</option>
              <option value="private" className="bg-[#212121]">Private</option>
            </select>
          </label>
        </div>
        <label className="text-sm text-white/70">
          Tags (comma separated)
          <input value={tags} onChange={(e) => setTags(e.target.value)} className={`${field} mt-1`} placeholder="music, live, 2026" />
        </label>
      </div>

      <div className="flex gap-2 mb-4 text-sm">
        <button onClick={() => setTab("mux")} className={`px-3 h-9 rounded-full ${tab === "mux" ? "bg-white text-black" : "bg-white/10"}`}>
          Upload file (Mux)
        </button>
        <button onClick={() => setTab("url")} className={`px-3 h-9 rounded-full ${tab === "url" ? "bg-white text-black" : "bg-white/10"}`}>
          Add from URL
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {tab === "mux" ? (
        title.trim() ? (
          <MuxUploader endpoint={createUpload} onSuccess={() => save({ uploadId: uploadId.current })} className="block" />
        ) : (
          <p className="text-white/60 text-sm">Enter a title above to enable the uploader.</p>
        )
      ) : (
        <form onSubmit={addByUrl} className="flex flex-col gap-3">
          <label className="text-sm text-white/70">
            Video URL (mp4 or HLS)
            <input value={src} onChange={(e) => setSrc(e.target.value)} className={`${field} mt-1`} placeholder="https://…/video.mp4" />
          </label>
          <label className="text-sm text-white/70">
            Thumbnail URL (optional)
            <input value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} className={`${field} mt-1`} placeholder="https://…/thumb.jpg" />
          </label>
          <button
            type="submit"
            disabled={busy || !title.trim() || !src.trim()}
            className="self-start px-5 h-10 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40"
          >
            {busy ? "Saving…" : "Add video"}
          </button>
          {!title.trim() && <p className="text-white/50 text-xs">A title is required.</p>}
        </form>
      )}
    </div>
  );
}
