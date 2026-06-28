import { redirect } from "next/navigation";
import { currentViewer } from "@/lib/auth";
import UploadForm from "@/components/UploadForm";

export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const viewer = await currentViewer();
  if (!viewer) redirect("/login?next=/upload");
  return <UploadForm channelName={viewer.channel.name} />;
}
