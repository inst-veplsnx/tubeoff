import { redirect } from "next/navigation";
import { subscriptionsFeed } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentUser } from "@/lib/auth";
import VideoGrid from "@/components/VideoGrid";

export const dynamic = "force-dynamic";

export default async function Subscriptions() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/subscriptions");
  const videos = await refreshList(subscriptionsFeed(user.id));

  return (
    <div>
      <h1 className="text-xl font-bold px-6 pt-6">Subscriptions</h1>
      <VideoGrid videos={videos} empty="No videos from your subscriptions yet. Subscribe to some channels!" />
    </div>
  );
}
