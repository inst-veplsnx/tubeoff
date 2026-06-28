export type VideoStatus = "preparing" | "ready" | "errored";
export type Visibility = "public" | "unlisted" | "private";
export type ReactionKind = "like" | "dislike";

export const CATEGORIES = [
  "Music",
  "Gaming",
  "News",
  "Sports",
  "Education",
  "Comedy",
  "Film",
  "Tech",
  "Animation",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface User {
  id: string;
  username: string;
  password_hash: string;
  created_at: number;
}

export interface Session {
  id: string;
  user_id: string;
  created_at: number;
  expires_at: number;
}

export interface Channel {
  id: string;
  user_id: string | null;
  name: string;
  handle: string;
  avatar_color: string;
  banner_color: string;
  description: string;
  created_at: number;
}

export interface ChannelWithStats extends Channel {
  subscriber_count: number;
  video_count: number;
}

export interface Video {
  id: string;
  channel_id: string;
  title: string;
  description: string;
  status: VideoStatus;
  mux_upload_id: string | null;
  mux_asset_id: string | null;
  mux_playback_id: string | null;
  src: string | null;
  thumbnail: string | null;
  duration: number | null;
  views: number;
  likes: number;
  dislikes: number;
  category: string;
  tags: string;
  visibility: Visibility;
  created_at: number;
}

/** A video row joined with its channel — what the UI consumes everywhere. */
export interface VideoWithChannel extends Video {
  channel_name: string;
  channel_handle: string;
  channel_avatar_color: string;
}

export interface Comment {
  id: string;
  video_id: string;
  parent_id: string | null;
  user_id: string | null;
  author: string;
  body: string;
  likes: number;
  created_at: number;
  updated_at: number;
}

/** A comment plus its direct replies (one level of threading). */
export interface CommentThread extends Comment {
  replies: Comment[];
}

export interface Playlist {
  id: string;
  user_id: string;
  title: string;
  visibility: Visibility;
  system: string | null;
  created_at: number;
}

export interface PlaylistWithMeta extends Playlist {
  item_count: number;
  cover_thumbnail: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  video_id: string | null;
  channel_id: string | null;
  read: number;
  created_at: number;
}

export interface NotificationWithMeta extends Notification {
  video_title: string | null;
  video_thumbnail: string | null;
  video_playback_id: string | null;
  channel_name: string | null;
  channel_avatar_color: string | null;
}

export interface WatchHistoryEntry {
  user_id: string;
  video_id: string;
  progress: number;
  watched_at: number;
}
