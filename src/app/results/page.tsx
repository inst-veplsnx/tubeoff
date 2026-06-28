import { listVideos } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import VideoGrid from "@/components/VideoGrid";

export const dynamic = "force-dynamic";

export default async function Results({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const videos = query ? await refreshList(listVideos({ q: query })) : [];

  return (
    <div>
      <h1 className="text-lg px-6 pt-6">
        {query ? (
          <>
            Results for <span className="font-semibold">“{query}”</span>
          </>
        ) : (
          "Type something to search."
        )}
      </h1>
      {query && <VideoGrid videos={videos} empty="No videos matched." />}
    </div>
  );
}
