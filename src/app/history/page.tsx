import { redirect } from "next/navigation";
import { getHistory } from "@/lib/db";
import { refreshList } from "@/lib/mux";
import { currentUser } from "@/lib/auth";
import VideoGrid from "@/components/VideoGrid";
import ClearHistoryButton from "@/components/ClearHistoryButton";

export const dynamic = "force-dynamic";

export default async function History() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/history");
  const videos = await refreshList(getHistory(user.id));

  return (
    <div>
      <div className="flex items-center justify-between px-6 pt-6">
        <h1 className="text-xl font-bold">Watch history</h1>
        {videos.length > 0 && <ClearHistoryButton />}
      </div>
      <VideoGrid videos={videos} empty="Nothing watched yet." />
    </div>
  );
}
