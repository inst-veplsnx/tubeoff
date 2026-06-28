# Tubeoff — a YouTube-style video platform

A local-first, full-featured video platform built with Next.js, `node:sqlite`, and Mux.
Accounts, channels, uploads, subscriptions, playlists, threaded comments, reactions,
watch history, notifications, search/trending, and a creator studio — all running locally.

- **Next.js** (App Router, TS) — runs locally, no hosting needed.
- **`node:sqlite`** (Node 24 stdlib) — one file at `data/app.db`, no ORM, no external DB.
- **Mux** — buys the hard part: upload → transcode → adaptive HLS playback + CDN.

## Run it

```bash
npm install      # already done if you scaffolded here
npm run dev      # http://localhost:3000
npm test         # node:test self-checks of the data layer (14 tests)
```

The home page is seeded with public sample videos, so it works immediately. Create an
account (top-right **Sign in**) to upload, subscribe, comment, and build playlists.

## Features

| Area | What works |
|---|---|
| **Auth** | Local username/password, scrypt-hashed, DB sessions + httpOnly cookie. Each user gets a channel. |
| **Upload** | Mux direct upload (transcodes, status polled on read) **or** "Add from URL" (no Mux needed). Category, tags, visibility (public/unlisted/private). |
| **Watch** | Mux player or `<video>` fallback, resume from last position, autoplay-next (in playlist or related). |
| **Engagement** | Per-user like/dislike (synced counters), threaded comments with replies, comment likes, edit/delete your own. |
| **Channels** | Subscribe/unsubscribe, subscriber counts, banner + description, Videos/Playlists/About tabs. |
| **Library** | Watch history (with resume + clear), Watch Later, Liked videos, playlists (create/add/remove). |
| **Discovery** | Category filter chips, trending (recency-weighted views), search across title/description/channel/tags, related-by-tag. |
| **Studio** | Your videos (incl. hidden) with stats, edit metadata/visibility, delete, customize channel. |
| **Notifications** | New-upload fan-out to subscribers, bell with unread badge, mark-read on view. |

## Mux setup (optional — only for file uploads)

1. Free account at [dashboard.mux.com](https://dashboard.mux.com) → Settings → Access Tokens (Video read+write).
2. `cp .env.example .env.local` and fill `MUX_TOKEN_ID` / `MUX_TOKEN_SECRET`.
3. Restart `npm run dev`. Files upload to Mux, transcode, and appear when ready.

Without Mux, use **Add from URL** on `/upload` — paste any `.mp4`/HLS link.

## Layout

```
src/lib/db/        SQLite: core (schema/seed), channels, videos, users, social,
                   playlists, history, comments, notifications (barrel at index.ts)
src/lib/auth.ts    session cookie → current user/channel helpers
src/lib/mux.ts     direct uploads + asset-status polling
src/app/           home, watch, channel, results, trending, subscriptions, library,
                   history, playlist, studio, notifications, login, upload, api/*
src/components/    TopBar, Sidebar, VideoCard/Grid, Player, ReactionBar, SubscribeButton,
                   SaveButton, Comments, UploadForm, edit forms, CategoryChips, …
tests/             node:test data-layer checks
```

## Notes / deliberate scope choices

- **No global loading skeleton** — local SQLite reads are sub-millisecond, and a streaming
  `loading.tsx` turns `notFound()` into a soft-404 (HTTP 200). Dropped it to keep real 404s.
- **View counting** is per page-load (fine for a local app). **Theater mode** was skipped.
- When this needs real scale/multi-user hosting, swap `node:sqlite` for Postgres and add
  Mux webhooks (status is polled locally instead of webhook'd).
