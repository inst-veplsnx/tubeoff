// Mux integration: create direct uploads + poll asset status.
// ponytail: no webhooks (would need a public tunnel for local dev) — we just poll
// Mux when a "preparing" video is read. Upgrade to webhooks if you deploy.
import Mux from "@mux/mux-node";
import { getVideo, setVideoAsset, setVideoMux } from "./db";
import type { VideoStatus, VideoWithChannel } from "./types";

let _mux: Mux | null = null;

export function muxConfigured(): boolean {
  return Boolean(process.env.MUX_TOKEN_ID && process.env.MUX_TOKEN_SECRET);
}

function client(): Mux | null {
  if (!muxConfigured()) return null;
  if (!_mux) _mux = new Mux({ tokenId: process.env.MUX_TOKEN_ID!, tokenSecret: process.env.MUX_TOKEN_SECRET! });
  return _mux;
}

export async function createDirectUpload(): Promise<{ id: string; url: string }> {
  const mux = client();
  if (!mux) throw new Error("Mux is not configured. Set MUX_TOKEN_ID and MUX_TOKEN_SECRET in .env.local.");
  const upload = await mux.video.uploads.create({
    cors_origin: "*",
    new_asset_settings: { playback_policy: ["public"] },
  });
  if (!upload.url) throw new Error("Mux did not return an upload URL.");
  return { id: upload.id, url: upload.url };
}

/** Resolve a preparing Mux video to its asset/playback id + ready status. No-op otherwise. */
export async function refreshVideoStatus(v: VideoWithChannel): Promise<VideoWithChannel> {
  if (v.src || v.status === "ready" || v.status === "errored") return v;
  const mux = client();
  if (!mux) return v;
  try {
    let assetId = v.mux_asset_id;
    if (!assetId && v.mux_upload_id) {
      const up = await mux.video.uploads.retrieve(v.mux_upload_id);
      assetId = up.asset_id ?? null;
      if (assetId) setVideoAsset(v.id, assetId);
    }
    if (!assetId) return v;
    const asset = await mux.video.assets.retrieve(assetId);
    const status: VideoStatus =
      asset.status === "ready" ? "ready" : asset.status === "errored" ? "errored" : "preparing";
    setVideoMux(v.id, {
      status,
      playbackId: asset.playback_ids?.[0]?.id ?? null,
      duration: asset.duration ?? null,
    });
    return getVideo(v.id) ?? v;
  } catch (err) {
    console.error("Mux status refresh failed:", err);
    return v;
  }
}

export async function refreshList(videos: VideoWithChannel[]): Promise<VideoWithChannel[]> {
  return Promise.all(videos.map(refreshVideoStatus));
}
