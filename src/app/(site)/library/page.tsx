import Link from "next/link";
import { redirect } from "next/navigation";
import { ListVideo } from "lucide-react";
import { getHistory, likedVideos, listPlaylists } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentUser } from "@/lib/auth";
import VideoCard from "@/components/VideoCard";

export const dynamic = "force-dynamic";

export default async function Library() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/library");

  const playlists = listPlaylists(user.id);
  const liked = await refreshList(likedVideos(user.id));
  const history = await refreshList(getHistory(user.id, 8));

  return (
    <div className="p-6 flex flex-col gap-10">
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Playlists</h2>
        </div>
        {playlists.length === 0 ? (
          <p className="text-white/60">No playlists yet. Save a video to create one.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {playlists.map((p) => (
              <Link key={p.id} href={`/playlist/${p.id}`} className="block group">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.cover_thumbnail && <img src={p.cover_thumbnail} alt="" className="w-full h-full object-cover" />}
                  <span className="absolute bottom-1 right-1 flex items-center gap-1 px-1.5 py-0.5 text-xs bg-black/80 rounded">
                    <ListVideo className="w-3 h-3" /> {p.item_count}
                  </span>
                </div>
                <h3 className="font-medium text-sm mt-2 truncate">{p.title}</h3>
                <p className="text-xs text-white/50 capitalize">{p.system === "watch_later" ? "Watch Later" : p.visibility}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Section title="Liked videos" videos={liked} empty="Videos you like show up here." />

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">History</h2>
          {history.length > 0 && (
            <Link href="/history" className="text-sm text-zinc-400 hover:text-white">
              View all
            </Link>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-white/60">Nothing watched yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {history.map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Section({ title, videos, empty }: { title: string; videos: Awaited<ReturnType<typeof likedVideos>>; empty: string }) {
  return (
    <section>
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {videos.length === 0 ? (
        <p className="text-white/60">{empty}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {videos.map((v) => (
            <VideoCard key={v.id} v={v} />
          ))}
        </div>
      )}
    </section>
  );
}
