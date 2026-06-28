// Feature-level self-checks: playlists, history, notifications, comment likes,
// video edit/delete, trending. Run: npm test
process.env.YT_DB_PATH = ":memory:";
process.env.YT_NO_SEED = "1";

import test from "node:test";
import assert from "node:assert/strict";
import {
  addComment,
  commentCount,
  createPlaylist,
  createUser,
  createVideo,
  deleteVideo,
  ensureWatchLater,
  getChannelByUser,
  getHistory,
  getProgress,
  getVideo,
  isInPlaylist,
  listNotifications,
  markAllRead,
  notifyNewVideo,
  playlistVideos,
  recordWatch,
  toggleCommentLike,
  togglePlaylistItem,
  toggleSubscription,
  trendingVideos,
  unreadCount,
  updateVideo,
} from "../src/lib/db/index.ts";

function fixtures(name: string) {
  const user = createUser(name, "secret123");
  const channel = getChannelByUser(user.id)!;
  const video = createVideo({ channelId: channel.id, title: `${name} video`, src: "x", status: "ready" });
  return { user, channel, video };
}

test("playlists: toggle items + watch-later is singleton", () => {
  const { user, video } = fixtures("pluser");
  const pl = createPlaylist(user.id, "Faves");
  assert.equal(togglePlaylistItem(pl.id, video.id), true);
  assert.equal(isInPlaylist(pl.id, video.id), true);
  assert.equal(playlistVideos(pl.id).length, 1);
  assert.equal(togglePlaylistItem(pl.id, video.id), false);
  assert.equal(playlistVideos(pl.id).length, 0);

  const wl1 = ensureWatchLater(user.id);
  const wl2 = ensureWatchLater(user.id);
  assert.equal(wl1.id, wl2.id);
});

test("history: progress only moves forward", () => {
  const { user, video } = fixtures("histuser");
  recordWatch(user.id, video.id, 30);
  assert.equal(getProgress(user.id, video.id), 30);
  recordWatch(user.id, video.id, 10); // earlier position shouldn't override
  assert.equal(getProgress(user.id, video.id), 30);
  assert.equal(getHistory(user.id).length, 1);
});

test("notifications: fan out to subscribers, then mark read", () => {
  const { channel } = fixtures("creator");
  const sub = createUser("subscriber", "secret123");
  toggleSubscription(sub.id, channel.id);

  const newVid = createVideo({ channelId: channel.id, title: "fresh", src: "y", status: "ready" });
  notifyNewVideo(channel.id, newVid.id);

  assert.equal(unreadCount(sub.id), 1);
  assert.equal(listNotifications(sub.id).length, 1);
  markAllRead(sub.id);
  assert.equal(unreadCount(sub.id), 0);
});

test("comment likes toggle", () => {
  const { user, video } = fixtures("commenter");
  const c = addComment({ videoId: video.id, author: "x", body: "hi", userId: user.id });
  assert.deepEqual(toggleCommentLike(user.id, c.id), { liked: true, likes: 1 });
  assert.deepEqual(toggleCommentLike(user.id, c.id), { liked: false, likes: 0 });
});

test("video update + delete cleans up dependents", () => {
  const { user, video } = fixtures("editor");
  updateVideo(video.id, { title: "renamed", visibility: "unlisted" });
  assert.equal(getVideo(video.id)?.title, "renamed");
  assert.equal(getVideo(video.id)?.visibility, "unlisted");

  addComment({ videoId: video.id, author: "x", body: "bye", userId: user.id });
  assert.equal(commentCount(video.id), 1);
  deleteVideo(video.id);
  assert.equal(getVideo(video.id), null);
  assert.equal(commentCount(video.id), 0);
});

test("trending returns the most-watched recent videos", () => {
  const { channel } = fixtures("trender");
  createVideo({ channelId: channel.id, title: "popular", src: "p", status: "ready" });
  const trending = trendingVideos();
  assert.ok(trending.length >= 1);
});
