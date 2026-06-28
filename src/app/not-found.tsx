import Link from "next/link";
import { MonitorX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-32 px-6">
      <MonitorX className="w-16 h-16 text-white/40 mb-4" />
      <h1 className="text-2xl font-bold mb-2">This page isn&apos;t available</h1>
      <p className="text-white/60 mb-6">The video or page you&apos;re looking for might have been removed.</p>
      <Link href="/" className="px-5 h-10 flex items-center rounded-full bg-white text-black font-medium hover:bg-white/90">
        Back to home
      </Link>
    </div>
  );
}
