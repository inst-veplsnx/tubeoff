import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ListVideo } from "lucide-react";
import { getChannelWithStats, isSubscribed, listPlaylists, listVideos } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentViewer } from "@/lib/auth";
import { avatarLetter, formatViews, thumbUrl } from "@/lib/format";
import VideoGrid from "@/components/VideoGrid";
import SubscribeButton from "@/components/SubscribeButton";

export const dynamic = "force-dynamic";

type Tab = "videos" | "playlists" | "about";

export default async function Channel({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  const channel = getChannelWithStats(id);
  if (!channel) notFound();

  const active: Tab = tab === "playlists" || tab === "about" ? tab : "videos";
  const viewer = await currentViewer();
  const isOwn = viewer?.channel.id === channel.id;
  const subscribed = viewer ? isSubscribed(viewer.user.id, channel.id) : false;

  const videos = active === "videos" ? await refreshList(listVideos({ channelId: id })) : [];
  const playlists = active === "playlists" && channel.user_id ? listPlaylists(channel.user_id) : [];

  return (
    <div>
      <div className="h-32 sm:h-44" style={{ background: channel.banner_color }} />
      <header className="flex items-center gap-4 px-6 -mt-8 sm:-mt-10">
        <span
          className="flex items-center justify-center w-20 h-20 sm:w-28 sm:h-28 rounded-full text-4xl font-bold text-black border-4 border-[#0f0f0f]"
          style={{ background: channel.avatar_color }}
        >
          {avatarLetter(channel.name)}
        </span>
        <div className="flex-1 min-w-0 pt-8">
          <h1 className="text-2xl font-bold truncate">{channel.name}</h1>
          <p className="text-sm text-white/60">
            @{channel.handle} • {formatViews(channel.subscriber_count)} subscribers • {channel.video_count} videos
          </p>
        </div>
        <div className="pt-8">
          <SubscribeButton
            channelId={channel.id}
            initialSubscribed={subscribed}
            initialCount={channel.subscriber_count}
            isAuthed={!!viewer}
            isOwn={isOwn}
          />
        </div>
      </header>

      <nav className="flex gap-6 px-6 mt-4 border-b border-white/10 text-sm">
        {(["videos", "playlists", "about"] as const).map((t) => (
          <Link
            key={t}
            href={`/channel/${id}?tab=${t}`}
            className={`pb-3 capitalize ${active === t ? "border-b-2 border-white font-medium" : "text-white/60 hover:text-white"}`}
          >
            {t}
          </Link>
        ))}
      </nav>

      {active === "videos" && <VideoGrid videos={videos} empty="This channel has no videos yet." />}

      {active === "playlists" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 p-6">
          {playlists.length === 0 ? (
            <p className="text-white/60">No playlists yet.</p>
          ) : (
            playlists
              .filter((p) => p.visibility === "public")
              .map((p) => (
                <Link key={p.id} href={`/playlist/${p.id}`} className="block group">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-white/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.cover_thumbnail && <img src={p.cover_thumbnail} alt="" className="w-full h-full object-cover" />}
                    <span className="absolute bottom-1 right-1 flex items-center gap-1 px-1.5 py-0.5 text-xs bg-black/80 rounded">
                      <ListVideo className="w-3 h-3" /> {p.item_count}
                    </span>
                  </div>
                  <h3 className="font-medium text-sm mt-2">{p.title}</h3>
                </Link>
              ))
          )}
        </div>
      )}

      {active === "about" && (
        <div className="p-6 max-w-2xl">
          <p className="whitespace-pre-wrap text-white/80">{channel.description || "No channel description."}</p>
          {isOwn && (
            <Link href="/studio/channel" className="inline-flex items-center gap-1.5 mt-4 text-zinc-400 hover:text-white text-sm">
              Edit channel <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
