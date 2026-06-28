import { listVideos } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import VideoGrid from "@/components/VideoGrid";
import CategoryChips from "@/components/CategoryChips";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const videos = await refreshList(listVideos({ category }));

  return (
    <div>
      <CategoryChips active={category || "All"} />
      <VideoGrid videos={videos} empty="No videos yet. Hit Upload to add one." />
    </div>
  );
}
