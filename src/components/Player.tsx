"use client";

import MuxPlayer from "@mux/mux-player-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { VideoWithChannel } from "@/lib/types";

export default function Player({
  video,
  initialProgress = 0,
  nextHref = null,
  isAuthed = false,
}: {
  video: VideoWithChannel;
  initialProgress?: number;
  nextHref?: string | null;
  isAuthed?: boolean;
}) {
  const router = useRouter();
  const lastReport = useRef(0);

  function reportProgress(seconds: number) {
    if (!isAuthed || !seconds) return;
    const now = Date.now();
    if (now - lastReport.current < 10_000) return; // throttle to every 10s
    lastReport.current = now;
    fetch(`/api/videos/${video.id}/progress`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ progress: Math.floor(seconds) }),
      keepalive: true,
    }).catch(() => {});
  }

  function onEnded() {
    if (nextHref) router.push(nextHref);
  }

  if (video.mux_playback_id && video.status === "ready") {
    return (
      <MuxPlayer
        playbackId={video.mux_playback_id}
        accentColor="#ff0000"
        metadata={{ video_title: video.title }}
        startTime={initialProgress}
        onTimeUpdate={(e) => reportProgress((e.target as HTMLMediaElement).currentTime)}
        onEnded={onEnded}
        className="w-full aspect-video rounded-xl overflow-hidden bg-black"
      />
    );
  }

  if (video.src) {
    return (
      <video
        src={video.src}
        poster={video.thumbnail ?? undefined}
        controls
        autoPlay
        onLoadedMetadata={(e) => {
          if (initialProgress > 0) (e.currentTarget as HTMLVideoElement).currentTime = initialProgress;
        }}
        onTimeUpdate={(e) => reportProgress((e.currentTarget as HTMLVideoElement).currentTime)}
        onEnded={onEnded}
        className="w-full aspect-video rounded-xl bg-black"
      />
    );
  }

  return (
    <div className="w-full aspect-video rounded-xl bg-black flex items-center justify-center text-center text-white/60 px-6">
      {video.status === "errored"
        ? "This video failed to process."
        : "Still processing on Mux — refresh in a moment."}
    </div>
  );
}
