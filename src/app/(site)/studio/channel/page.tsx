import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { currentViewer } from "@/lib/auth";
import ChannelEditForm from "@/components/ChannelEditForm";

export const dynamic = "force-dynamic";

export default async function CustomizeChannel() {
  const viewer = await currentViewer();
  if (!viewer) redirect("/login?next=/studio/channel");

  return (
    <div className="p-6">
      <Link href="/studio" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to Studio
      </Link>
      <h1 className="text-2xl font-bold my-4">Customize channel</h1>
      <ChannelEditForm
        channel={{
          id: viewer.channel.id,
          name: viewer.channel.name,
          description: viewer.channel.description,
          banner_color: viewer.channel.banner_color,
        }}
      />
    </div>
  );
}
