import Link from "next/link";
import type { VideoWithChannel } from "@/lib/types";
import { avatarLetter, formatDuration, formatViews, thumbUrl, timeAgo } from "@/lib/format";

export default function VideoCard({ v }: { v: VideoWithChannel }) {
  const thumb = thumbUrl(v);
  const dur = formatDuration(v.duration);

  return (
    <Link href={`/watch/${v.id}`} className="block group">
      <div className="relative aspect-video rounded-xl overflow-hidden bg-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {thumb ? (
          <img src={thumb} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30 text-sm">No preview</div>
        )}
        {dur && (
          <span className="absolute bottom-1 right-1 px-1 text-xs bg-black/80 rounded tabular-nums">{dur}</span>
        )}
        {v.status !== "ready" && (
          <span className="absolute bottom-1 left-1 px-1.5 text-xs bg-yellow-600 text-black rounded">
            {v.status === "errored" ? "Failed" : "Processing"}
          </span>
        )}
      </div>

      <div className="flex gap-3 mt-3">
        <span
          className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full text-sm font-bold text-black"
          style={{ background: v.channel_avatar_color }}
        >
          {avatarLetter(v.channel_name)}
        </span>
        <div className="min-w-0">
          <h3 className="font-medium text-sm leading-snug line-clamp-2">{v.title}</h3>
          <p className="text-xs text-white/60 mt-1">{v.channel_name}</p>
          <p className="text-xs text-white/60 tabular-nums">
            {formatViews(v.views)} views • {timeAgo(v.created_at)}
          </p>
        </div>
      </div>
    </Link>
  );
}
