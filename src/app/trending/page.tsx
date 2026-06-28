import { trendingVideos } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import VideoGrid from "@/components/VideoGrid";

export const dynamic = "force-dynamic";

export default async function Trending() {
  const videos = await refreshList(trendingVideos());

  return (
    <div>
      <h1 className="text-xl font-bold px-6 pt-6">🔥 Trending</h1>
      <VideoGrid videos={videos} empty="Nothing trending yet." />
    </div>
  );
}
