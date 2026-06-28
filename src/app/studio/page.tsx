import Link from "next/link";
import { redirect } from "next/navigation";
import { Upload } from "lucide-react";
import { listVideos, subscriberCount } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentViewer } from "@/lib/auth";
import { formatViews, thumbUrl, timeAgo } from "@/lib/format";
import DeleteVideoButton from "@/components/DeleteVideoButton";

export const dynamic = "force-dynamic";

const VIS_BADGE: Record<string, string> = {
  public: "bg-green-600/30 text-green-300",
  unlisted: "bg-yellow-600/30 text-yellow-300",
  private: "bg-white/15 text-white/70",
};

export default async function Studio() {
  const viewer = await currentViewer();
  if (!viewer) redirect("/login?next=/studio");

  const videos = await refreshList(listVideos({ channelId: viewer.channel.id, includeHidden: true }));
  const totalViews = videos.reduce((n, v) => n + v.views, 0);
  const subs = subscriberCount(viewer.channel.id);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Creator Studio</h1>
        <div className="flex gap-2">
          <Link href="/studio/channel" className="px-4 h-10 flex items-center rounded-full bg-white/10 hover:bg-white/20 text-sm">
            Customize channel
          </Link>
          <Link href="/upload" className="px-4 h-10 flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 text-sm">
            <Upload className="w-4 h-4" /> Upload
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8 max-w-xl">
        <Stat label="Videos" value={String(videos.length)} />
        <Stat label="Total views" value={formatViews(totalViews)} />
        <Stat label="Subscribers" value={formatViews(subs)} />
      </div>

      <div className="flex flex-col divide-y divide-white/10 border-y border-white/10">
        {videos.length === 0 ? (
          <p className="text-white/60 py-6">No videos yet.</p>
        ) : (
          videos.map((v) => (
            <div key={v.id} className="flex items-center gap-4 py-3">
              <Link href={`/watch/${v.id}`} className="relative w-28 shrink-0 aspect-video rounded-lg overflow-hidden bg-white/5">
                {thumbUrl(v) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbUrl(v)!} alt="" className="w-full h-full object-cover" />
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/watch/${v.id}`} className="font-medium hover:underline line-clamp-1">
                  {v.title}
                </Link>
                <p className="text-xs text-white/50 mt-1">
                  <span className={`px-1.5 py-0.5 rounded ${VIS_BADGE[v.visibility]}`}>{v.visibility}</span>{" "}
                  {v.status !== "ready" && <span className="text-yellow-400">• {v.status}</span>} • {formatViews(v.views)} views •{" "}
                  {formatViews(v.likes)} likes • {timeAgo(v.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/studio/${v.id}`} className="px-3 h-9 flex items-center rounded-full bg-white/10 hover:bg-white/20 text-sm">
                  Edit
                </Link>
                <DeleteVideoButton videoId={v.id} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/5 rounded-xl p-4">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-white/50">{label}</p>
    </div>
  );
}
