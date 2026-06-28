import { VideoOff } from "lucide-react";
import VideoCard from "@/components/VideoCard";
import type { VideoWithChannel } from "@/lib/types";

export default function VideoGrid({
  videos,
  empty = "No videos here yet.",
}: {
  videos: VideoWithChannel[];
  empty?: string;
}) {
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-24 px-6">
        <span className="flex items-center justify-center w-16 h-16 rounded-full bg-white/5 mb-4">
          <VideoOff className="w-7 h-7 text-white/40" />
        </span>
        <p className="text-white/60 max-w-sm">{empty}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 p-6">
      {videos.map((v) => (
        <VideoCard key={v.id} v={v} />
      ))}
    </div>
  );
}
