"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Clock, ListPlus, Plus } from "lucide-react";

interface PL {
  id: string;
  title: string;
}

export default function SaveButton({
  videoId,
  isAuthed,
  playlists,
  containing,
  watchLaterIn,
}: {
  videoId: string;
  isAuthed: boolean;
  playlists: PL[];
  containing: string[];
  watchLaterIn: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<PL[]>(playlists);
  const [inSet, setInSet] = useState<Set<string>>(new Set(containing));
  const [wl, setWl] = useState(watchLaterIn);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function openMenu() {
    if (!isAuthed) {
      router.push(`/login?next=/watch/${videoId}`);
      return;
    }
    setOpen((o) => !o);
  }

  async function toggleWatchLater() {
    const r = await fetch("/api/watch-later", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ videoId }),
    });
    const j = await r.json();
    if (r.ok) setWl(j.inPlaylist);
  }

  async function togglePlaylist(id: string) {
    const r = await fetch(`/api/playlists/${id}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ videoId }),
    });
    const j = await r.json();
    if (r.ok) {
      setInSet((s) => {
        const next = new Set(s);
        if (j.inPlaylist) next.add(id);
        else next.delete(id);
        return next;
      });
    }
  }

  async function createAndAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const r = await fetch("/api/playlists", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: newTitle.trim(), visibility: "private" }),
    });
    const pl = await r.json();
    if (!r.ok) return;
    setLists((l) => [{ id: pl.id, title: pl.title }, ...l]);
    setNewTitle("");
    setCreating(false);
    await togglePlaylist(pl.id);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={openMenu}
        aria-label="Save to playlist"
        aria-expanded={open}
        className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 transition active:scale-[0.97]"
      >
        <ListPlus className="w-5 h-5" />
        <span className="hidden sm:inline">Save</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-[#212121] border border-white/10 rounded-xl p-2 shadow-xl text-sm z-20">
          <label className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white/10 cursor-pointer">
            <input type="checkbox" checked={wl} onChange={toggleWatchLater} />
            <Clock className="w-4 h-4" />
            <span>Watch Later</span>
          </label>
          <div className="max-h-48 overflow-y-auto">
            {lists.map((p) => (
              <label key={p.id} className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white/10 cursor-pointer">
                <input type="checkbox" checked={inSet.has(p.id)} onChange={() => togglePlaylist(p.id)} />
                <span className="truncate">{p.title}</span>
              </label>
            ))}
          </div>
          {creating ? (
            <form onSubmit={createAndAdd} className="flex gap-1 mt-1 border-t border-white/10 pt-2">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New playlist"
                autoFocus
                className="flex-1 px-2 h-8 rounded bg-white/10 border border-white/15 outline-none focus:border-red-500"
              />
              <button type="submit" className="px-2 h-8 rounded bg-red-600 hover:bg-red-500">
                Add
              </button>
            </form>
          ) : (
            <button
              onClick={() => setCreating(true)}
              className="w-full flex items-center gap-2 text-left px-2 py-2 mt-1 rounded-lg hover:bg-white/10 border-t border-white/10"
            >
              <Plus className="w-4 h-4" />
              Create new playlist
            </button>
          )}
        </div>
      )}
    </div>
  );
}
