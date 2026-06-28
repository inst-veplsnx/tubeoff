// Client-safe display helpers (no node imports — usable in client components).
import type { VideoWithChannel } from "./types";

export function timeAgo(ts: number): string {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  const units: [number, string][] = [
    [31_536_000, "year"],
    [2_592_000, "month"],
    [604_800, "week"],
    [86_400, "day"],
    [3_600, "hour"],
    [60, "minute"],
    [1, "second"],
  ];
  for (const [secs, label] of units) {
    const n = Math.floor(s / secs);
    if (n >= 1) return `${n} ${label}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function formatDuration(sec: number | null): string | null {
  if (sec == null || !isFinite(sec) || sec <= 0) return null;
  const total = Math.round(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function thumbUrl(v: VideoWithChannel): string | null {
  if (v.thumbnail) return v.thumbnail;
  if (v.mux_playback_id)
    return `https://image.mux.com/${v.mux_playback_id}/thumbnail.jpg?width=640&height=360&fit_mode=smartcrop`;
  return null;
}

export function avatarLetter(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}
