import Link from "next/link";
import { redirect } from "next/navigation";
import { listNotifications, markAllRead } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { avatarLetter, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

function notifThumb(playbackId: string | null, thumbnail: string | null): string | null {
  if (playbackId) return `https://image.mux.com/${playbackId}/thumbnail.jpg?width=320&height=180&fit_mode=smartcrop`;
  return thumbnail;
}

export default async function Notifications() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/notifications");

  const notifs = listNotifications(user.id);
  markAllRead(user.id); // viewing the page clears the unread badge

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-xl font-bold mb-4">Notifications</h1>
      {notifs.length === 0 ? (
        <p className="text-white/60">No notifications yet. Subscribe to channels to hear about new uploads.</p>
      ) : (
        <div className="flex flex-col divide-y divide-white/10">
          {notifs.map((n) => {
            const thumb = notifThumb(n.video_playback_id, n.video_thumbnail);
            return (
              <Link
                key={n.id}
                href={n.video_id ? `/watch/${n.video_id}` : "#"}
                className={`flex items-center gap-3 py-3 ${n.read ? "" : "bg-blue-500/5"} -mx-3 px-3 rounded-lg hover:bg-white/5`}
              >
                <span
                  className="flex items-center justify-center w-10 h-10 shrink-0 rounded-full text-sm font-bold text-black"
                  style={{ background: n.channel_avatar_color ?? "#888" }}
                >
                  {avatarLetter(n.channel_name ?? "?")}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{n.channel_name}</span> uploaded:{" "}
                    <span className="text-white/80">{n.video_title}</span>
                  </p>
                  <p className="text-xs text-white/50">{timeAgo(n.created_at)}</p>
                </div>
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="w-24 aspect-video object-cover rounded shrink-0" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
