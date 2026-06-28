import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { getVideo } from "@/lib/db";
import { currentViewer } from "@/lib/auth";
import VideoEditForm from "@/components/VideoEditForm";
import type { Visibility } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditVideo({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params;
  const viewer = await currentViewer();
  if (!viewer) redirect(`/login?next=/studio/${videoId}`);
  const video = getVideo(videoId);
  if (!video) notFound();
  if (video.channel_id !== viewer.channel.id) redirect("/studio");

  return (
    <div className="p-6">
      <Link href="/studio" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to Studio
      </Link>
      <h1 className="text-2xl font-bold my-4">Edit video</h1>
      <VideoEditForm
        video={{
          id: video.id,
          title: video.title,
          description: video.description,
          category: video.category,
          tags: video.tags,
          visibility: video.visibility as Visibility,
        }}
      />
    </div>
  );
}
