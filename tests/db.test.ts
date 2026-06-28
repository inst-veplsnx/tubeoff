// Self-check for the SQLite data layer. Run: npm test
// In-memory db, seeding off, so counts are deterministic.
process.env.YT_DB_PATH = ":memory:";
process.env.YT_NO_SEED = "1";

import test from "node:test";
import assert from "node:assert/strict";
import {
  addComment,
  commentCount,
  createUser,
  createVideo,
  getOrCreateChannel,
  getReaction,
  getVideo,
  incrementViews,
  isSubscribed,
  listThreads,
  listVideos,
  setReaction,
  toggleSubscription,
} from "../src/lib/db/index.ts";

test("getOrCreateChannel dedupes system channels by handle", () => {
  const a = getOrCreateChannel("Cool Channel");
  const b = getOrCreateChannel("cool channel");
  assert.equal(a.id, b.id);
});

test("create, list, and full-text-ish search videos", () => {
  const ch = getOrCreateChannel("Search Test");
  createVideo({ channelId: ch.id, title: "Hello World", description: "about cats", src: "x", status: "ready", tags: "feline" });
  createVideo({ channelId: ch.id, title: "Totally Different", src: "y", status: "ready" });

  assert.ok(listVideos({ channelId: ch.id }).length >= 2);
  assert.equal(listVideos({ q: "hello" }).length, 1);
  assert.equal(listVideos({ q: "cats" }).length, 1); // matches description
  assert.equal(listVideos({ q: "feline" }).length, 1); // matches tags
  assert.equal(listVideos({ q: "zzz-nope" }).length, 0);
});

test("private videos are hidden unless includeHidden", () => {
  const ch = getOrCreateChannel("Privacy Test");
  createVideo({ channelId: ch.id, title: "secret", src: "z", status: "ready", visibility: "private" });
  assert.equal(listVideos({ channelId: ch.id, q: "secret" }).length, 0);
  assert.equal(listVideos({ channelId: ch.id, q: "secret", includeHidden: true }).length, 1);
});

test("views increment", () => {
  const ch = getOrCreateChannel("Views Test");
  const v = createVideo({ channelId: ch.id, title: "Counters", src: "c", status: "ready" });
  incrementViews(v.id);
  incrementViews(v.id);
  assert.equal(getVideo(v.id)?.views, 2);
});

test("reactions toggle and keep counters in sync", () => {
  const u = createUser("reactor", "secret123");
  const ch = getOrCreateChannel("React Test");
  const v = createVideo({ channelId: ch.id, title: "Reactable", src: "r", status: "ready" });

  assert.equal(setReaction(u.id, v.id, "like"), "like");
  assert.equal(getVideo(v.id)?.likes, 1);
  // switching to dislike moves the count
  assert.equal(setReaction(u.id, v.id, "dislike"), "dislike");
  assert.equal(getVideo(v.id)?.likes, 0);
  assert.equal(getVideo(v.id)?.dislikes, 1);
  // toggling the same kind removes it
  assert.equal(setReaction(u.id, v.id, "dislike"), null);
  assert.equal(getVideo(v.id)?.dislikes, 0);
  assert.equal(getReaction(u.id, v.id), null);
});

test("subscriptions toggle", () => {
  const u = createUser("subber", "secret123");
  const ch = getOrCreateChannel("Sub Test");
  assert.equal(isSubscribed(u.id, ch.id), false);
  assert.equal(toggleSubscription(u.id, ch.id), true);
  assert.equal(isSubscribed(u.id, ch.id), true);
  assert.equal(toggleSubscription(u.id, ch.id), false);
});

test("threaded comments: replies nest under parents", () => {
  const ch = getOrCreateChannel("Comment Test");
  const v = createVideo({ channelId: ch.id, title: "Commentable", src: "d", status: "ready" });

  const top = addComment({ videoId: v.id, author: "Alice", body: "first" });
  addComment({ videoId: v.id, author: "Bob", body: "reply!", parentId: top.id });

  const threads = listThreads(v.id);
  assert.equal(threads.length, 1);
  assert.equal(threads[0].replies.length, 1);
  assert.equal(commentCount(v.id), 2);
});

test("duplicate usernames are rejected", () => {
  createUser("uniqueuser", "secret123");
  assert.throws(() => createUser("UniqueUser", "secret123"), /taken/i);
});
