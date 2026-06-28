import VideoCard from "@/components/VideoCard";
import type { VideoWithChannel } from "@/lib/types";

export default function VideoGrid({
  videos,
  empty = "No videos here yet.",
}: {
  videos: VideoWithChannel[];
  empty?: string;
}) {
  if (videos.length === 0) return <p className="text-white/60 p-6">{empty}</p>;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 p-6">
      {videos.map((v) => (
        <VideoCard key={v.id} v={v} />
      ))}
    </div>
  );
}
