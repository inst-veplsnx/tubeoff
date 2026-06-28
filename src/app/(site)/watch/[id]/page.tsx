import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProgress,
  getReaction,
  getVideo,
  incrementViews,
  isSubscribed,
  listPlaylists,
  listThreads,
  playlistsContaining,
  playlistVideos,
  recordWatch,
  relatedVideos,
  subscriberCount,
} from "@/lib/db";
import { refreshVideoStatus } from "@/lib/mux";
import { currentViewer } from "@/lib/auth";
import { avatarLetter, formatDuration, formatViews, thumbUrl, timeAgo } from "@/lib/format";
import Player from "@/components/Player";
import ReactionBar from "@/components/ReactionBar";
import SubscribeButton from "@/components/SubscribeButton";
import SaveButton from "@/components/SaveButton";
import Comments from "@/components/Comments";

export const dynamic = "force-dynamic";

export default async function Watch({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ list?: string }>;
}) {
  const { id } = await params;
  const { list } = await searchParams;
  const found = getVideo(id);
  if (!found) notFound();

  const video = await refreshVideoStatus(found);
  incrementViews(id); // ponytail: count a view per page load — fine for a local app
  const viewer = await currentViewer();
  if (viewer) recordWatch(viewer.user.id, id);

  const threads = listThreads(id, "top");
  const related = relatedVideos(id);

  // Resume position + what plays next (next in playlist, else top related).
  const initialProgress = viewer ? getProgress(viewer.user.id, id) : 0;
  let nextHref: string | null = related[0] ? `/watch/${related[0].id}` : null;
  if (list) {
    const items = playlistVideos(list);
    const idx = items.findIndex((v) => v.id === id);
    const next = idx >= 0 ? items[idx + 1] : undefined;
    if (next) nextHref = `/watch/${next.id}?list=${list}`;
  }
  const reaction = viewer ? getReaction(viewer.user.id, id) : null;
  const subscribed = viewer ? isSubscribed(viewer.user.id, video.channel_id) : false;
  const subCount = subscriberCount(video.channel_id);
  const isOwn = viewer?.channel.id === video.channel_id;

  const allPlaylists = viewer ? listPlaylists(viewer.user.id) : [];
  const normalPlaylists = allPlaylists.filter((p) => p.system === null).map((p) => ({ id: p.id, title: p.title }));
  const containing = viewer ? playlistsContaining(viewer.user.id, id) : new Set<string>();
  const watchLater = allPlaylists.find((p) => p.system === "watch_later");

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6">
      <div className="flex-1 min-w-0 max-w-4xl">
        <Player video={video} initialProgress={initialProgress} nextHref={nextHref} isAuthed={!!viewer} />

        <h1 className="text-xl font-semibold mt-4">{video.title}</h1>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          <div className="flex items-center gap-3">
            <Link href={`/channel/${video.channel_id}`} className="flex items-center gap-3">
              <span
                className="flex items-center justify-center w-10 h-10 rounded-full text-base font-bold text-black"
                style={{ background: video.channel_avatar_color }}
              >
                {avatarLetter(video.channel_name)}
              </span>
              <span className="font-medium">{video.channel_name}</span>
            </Link>
            <SubscribeButton
              channelId={video.channel_id}
              initialSubscribed={subscribed}
              initialCount={subCount}
              isAuthed={!!viewer}
              isOwn={isOwn}
            />
          </div>
          <div className="flex items-center gap-2">
            <ReactionBar
              videoId={video.id}
              initialLikes={video.likes}
              initialDislikes={video.dislikes}
              initialReaction={reaction}
              isAuthed={!!viewer}
            />
            <SaveButton
              videoId={video.id}
              isAuthed={!!viewer}
              playlists={normalPlaylists}
              containing={normalPlaylists.filter((p) => containing.has(p.id)).map((p) => p.id)}
              watchLaterIn={watchLater ? containing.has(watchLater.id) : false}
            />
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-3 mt-4 text-sm">
          <p className="font-medium">
            {formatViews(video.views)} views • {timeAgo(video.created_at)} • {video.category}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-white/80">{video.description || "No description."}</p>
          {video.tags && (
            <p className="mt-2 flex flex-wrap gap-2">
              {video.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((t) => (
                  <Link key={t} href={`/results?q=${encodeURIComponent(t)}`} className="text-zinc-400 hover:text-white">
                    #{t}
                  </Link>
                ))}
            </p>
          )}
        </div>

        <Comments
          videoId={video.id}
          initial={threads}
          me={
            viewer
              ? { userId: viewer.user.id, channelName: viewer.channel.name, avatarColor: viewer.channel.avatar_color }
              : null
          }
        />
      </div>

      <aside className="w-full lg:w-96 shrink-0">
        <h2 className="text-sm font-semibold text-white/70 mb-3">Up next</h2>
        <div className="flex flex-col gap-2">
          {related.map((r) => {
            const thumb = thumbUrl(r);
            const dur = formatDuration(r.duration);
            return (
              <Link key={r.id} href={`/watch/${r.id}`} className="flex gap-2 group">
                <div className="relative w-40 shrink-0 aspect-video rounded-lg overflow-hidden bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {thumb && <img src={thumb} alt="" className="w-full h-full object-cover" />}
                  {dur && <span className="absolute bottom-1 right-1 px-1 text-xs bg-black/80 rounded">{dur}</span>}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm leading-snug line-clamp-2">{r.title}</h3>
                  <p className="text-xs text-white/60 mt-1">{r.channel_name}</p>
                  <p className="text-xs text-white/60">
                    {formatViews(r.views)} views • {timeAgo(r.created_at)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
