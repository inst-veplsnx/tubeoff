import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { getPlaylist, playlistVideos } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentUser } from "@/lib/auth";
import { formatDuration, formatViews, thumbUrl, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PlaylistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const playlist = getPlaylist(id);
  if (!playlist) notFound();

  const user = await currentUser();
  const isOwner = user?.id === playlist.user_id;
  if (playlist.visibility === "private" && !isOwner) notFound();

  const videos = await refreshList(playlistVideos(id));

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6">
      <aside className="w-full lg:w-80 shrink-0 lg:sticky lg:top-20 self-start bg-white/5 rounded-xl p-5">
        <div className="aspect-video rounded-lg overflow-hidden bg-white/10 mb-4">
          {videos[0] && thumbUrl(videos[0]) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbUrl(videos[0])!} alt="" className="w-full h-full object-cover" />
          )}
        </div>
        <h1 className="text-xl font-bold">{playlist.title}</h1>
        <p className="text-sm text-white/60 mt-1 capitalize">
          {playlist.visibility} • {videos.length} videos
        </p>
        {videos[0] && (
          <Link
            href={`/watch/${videos[0].id}?list=${playlist.id}`}
            className="mt-4 inline-flex items-center justify-center gap-2 w-full h-10 rounded-full bg-white text-black font-medium hover:bg-white/90"
          >
            <Play className="w-4 h-4 fill-current" /> Play all
          </Link>
        )}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {videos.length === 0 ? (
          <p className="text-white/60">This playlist is empty.</p>
        ) : (
          videos.map((v, i) => {
            const dur = formatDuration(v.duration);
            return (
              <Link
                key={v.id}
                href={`/watch/${v.id}?list=${playlist.id}`}
                className="flex gap-3 items-center p-2 rounded-lg hover:bg-white/5"
              >
                <span className="w-6 text-center text-white/50 text-sm">{i + 1}</span>
                <div className="relative w-40 shrink-0 aspect-video rounded-lg overflow-hidden bg-white/10">
                  {thumbUrl(v) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl(v)!} alt="" className="w-full h-full object-cover" />
                  )}
                  {dur && <span className="absolute bottom-1 right-1 px-1 text-xs bg-black/80 rounded">{dur}</span>}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium line-clamp-2">{v.title}</h3>
                  <p className="text-xs text-white/60 mt-1">
                    {v.channel_name} • {formatViews(v.views)} views • {timeAgo(v.created_at)}
                  </p>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
